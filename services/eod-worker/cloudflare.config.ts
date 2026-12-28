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
      // Every 30 minutes from 17:30 IST to 22:00 IST (12:00-16:30 UTC), Mon-Fri.
      // Single cron trigger slot; short-circuits in <1 ms CPU / 0 KV writes once updated.
      triggers.scheduled({ schedule: "0,30 12-16 * * 1-5" }),
    ],
    env: {
      LATTICE_EOD_KV: bindings.kv({ id: "799192c1e536456790d2c381eda4bff1" }),
      LATTICE_DEPLOYMENT_MODE: "personal",
      NSE_MCP_ENDPOINT: "https://mcp.nseindia.in/bhavcopy/cm/mcp",
    },
  },
});
