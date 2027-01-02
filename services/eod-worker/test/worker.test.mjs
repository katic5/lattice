import test from "node:test";
import assert from "node:assert/strict";
import { deflateRawSync } from "node:zlib";
import worker, { verifyBearerToken } from "../src/index.mjs";
import {
  CommercialLicenseRequiredError,
  KV_KEYS,
  extractSingleCsvFromZipWeb,
  syncNseEodToKv,
} from "../src/nse-sync.mjs";

function createMemoryKv(initial = {}) {
  const store = new Map();
  for (const [k, v] of Object.entries(initial)) {
    store.set(k, {
      value: typeof v.value === "string" ? v.value : JSON.stringify(v.value),
      metadata: v.metadata ?? null,
    });
  }
  return {
    writes: [],
    async get(key, opts) {
      const entry = store.get(key);
      if (!entry) return null;
      if (opts?.type === "json") return JSON.parse(entry.value);
      return entry.value;
    },
    async getWithMetadata(key, opts) {
      const entry = store.get(key);
      if (!entry) return { value: null, metadata: null };
      if (opts?.type === "stream") {
        const bytes = new TextEncoder().encode(entry.value);
        const stream = new ReadableStream({
          start(controller) {
            controller.enqueue(bytes);
            controller.close();
          },
        });
        return { value: stream, metadata: entry.metadata };
      }
      if (opts?.type === "json") {
        return { value: JSON.parse(entry.value), metadata: entry.metadata };
      }
      return { value: entry.value, metadata: entry.metadata };
    },
    async put(key, value, opts = {}) {
      const str = typeof value === "string" ? value : String(value);
      store.set(key, { value: str, metadata: opts.metadata ?? null });
      this.writes.push({ key, bytes: str.length, metadata: opts.metadata ?? null });
    },
    dump(key) {
      return store.get(key) ?? null;
    },
  };
}

function makeFakeRoster(count = 10) {
  const instruments = [];
  for (let i = 1; i <= count; i += 1) {
    const sym = `SYM${String(i).padStart(3, "0")}`;
    instruments.push([sym, `INE000A${String(i).padStart(5, "0")}`, "EQ"]);
  }
  return {
    effectiveDate: "2026-12-23",
    contentSha256: "test-sha",
    count,
    instruments,
  };
}

function makeMockMcpFetch({ tradeDate = "2026-12-28", niftyClose = 25410.5 } = {}) {
  const calls = [];
  const fetchImpl = async (_url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ method: body.method, tool: body.params?.name, args: body.params?.arguments });

    const rpcOk = (payloadObj) =>
      new Response(
        JSON.stringify({
          jsonrpc: "2.0",
          id: body.id,
          result: {
            content: [{ type: "text", text: JSON.stringify(payloadObj) }],
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json", "mcp-session-id": "sess-1" } }
      );

    if (body.method === "initialize") {
      return new Response(
        JSON.stringify({ jsonrpc: "2.0", id: body.id, result: { serverInfo: { name: "mock" } } }),
        { status: 200, headers: { "Content-Type": "application/json", "mcp-session-id": "sess-1" } }
      );
    }

    const tool = body.params?.name;
    if (tool === "get_cache_status") {
      return rpcOk({ cache_to: tradeDate, total_symbols: 2500 });
    }
    if (tool === "get_index_snapshot") {
      return rpcOk({
        date: tradeDate,
        indices: [
          {
            indexName: "Nifty 50",
            date: tradeDate,
            close: niftyClose,
            pointsChange: 130.1,
            pctChange: 0.51,
            open: 25300.0,
            high: 25450.25,
            low: 25270.0,
          },
        ],
      });
    }
    if (tool === "get_index_history") {
      return rpcOk({
        index: "Nifty 50",
        data: [
          { date: "2026-12-21", close: 25100 },
          { date: "2026-12-22", close: 25200 },
          { date: "2026-12-23", close: 25526 },
          { date: "2026-12-24", close: 25280.4 },
          { date: tradeDate, close: niftyClose },
        ],
      });
    }
    if (tool === "get_bulk_quote") {
      const symbols = body.params?.arguments?.symbols || [];
      return rpcOk({
        quotes: symbols.map((sym, idx) => ({
          symbol: sym,
          date: tradeDate,
          close: 100 + idx,
          prev_close: 98 + idx,
          open: 99 + idx,
          high: 102 + idx,
          low: 97 + idx,
          volume: 12000 + idx,
          pct_change: Number((((100 + idx - (98 + idx)) / (98 + idx)) * 100).toFixed(2)),
        })),
      });
    }
    throw new Error(`Unexpected mock tool: ${tool}`);
  };
  return { fetchImpl, calls };
}

function buildMinimalZip(fileName, contentStr) {
  const nameBytes = Buffer.from(fileName, "utf8");
  const rawBytes = Buffer.from(contentStr, "utf8");
  const compressed = deflateRawSync(rawBytes);

  const localHeader = Buffer.alloc(30 + nameBytes.length);
  localHeader.writeUInt32LE(0x04034b50, 0);
  localHeader.writeUInt16LE(20, 4);
  localHeader.writeUInt16LE(8, 8); // deflate
  localHeader.writeUInt32LE(compressed.length, 18);
  localHeader.writeUInt32LE(rawBytes.length, 22);
  localHeader.writeUInt16LE(nameBytes.length, 26);
  nameBytes.copy(localHeader, 30);

  const cdHeader = Buffer.alloc(46 + nameBytes.length);
  cdHeader.writeUInt32LE(0x02014b50, 0);
  cdHeader.writeUInt16LE(20, 4);
  cdHeader.writeUInt16LE(20, 6);
  cdHeader.writeUInt16LE(8, 10);
  cdHeader.writeUInt32LE(compressed.length, 20);
  cdHeader.writeUInt32LE(rawBytes.length, 24);
  cdHeader.writeUInt16LE(nameBytes.length, 28);
  cdHeader.writeUInt32LE(0, 42); // local header offset
  nameBytes.copy(cdHeader, 46);

  const cdOffset = localHeader.length + compressed.length;
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(1, 8);
  eocd.writeUInt16LE(1, 10);
  eocd.writeUInt32LE(cdHeader.length, 12);
  eocd.writeUInt32LE(cdOffset, 16);

  return Buffer.concat([localHeader, compressed, cdHeader, eocd]);
}

test("syncNseEodToKv writes exact index, quotes, and meta schemas and short-circuits on repeat tick", async () => {
  const kv = createMemoryKv();
  const roster = makeFakeRoster(10);
  const { fetchImpl, calls } = makeMockMcpFetch({ tradeDate: "2026-12-28", niftyClose: 25410.5 });

  const first = await syncNseEodToKv(
    { LATTICE_EOD_KV: kv, LATTICE_DEPLOYMENT_MODE: "personal" },
    { fetchImpl, roster, minQuoteCount: 10 }
  );

  assert.equal(first.ok, true);
  assert.equal(first.outcome, "updated");
  assert.equal(first.changed, true);
  assert.equal(first.indexDate, "2026-12-28");
  assert.equal(first.stocksDate, "2026-12-28");
  assert.equal(first.quoteCount, 10);
  assert.equal(kv.writes.length, 3);

  const storedIndex = JSON.parse(kv.dump(KV_KEYS.INDEX).value);
  assert.equal(storedIndex.symbol, "NIFTY 50");
  assert.equal(storedIndex.dataKind, "EOD");
  assert.equal(storedIndex.sparkline.length, 5);

  const storedQuotes = JSON.parse(kv.dump(KV_KEYS.QUOTES).value);
  assert.equal(storedQuotes.quoteCount, 10);
  assert.equal(storedQuotes.quotesBySymbol.SYM001.closeInr, 100);

  // Repeat scheduled tick on the same trade date should short-circuit with ZERO KV writes
  const callsBeforeSecond = calls.length;
  const second = await syncNseEodToKv(
    { LATTICE_EOD_KV: kv, LATTICE_DEPLOYMENT_MODE: "personal" },
    { fetchImpl, roster, minQuoteCount: 10 }
  );

  assert.equal(second.outcome, "noop_up_to_date");
  assert.equal(second.changed, false);
  assert.equal(kv.writes.length, 3); // zero additional KV writes
  assert.equal(calls.length - callsBeforeSecond, 2); // initialize + get_cache_status only
});

test("syncNseEodToKv fails closed under commercial deployment mode", async () => {
  const kv = createMemoryKv();
  await assert.rejects(
    () =>
      syncNseEodToKv(
        { LATTICE_EOD_KV: kv, LATTICE_DEPLOYMENT_MODE: "commercial" },
        { roster: makeFakeRoster(5), minQuoteCount: 5 }
      ),
    CommercialLicenseRequiredError
  );
  assert.equal(kv.writes.length, 0);
});

test("extractSingleCsvFromZipWeb inflates single-entry PKZIP archives via Web DecompressionStream", async () => {
  const sampleCsv = "TradDt,ISIN,TckrSymb,SctySrs,ClsPric,PrvsClsgPric\n2026-12-28,INE000A00001,SYM001,EQ,105.5,100.0\n";
  const zipBuf = buildMinimalZip("BhavCopy_NSE_CM_0_0_0_20261228_F_0000.csv", sampleCsv);
  const extracted = await extractSingleCsvFromZipWeb(zipBuf);
  assert.equal(extracted.fileName, "BhavCopy_NSE_CM_0_0_0_20261228_F_0000.csv");
  assert.equal(extracted.csvText, sampleCsv);
});

test("fetch handler serves CORS-enabled KV streams with ETag/304 and protects POST /v1/sync", async () => {
  const kv = createMemoryKv({
    [KV_KEYS.INDEX]: {
      value: { symbol: "NIFTY 50", value: 25410.5, asOfDate: "2026-12-28", dataKind: "EOD" },
      metadata: { asOfDate: "2026-12-28", source: "Official NSE Bhavcopy MCP", etag: '"abc123"' },
    },
    [KV_KEYS.META]: {
      value: { indexDate: "2026-12-28", stocksDate: "2026-12-28", quoteCount: 500 },
    },
  });
  const env = { LATTICE_EOD_KV: kv, SYNC_TOKEN: "super-secret-token" };

  // GET /v1/health
  const healthRes = await worker.fetch(new Request("https://worker.test/v1/health"), env, {});
  assert.equal(healthRes.status, 200);
  const healthJson = await healthRes.json();
  assert.equal(healthJson.status, "ready");
  assert.equal(healthJson.snapshot.indexDate, "2026-12-28");
  assert.match(healthJson.scheduleUtc, /mon-fri/);
  assert.match(healthJson.scheduleUtc, /sat/);
  assert.doesNotMatch(healthJson.scheduleUtc, /\* \* 1-5/);

  // GET /v1/market-index.json
  const idxRes = await worker.fetch(new Request("https://worker.test/v1/market-index.json"), env, {});
  assert.equal(idxRes.status, 200);
  assert.equal(idxRes.headers.get("Access-Control-Allow-Origin"), "*");
  assert.equal(idxRes.headers.get("ETag"), '"abc123"');
  assert.equal((await idxRes.json()).value, 25410.5);

  // Conditional 304 Not Modified
  const notModRes = await worker.fetch(
    new Request("https://worker.test/v1/market-index.json", {
      headers: { "If-None-Match": '"abc123"' },
    }),
    env,
    {}
  );
  assert.equal(notModRes.status, 304);

  // Unauthorized POST /v1/sync
  const unauthRes = await worker.fetch(
    new Request("https://worker.test/v1/sync", { method: "POST" }),
    env,
    {}
  );
  assert.equal(unauthRes.status, 401);

  // Timing-safe token check
  assert.equal(await verifyBearerToken("Bearer super-secret-token", "super-secret-token"), true);
  assert.equal(await verifyBearerToken("Bearer wrong-token", "super-secret-token"), false);
});

test("syncNseEodToKv retries transient get_cache_status probe failure without falling back to archives", async () => {
  const kv = createMemoryKv();
  const roster = makeFakeRoster(10);
  const { fetchImpl: baseFetch } = makeMockMcpFetch({ tradeDate: "2027-01-01", niftyClose: 25275.5 });

  let probeAttempts = 0;
  let archiveCalls = 0;
  const flakyFetch = async (url, init) => {
    if (String(url).includes("nsearchives.nseindia.com")) {
      archiveCalls += 1;
      return new Response("Forbidden", { status: 403 });
    }
    const body = JSON.parse(init.body);
    if (body.params?.name === "get_cache_status") {
      probeAttempts += 1;
      if (probeAttempts === 1) {
        return new Response("Service Unavailable", { status: 503 });
      }
    }
    return baseFetch(url, init);
  };

  const result = await syncNseEodToKv(
    { LATTICE_EOD_KV: kv, LATTICE_DEPLOYMENT_MODE: "personal" },
    { fetchImpl: flakyFetch, roster, minQuoteCount: 10, probeRetryDelayMs: 0 }
  );

  assert.equal(result.ok, true);
  assert.equal(result.outcome, "updated");
  assert.equal(result.indexDate, "2027-01-01");
  assert.equal(result.stocksDate, "2027-01-01");
  assert.equal(probeAttempts, 2);
  assert.equal(archiveCalls, 0);
  assert.deepEqual(result.warnings, []);
  const meta = JSON.parse(kv.dump(KV_KEYS.META).value);
  assert.equal(meta.indexUsedFallback, false);
  assert.equal(meta.stocksUsedFallback, false);
});
