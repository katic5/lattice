/**
 * Lattice EOD Cloudflare Worker (`lattice-eod-worker`)
 *
 * - `scheduled()`: Runs every market day (Mon–Fri 17:30–00:00 IST every 30 min via
 *   `"0,30 12-18 * * mon-fri"`, plus `"0 3 * * sat"` 08:30 IST Saturday catch-up — using
 *   explicit 3-letter weekdays because Cloudflare Cron numbers 1=SUN..7=SAT), syncing Official
 *   NSE Bhavcopy EOD data into Workers KV within seconds of publication.
 * - `fetch()`: Serves CORS-enabled, ETag-cached edge JSON directly from KV streams (zero
 *   re-parse CPU on reads) plus a timing-safe authenticated `POST /v1/sync` manual trigger.
 */

import {
  CommercialLicenseRequiredError,
  KV_KEYS,
  syncNseEodToKv,
} from "./nse-sync.mjs";

const CORS_HEADERS = Object.freeze({
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Max-Age": "86400",
});

const SECURITY_HEADERS = Object.freeze({
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
});

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...CORS_HEADERS,
      ...SECURITY_HEADERS,
      ...extraHeaders,
    },
  });
}

/**
 * Constant-time token verification using SHA-256 + Web Crypto `timingSafeEqual`
 * (hashes both sides to a fixed 32-byte digest so length never leaks via timing).
 */
export async function verifyBearerToken(authHeader, expectedSecret) {
  if (typeof authHeader !== "string" || typeof expectedSecret !== "string" || !expectedSecret) {
    return false;
  }
  const prefix = "Bearer ";
  if (!authHeader.startsWith(prefix)) return false;
  const provided = authHeader.slice(prefix.length).trim();
  if (!provided) return false;

  const encoder = new TextEncoder();
  const [providedHash, expectedHash] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(provided)),
    crypto.subtle.digest("SHA-256", encoder.encode(expectedSecret)),
  ]);

  if (typeof crypto.subtle.timingSafeEqual === "function") {
    return crypto.subtle.timingSafeEqual(providedHash, expectedHash);
  }
  // Portable Node fallback for unit tests if runtime lacks subtle.timingSafeEqual
  const a = new Uint8Array(providedHash);
  const b = new Uint8Array(expectedHash);
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function serveKvJson(request, env, kvKey, dateField) {
  if (!env?.LATTICE_EOD_KV) {
    return jsonResponse({ error: "KV storage binding is unavailable." }, 503);
  }

  const { value, metadata } = await env.LATTICE_EOD_KV.getWithMetadata(kvKey, {
    type: "stream",
    cacheTtl: 60,
  });

  if (!value) {
    return jsonResponse(
      {
        error: `Snapshot "${kvKey}" has not been populated yet.`,
        hint: "Waiting for next market-day cron sync or authenticated POST /v1/sync.",
      },
      404,
      { "Cache-Control": "no-store" }
    );
  }

  const etag = metadata?.etag ? String(metadata.etag) : null;
  const ifNoneMatch = request.headers.get("If-None-Match");
  if (etag && ifNoneMatch && ifNoneMatch.trim() === etag) {
    return new Response(null, {
      status: 304,
      headers: {
        ...CORS_HEADERS,
        ...SECURITY_HEADERS,
        ETag: etag,
        "Cache-Control": "public, max-age=300, stale-while-revalidate=3600",
      },
    });
  }

  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "public, max-age=300, stale-while-revalidate=3600",
    ...CORS_HEADERS,
    ...SECURITY_HEADERS,
  };
  if (etag) headers.ETag = etag;
  if (metadata?.[dateField]) headers["X-Lattice-Trade-Date"] = String(metadata[dateField]);
  if (metadata?.source) headers["X-Lattice-Source"] = String(metadata.source);
  if (metadata?.syncedAtIso) headers["X-Lattice-Synced-At"] = String(metadata.syncedAtIso);

  return new Response(value, { status: 200, headers });
}

export default {
  async fetch(request, env, _ctx) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    try {
      if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/v1/health")) {
        const meta = env?.LATTICE_EOD_KV
          ? await env.LATTICE_EOD_KV.get(KV_KEYS.META, { type: "json", cacheTtl: 30 }).catch(
              () => null
            )
          : null;
        return jsonResponse(
          {
            service: "lattice-eod-worker",
            status: meta ? "ready" : "awaiting_first_sync",
            scheduleUtc: "0,30 12-18 * * mon-fri; 0 3 * * sat",
            scheduleIst: "Every 30 min, 17:30-00:00 IST (Mon-Fri) + 08:30 IST Sat catch-up",
            endpoints: {
              health: "/v1/health",
              marketIndex: "/v1/market-index.json",
              quotesLatest: "/v1/quotes-latest.json",
            },
            snapshot: meta,
          },
          200,
          { "Cache-Control": "public, max-age=60" }
        );
      }

      if (request.method === "GET" && url.pathname === "/v1/market-index.json") {
        return await serveKvJson(request, env, KV_KEYS.INDEX, "asOfDate");
      }

      if (request.method === "GET" && url.pathname === "/v1/quotes-latest.json") {
        return await serveKvJson(request, env, KV_KEYS.QUOTES, "tradeDate");
      }

      if (request.method === "POST" && url.pathname === "/v1/sync") {
        if (!env?.SYNC_TOKEN) {
          return jsonResponse(
            { error: "Manual sync endpoint is disabled (SYNC_TOKEN secret not set)." },
            503,
            { "Cache-Control": "no-store" }
          );
        }
        const authorized = await verifyBearerToken(
          request.headers.get("Authorization"),
          env.SYNC_TOKEN
        );
        if (!authorized) {
          return jsonResponse({ error: "Unauthorized." }, 401, {
            "Cache-Control": "no-store",
          });
        }

        const force = url.searchParams.get("force") === "1" || url.searchParams.get("force") === "true";
        const result = await syncNseEodToKv(env, { trigger: "http", force });
        console.log(
          JSON.stringify({
            event: "eod_sync_http_complete",
            outcome: result.outcome,
            changed: result.changed,
            indexDate: result.indexDate,
            stocksDate: result.stocksDate,
            quoteCount: result.quoteCount,
            durationMs: result.durationMs,
          })
        );
        return jsonResponse(result, 200, { "Cache-Control": "no-store" });
      }

      return jsonResponse({ error: "Not found." }, 404, { "Cache-Control": "no-store" });
    } catch (err) {
      const status = err instanceof CommercialLicenseRequiredError ? 403 : 500;
      const message = err instanceof Error ? err.message : String(err);
      console.error(
        JSON.stringify({
          event: "worker_fetch_error",
          method: request.method,
          path: url.pathname,
          status,
          error: message,
        })
      );
      return jsonResponse({ error: message }, status, { "Cache-Control": "no-store" });
    }
  },

  async scheduled(controller, env, _ctx) {
    console.log(
      JSON.stringify({
        event: "eod_sync_cron_start",
        cron: controller.cron,
        scheduledTime: controller.scheduledTime,
      })
    );
    try {
      const result = await syncNseEodToKv(env, {
        trigger: "cron",
        cron: controller.cron,
        scheduledTime: controller.scheduledTime,
      });
      console.log(
        JSON.stringify({
          event: "eod_sync_cron_complete",
          outcome: result.outcome,
          changed: result.changed,
          indexDate: result.indexDate,
          stocksDate: result.stocksDate,
          quoteCount: result.quoteCount,
          niftyValue: result.niftyValue,
          durationMs: result.durationMs,
          warningCount: result.warnings.length,
        })
      );
    } catch (err) {
      console.error(
        JSON.stringify({
          event: "eod_sync_cron_failed",
          cron: controller.cron,
          error: err instanceof Error ? err.message : String(err),
        })
      );
      throw err;
    }
  },
};
