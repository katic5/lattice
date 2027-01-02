import { bindings, defineConfig, triggers } from "cf/config";
import * as entrypoint from "./src/index.mjs" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "lattice-eod-worker",
    entrypoint,
    compatibilityDate: "2026-12-28",
    compatibilityFlags: ["nodejs_compat"],
    observability: {
      enabled: true,
      logs: { enabled: true },
      traces: { enabled: true, headSamplingRate: 0.1 },
      issues: { enabled: true },
    },
    triggers: [
      // Cloudflare Cron Triggers use 1=SUN..7=SAT (not POSIX 0=SUN), so use explicit 3-letter names.
      // Every 30 min from 17:30 IST to 00:00 IST (12:00-18:30 UTC), Mon-Fri, plus 08:30 IST Sat
      // catch-up if NSE publishes Friday's Bhavcopy after midnight IST.
      // Short-circuits in <1 ms CPU / 0 KV writes once KV already matches NSE MCP's latest date.
      triggers.scheduled({ schedule: "0,30 12-18 * * mon-fri" }),
      triggers.scheduled({ schedule: "0 3 * * sat" }),
    ],
    env: {
      LATTICE_EOD_KV: bindings.kv({ id: "799192c1e536456790d2c381eda4bff1" }),
      LATTICE_DEPLOYMENT_MODE: "personal",
      NSE_MCP_ENDPOINT: "https://mcp.nseindia.in/bhavcopy/cm/mcp",
    },
  },
});
