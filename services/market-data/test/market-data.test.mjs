import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import {
  DEFAULT_NSE_MCP_ENDPOINT,
  DEFAULT_NSE_CM_MARKET_MCP_ENDPOINT,
  MCP_PROTOCOL_VERSION,
  MARKET_INDEX_DATA_KINDS,
  PROVIDER_IDS,
  CommercialLicenseRequiredError,
  CommercialProviderNotConfiguredError,
  MarketDataProviderError,
  NseMcpBhavcopyAdapter,
  NseMcpIndexAdapter,
  NsePublicBhavcopyCsvAdapter,
  FixtureMarketDataAdapter,
  LicensedCommercialProviderAdapter,
  SqliteEodCache,
  JsonEodCache,
  assertValidMarketDataProvider,
  buildVerifiedSparkline,
  createFallbackMarketDataProvider,
  createMarketDataProvider,
  createMarketIndexSnapshot,
  formatIndexShortDate,
  parseNifty500MasterCsv,
  parseNseTimestampToIst,
  parseUdiffBhavcopyCsv,
  resolveDeploymentMode,
} from "../src/index.mjs";
import {
  DEFAULT_LAUNCH_DATASET_PATH,
  DEFAULT_NIFTY500_ROSTER_PATH,
  extractLaunchInstruments,
  extractRosterInstruments,
  syncLaunchEodQuotes,
} from "../scripts/sync-eod.mjs";
import { syncMarketIndex } from "../scripts/sync-index.mjs";

const SAMPLE_NIFTY500_MASTER_CSV = [
  "Company Name,Industry,Symbol,Series,ISIN Code",
  '"ABB India Limited",Capital Goods,ABB,EQ,INE117A01022',
  '"Sona BLW Precision Forgings Limited",Automobile and Auto Components,SONACOMS,EQ,INE073K01018',
  '"MTAR Technologies Limited",Capital Goods,MTARTECH,EQ,INE864I01014',
  '"Uno Minda Limited",Automobile and Auto Components,UNOMINDA,EQ,INE405E01023',
  '"CG Power and Industrial Solutions Limited",Capital Goods,CGPOWER,EQ,INE067A01029',
  '"Infosys Limited",Information Technology,INFY,EQ,INE009A01021',
  '"Siemens Limited",Capital Goods,SIEMENS,EQ,INE003A01024',
].join("\n");

const UDIFF_34_COLS = [
  "TradDt",
  "BizDt",
  "Sgmt",
  "Src",
  "FinInstrmTp",
  "FinInstrmId",
  "ISIN",
  "TckrSymb",
  "SctySrs",
  "XpryDt",
  "FininstrmActlXpryDt",
  "StrkPric",
  "OptnTp",
  "FinInstrmNm",
  "OpnPric",
  "HghPric",
  "LwPric",
  "ClsPric",
  "LastPric",
  "PrvsClsgPric",
  "UndrlygPric",
  "SttlmPric",
  "OpnIntrst",
  "ChngInOpnIntrst",
  "TtlTradgVol",
  "TtlTrfVal",
  "TtlNbOfTxsExctd",
  "SsnId",
  "NewBrdLotQty",
  "Rmks",
  "Rsvd1",
  "Rsvd2",
  "Rsvd3",
  "Rsvd4",
];

function makeUdiffRow(fields) {
  return UDIFF_34_COLS.map((col) => {
    const val = fields[col] ?? "";
    const str = String(val);
    return str.includes(",") || str.includes('"') ? `"${str.replace(/"/g, '""')}"` : str;
  }).join(",");
}

const SAMPLE_NSE_UDIFF_CSV =
  "\uFEFF" +
  [
    UDIFF_34_COLS.join(","),
    // Standard EQ rows (including quoted company name containing a comma)
    makeUdiffRow({
      TradDt: "2026-12-23",
      BizDt: "2026-12-23",
      Sgmt: "CM",
      Src: "NSE",
      FinInstrmTp: "STK",
      FinInstrmId: "13",
      ISIN: "INE117A01022",
      TckrSymb: "ABB",
      SctySrs: "EQ",
      FinInstrmNm: "ABB INDIA, LIMITED",
      OpnPric: "7511.00",
      HghPric: "7573.00",
      LwPric: "7465.00",
      ClsPric: "7573.00",
      LastPric: "7570.00",
      PrvsClsgPric: "7509.50",
      SttlmPric: "7573.00",
      TtlTradgVol: "95531",
      TtlTrfVal: "720000000",
      TtlNbOfTxsExctd: "12400",
      SsnId: "F1",
      NewBrdLotQty: "1",
    }),
    makeUdiffRow({
      TradDt: "2026-12-23",
      BizDt: "2026-12-23",
      Sgmt: "CM",
      Src: "NSE",
      FinInstrmTp: "STK",
      FinInstrmId: "4684",
      ISIN: "INE073K01018",
      TckrSymb: "SONACOMS",
      SctySrs: "EQ",
      FinInstrmNm: "SONA BLW PRECISION FORGINGS",
      OpnPric: "964.00",
      HghPric: "979.00",
      LwPric: "961.90",
      ClsPric: "978.80",
      LastPric: "978.00",
      PrvsClsgPric: "965.95",
      SttlmPric: "978.80",
      TtlTradgVol: "1068584",
      TtlTrfVal: "1040000000",
      TtlNbOfTxsExctd: "45120",
      SsnId: "F1",
      NewBrdLotQty: "1",
    }),
    // Zero previous close edge case (e.g., fresh listing / missing prev close)
    makeUdiffRow({
      TradDt: "2026-12-23",
      BizDt: "2026-12-23",
      Sgmt: "CM",
      Src: "NSE",
      FinInstrmTp: "STK",
      FinInstrmId: "9999",
      ISIN: "INE999Z01099",
      TckrSymb: "NEWLIST",
      SctySrs: "EQ",
      FinInstrmNm: "NEW LISTED CO",
      OpnPric: "120.00",
      HghPric: "130.00",
      LwPric: "115.00",
      ClsPric: "125.50",
      LastPric: "125.00",
      PrvsClsgPric: "0.00",
      SttlmPric: "125.50",
      TtlTradgVol: "50000",
      SsnId: "F1",
      NewBrdLotQty: "1",
    }),
    // Non-EQ series rows that MUST be excluded by default
    makeUdiffRow({
      TradDt: "2026-12-23",
      BizDt: "2026-12-23",
      Sgmt: "CM",
      Src: "NSE",
      FinInstrmTp: "STK",
      FinInstrmId: "13",
      ISIN: "INE117A01022",
      TckrSymb: "ABB",
      SctySrs: "BL",
      FinInstrmNm: "ABB INDIA, LIMITED",
      OpnPric: "7550.00",
      HghPric: "7550.00",
      LwPric: "7550.00",
      ClsPric: "7550.00",
      LastPric: "7550.00",
      PrvsClsgPric: "7509.50",
      SttlmPric: "7550.00",
      TtlTradgVol: "10000",
      SsnId: "F1",
      NewBrdLotQty: "1",
    }),
    makeUdiffRow({
      TradDt: "2026-12-23",
      BizDt: "2026-12-23",
      Sgmt: "CM",
      Src: "NSE",
      FinInstrmTp: "STK",
      FinInstrmId: "7771",
      ISIN: "INE777E01015",
      TckrSymb: "SURVCO",
      SctySrs: "BE",
      FinInstrmNm: "SURVEILLANCE T2T CO",
      OpnPric: "410.00",
      HghPric: "418.00",
      LwPric: "405.00",
      ClsPric: "412.00",
      LastPric: "412.00",
      PrvsClsgPric: "400.00",
      SttlmPric: "412.00",
      TtlTradgVol: "15000",
      SsnId: "F1",
      NewBrdLotQty: "1",
    }),
    makeUdiffRow({
      TradDt: "2026-12-23",
      BizDt: "2026-12-23",
      Sgmt: "CM",
      Src: "NSE",
      FinInstrmTp: "STK",
      FinInstrmId: "8881",
      ISIN: "INE888S01011",
      TckrSymb: "SMECO",
      SctySrs: "SM",
      FinInstrmNm: "SME EQUITY CO",
      OpnPric: "90.00",
      HghPric: "92.00",
      LwPric: "88.00",
      ClsPric: "91.00",
      LastPric: "91.00",
      PrvsClsgPric: "89.00",
      SttlmPric: "91.00",
      TtlTradgVol: "3200",
      SsnId: "F1",
      NewBrdLotQty: "1600",
    }),
  ].join("\r\n");

function makeJsonResponse(body, { status = 200, headers = {} } = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
  });
}

function makeSseResponse(body, { status = 200, headers = {} } = {}) {
  const sseText = `event: message\ndata: ${JSON.stringify(body)}\n\n`;
  return new Response(sseText, {
    status,
    headers: {
      "Content-Type": "text/event-stream",
      ...headers,
    },
  });
}

function createMockMcpFetch({
  useSse = false,
  sessionId = "sess-nse-test-01",
  quoteDate = "2026-12-23",
  quotesBySymbol = {
    ABB: {
      symbol: "ABB",
      close: 7573.0,
      open: 7511.0,
      high: 7573.0,
      low: 7465.0,
      prev_close: 7509.5,
      pct_change: 0.85,
      volume: 95531,
      date: quoteDate,
    },
    SONACOMS: {
      symbol: "SONACOMS",
      close: 978.8,
      open: 964.0,
      high: 979.0,
      low: 961.9,
      prev_close: 965.95,
      pct_change: 1.33,
      volume: 1068584,
      date: quoteDate,
    },
  },
  ltpBySymbolDate = {},
  corporateActionsBySymbol = {},
  onRequest = null,
} = {}) {
  const calls = [];
  const respond = (payload, extraHeaders = {}) =>
    useSse
      ? makeSseResponse(payload, { headers: extraHeaders })
      : makeJsonResponse(payload, { headers: extraHeaders });

  const fetchImpl = async (url, init) => {
    const body = JSON.parse(init.body);
    const reqRecord = {
      url,
      method: init.method,
      headers: init.headers,
      rpcMethod: body.method,
      rpcParams: body.params,
      rpcId: body.id,
    };
    calls.push(reqRecord);

    if (typeof onRequest === "function") {
      const override = await onRequest(reqRecord, calls.length);
      if (override) return override;
    }

    if (body.method === "initialize") {
      return respond(
        {
          jsonrpc: "2.0",
          id: body.id,
          result: {
            protocolVersion: MCP_PROTOCOL_VERSION,
            capabilities: { tools: { listChanged: false } },
            serverInfo: { name: "nse-bhavcopy-redis-mcp", version: "1.0.0" },
          },
        },
        sessionId ? { "Mcp-Session-Id": sessionId } : {}
      );
    }

    if (body.method === "tools/list") {
      return respond({
        jsonrpc: "2.0",
        id: body.id,
        result: {
          tools: [
            { name: "get_bulk_quote", annotations: { readOnlyHint: true } },
            { name: "get_cache_status", annotations: { readOnlyHint: true } },
            { name: "get_ltp_by_date", annotations: { readOnlyHint: true } },
            { name: "get_corporate_actions", annotations: { readOnlyHint: true } },
          ],
        },
      });
    }

    if (body.method === "tools/call") {
      const { name, arguments: args } = body.params;
      if (name === "get_cache_status") {
        return respond({
          jsonrpc: "2.0",
          id: body.id,
          result: {
            content: [
              {
                type: "text",
                text: JSON.stringify({
                  total_records: 3456588,
                  total_symbols: 7202,
                  cache_from: "2021-12-24",
                  cache_to: quoteDate,
                  retention_years: 5,
                }),
              },
            ],
            isError: false,
          },
        });
      }

      if (name === "get_bulk_quote") {
        const matched = (args.symbols || [])
          .map((sym) => quotesBySymbol[sym])
          .filter(Boolean);
        return respond({
          jsonrpc: "2.0",
          id: body.id,
          result: {
            content: [
              {
                type: "text",
                text: JSON.stringify({
                  quotes: matched,
                  count: matched.length,
                }),
              },
            ],
            isError: false,
          },
        });
      }

      if (name === "get_ltp_by_date") {
        const key = `${args.symbol}:${args.date}`;
        const priceText = ltpBySymbolDate[key] ?? "7573.0";
        // Verified live wire behavior: bare float string, NOT JSON!
        return respond({
          jsonrpc: "2.0",
          id: body.id,
          result: {
            content: [{ type: "text", text: String(priceText) }],
            isError: false,
          },
        });
      }

      if (name === "get_corporate_actions") {
        const actions = corporateActionsBySymbol[args.symbol] || [];
        return respond({
          jsonrpc: "2.0",
          id: body.id,
          result: {
            content: [
              {
                type: "text",
                text: JSON.stringify({
                  symbol: args.symbol,
                  from: args.fromDate,
                  to: args.toDate,
                  count: actions.length,
                  actions,
                }),
              },
            ],
            isError: false,
          },
        });
      }
    }

    return makeJsonResponse(
      { jsonrpc: "2.0", id: body.id, error: { code: -32601, message: "Method not found" } },
      { status: 400 }
    );
  };

  return { fetchImpl, calls };
}

describe("1. Port Contract & 1-Line Provider Hot-Swapping", () => {
  it("hot-swaps all 4 adapters through the identical MarketDataProvider port", async () => {
    const resolver = parseNifty500MasterCsv(SAMPLE_NIFTY500_MASTER_CSV);
    const { fetchImpl } = createMockMcpFetch();

    const configs = [
      {
        providerId: PROVIDER_IDS.FIXTURE,
        env: { LATTICE_DEPLOYMENT_MODE: "personal", LATTICE_MARKET_DATA_PROVIDER: "fixture" },
        expectedCommercial: false,
      },
      {
        providerId: PROVIDER_IDS.BHAVCOPY_CSV,
        env: { LATTICE_DEPLOYMENT_MODE: "personal", LATTICE_MARKET_DATA_PROVIDER: "bhavcopy-csv" },
        csvContent: SAMPLE_NSE_UDIFF_CSV,
        expectedCommercial: false,
      },
      {
        providerId: PROVIDER_IDS.NSE_MCP,
        env: { LATTICE_DEPLOYMENT_MODE: "personal", LATTICE_MARKET_DATA_PROVIDER: "nse-mcp" },
        fetchImpl,
        symbolResolver: resolver,
        requestDelayMs: 0,
        expectedCommercial: false,
      },
      {
        providerId: PROVIDER_IDS.COMMERCIAL,
        env: {
          LATTICE_DEPLOYMENT_MODE: "commercial",
          LATTICE_MARKET_DATA_PROVIDER: "commercial",
          LATTICE_COMMERCIAL_LICENSE_KEY: "lic-test-key",
          LATTICE_COMMERCIAL_VENDOR_ENDPOINT: "https://vendor.example.com/eod",
        },
        vendorName: "nse-data-analytics-mock",
        vendorFetcher: async () => ({
          quotes: [
            {
              isin: "INE117A01022",
              symbol: "ABB",
              closeInr: 7573.0,
              prevCloseInr: 7509.5,
              tradeDate: "2026-12-23",
              pricesAdjusted: true,
            },
            {
              isin: "INE073K01018",
              symbol: "SONACOMS",
              closeInr: 978.8,
              prevCloseInr: 965.95,
              tradeDate: "2026-12-23",
              pricesAdjusted: true,
            },
          ],
        }),
        expectedCommercial: true,
      },
    ];

    // Identical consumer function oblivious to underlying adapter implementation
    async function runConsumer(provider) {
      assertValidMarketDataProvider(provider);
      const health = await provider.healthCheck();
      const batch = await provider.fetchEodQuotes(["INE117A01022", "SONACOMS"], "2026-12-23");
      return { meta: provider.getProviderMetadata(), health, batch };
    }

    for (const cfg of configs) {
      const provider = createMarketDataProvider(cfg);
      const { meta, health, batch } = await runConsumer(provider);

      assert.equal(meta.id, cfg.providerId);
      assert.equal(meta.commercialPermitted, cfg.expectedCommercial);
      assert.equal(health.ok, true);
      assert.equal(batch.quotes.length, 2);
      assert.deepEqual(batch.missing, []);
      assert.equal(batch.tradeDate, "2026-12-23");

      const abb = batch.quotes.find((q) => q.symbol === "ABB");
      const sona = batch.quotes.find((q) => q.symbol === "SONACOMS");
      assert.ok(abb);
      assert.ok(sona);
      assert.equal(abb.isin, "INE117A01022");
      assert.equal(abb.closeInr, 7573);
      assert.equal(abb.prevCloseInr, 7509.5);
      assert.equal(abb.dayChangePct, 0.85);
      assert.equal(abb.commercialPermitted, cfg.expectedCommercial);
      assert.equal(sona.isin, "INE073K01018");
      assert.equal(sona.closeInr, 978.8);
      assert.equal(sona.dayChangePct, 1.33);
    }
  });

  it("rejects unknown LATTICE_MARKET_DATA_PROVIDER values clearly", () => {
    assert.throws(
      () =>
        createMarketDataProvider({
          env: { LATTICE_MARKET_DATA_PROVIDER: "unofficial-scraper" },
        }),
      (err) => err instanceof MarketDataProviderError && err.code === "UNKNOWN_MARKET_DATA_PROVIDER"
    );
  });

  it("fails over cleanly from unavailable nse-mcp to local bhavcopy-csv in personal mode", async () => {
    const primary = createMarketDataProvider({
      providerId: "nse-mcp",
      env: { LATTICE_DEPLOYMENT_MODE: "personal" },
      requestDelayMs: 0,
      fetchImpl: async () => new Response("Forbidden", { status: 403 }),
    });
    const fallback = createMarketDataProvider({
      providerId: "bhavcopy-csv",
      env: { LATTICE_DEPLOYMENT_MODE: "personal" },
      csvContent: SAMPLE_NSE_UDIFF_CSV,
    });

    const resilient = createFallbackMarketDataProvider({
      primary,
      fallback,
      env: { LATTICE_DEPLOYMENT_MODE: "personal" },
    });

    const batch = await resilient.fetchEodQuotes(["ABB", "SONACOMS"], "2026-12-23");
    assert.equal(batch.quotes.length, 2);
    assert.equal(batch.quotes[0].sourceName, "bhavcopy-csv");
    assert.ok(batch.warnings.some((w) => w.includes('Primary provider "nse-mcp" failed')));
  });
});

describe("2. Fail-Closed Commercial Licensing Guards", () => {
  it("resolves commercial mode from either LATTICE_DEPLOYMENT_MODE or LATTICE_ENV", () => {
    assert.equal(resolveDeploymentMode({}), "personal");
    assert.equal(resolveDeploymentMode({ LATTICE_DEPLOYMENT_MODE: "personal" }), "personal");
    assert.equal(resolveDeploymentMode({ LATTICE_DEPLOYMENT_MODE: "commercial" }), "commercial");
    assert.equal(resolveDeploymentMode({ LATTICE_ENV: "commercial" }), "commercial");
    assert.equal(
      resolveDeploymentMode({ LATTICE_DEPLOYMENT_MODE: "production-commercial" }),
      "commercial"
    );
    assert.equal(
      resolveDeploymentMode({ LATTICE_DEPLOYMENT_MODE: "personal", LATTICE_ENV: "commercial" }),
      "commercial"
    );
  });

  it("hard-blocks nse-mcp, bhavcopy-csv, fixture, and default provider under commercial mode", () => {
    for (const providerId of ["nse-mcp", "bhavcopy-csv", "fixture", undefined]) {
      const env = {
        LATTICE_DEPLOYMENT_MODE: "commercial",
        ...(providerId ? { LATTICE_MARKET_DATA_PROVIDER: providerId } : {}),
      };
      assert.throws(
        () => createMarketDataProvider({ env, csvContent: SAMPLE_NSE_UDIFF_CSV }),
        (err) => {
          assert.ok(err instanceof CommercialLicenseRequiredError);
          assert.equal(err.code, "COMMERCIAL_LICENSE_REQUIRED");
          assert.equal(err.deploymentMode, "commercial");
          return true;
        },
        `Expected CommercialLicenseRequiredError for providerId=${String(providerId)}`
      );
    }

    // Also blocks via LATTICE_ENV=commercial directly on adapter constructors
    assert.throws(
      () => new NseMcpBhavcopyAdapter({ env: { LATTICE_ENV: "commercial" } }),
      CommercialLicenseRequiredError
    );
    assert.throws(
      () =>
        new NsePublicBhavcopyCsvAdapter({
          csvContent: SAMPLE_NSE_UDIFF_CSV,
          env: { LATTICE_ENV: "commercial" },
        }),
      CommercialLicenseRequiredError
    );
    assert.throws(
      () => new FixtureMarketDataAdapter({ env: { LATTICE_ENV: "commercial" } }),
      CommercialLicenseRequiredError
    );
  });

  it("blocks runtime env flip to commercial mode on already-constructed non-commercial adapters", async () => {
    const mutableEnv = { LATTICE_DEPLOYMENT_MODE: "personal" };
    const adapter = new NseMcpBhavcopyAdapter({
      env: mutableEnv,
      requestDelayMs: 0,
      fetchImpl: createMockMcpFetch().fetchImpl,
    });

    // Flip environment to commercial after instantiation
    mutableEnv.LATTICE_DEPLOYMENT_MODE = "commercial";

    await assert.rejects(
      () => adapter.fetchEodQuotes(["ABB"]),
      CommercialLicenseRequiredError
    );
    await assert.rejects(() => adapter.healthCheck(), CommercialLicenseRequiredError);
  });

  it("enforces aiTrainingPermitted=false on NSE non-commercial adapters", () => {
    const mcp = new NseMcpBhavcopyAdapter({ deploymentMode: "personal" });
    const csv = new NsePublicBhavcopyCsvAdapter({
      deploymentMode: "personal",
      csvContent: SAMPLE_NSE_UDIFF_CSV,
    });
    assert.equal(mcp.getProviderMetadata().commercialPermitted, false);
    assert.equal(mcp.getProviderMetadata().aiTrainingPermitted, false);
    assert.equal(csv.getProviderMetadata().commercialPermitted, false);
    assert.equal(csv.getProviderMetadata().aiTrainingPermitted, false);
  });

  it("allows commercial stub under commercial mode and requires explicit vendor configuration", async () => {
    const stub = createMarketDataProvider({
      env: {
        LATTICE_DEPLOYMENT_MODE: "commercial",
        LATTICE_MARKET_DATA_PROVIDER: "commercial",
      },
    });
    assert.equal(stub.getProviderMetadata().commercialPermitted, true);

    const health = await stub.healthCheck();
    assert.equal(health.ok, false);
    assert.match(health.error, /LATTICE_COMMERCIAL_LICENSE_KEY/);

    await assert.rejects(
      () => stub.fetchEodQuotes(["ABB"]),
      (err) =>
        err instanceof CommercialProviderNotConfiguredError &&
        err.missingConfigKeys.includes("LATTICE_COMMERCIAL_LICENSE_KEY") &&
        err.missingConfigKeys.includes("LATTICE_COMMERCIAL_VENDOR_ENDPOINT")
    );
  });
});

describe("3. NSE & BSE UDiFF CM Bhavcopy CSV Adapter", () => {
  it("parses 34-col UDiFF CSV, filters strictly SctySrs==='EQ', computes dayChangePct, and reports missing rows", async () => {
    const parsed = parseUdiffBhavcopyCsv(SAMPLE_NSE_UDIFF_CSV);
    assert.equal(parsed.tradeDate, "2026-12-23");
    // Only EQ rows (ABB, SONACOMS, NEWLIST); excludes BL, BE, SM
    assert.deepEqual(
      parsed.primaryQuotes.map((q) => q.symbol),
      ["ABB", "SONACOMS", "NEWLIST"]
    );

    const adapter = new NsePublicBhavcopyCsvAdapter({
      csvContent: SAMPLE_NSE_UDIFF_CSV,
      deploymentMode: "personal",
    });

    const result = await adapter.fetchEodQuotes(
      ["INE117A01022", "SONACOMS", "NEWLIST", "SURVCO", "SMECO", "UNKNOWN_TICKER"],
      "2026-12-23"
    );

    assert.equal(result.quotes.length, 3);
    assert.deepEqual(result.missing, ["SURVCO", "SMECO", "UNKNOWN_TICKER"]);
    assert.deepEqual(result.warnings, []);

    const abb = result.quotes[0];
    assert.equal(abb.isin, "INE117A01022");
    assert.equal(abb.closeInr, 7573);
    assert.equal(abb.prevCloseInr, 7509.5);
    assert.equal(abb.dayChangePct, 0.85);
    assert.equal(abb.volume, 95531);

    const newList = result.quotes[2];
    assert.equal(newList.symbol, "NEWLIST");
    assert.equal(newList.dayChangePct, null);
  });

  it("supports optional fallbackSeries for BE surveillance equities only when EQ row is absent", async () => {
    const adapter = new NsePublicBhavcopyCsvAdapter({
      csvContent: SAMPLE_NSE_UDIFF_CSV,
      fallbackSeries: ["BE", "BZ"],
      deploymentMode: "personal",
    });

    const result = await adapter.fetchEodQuotes(["ABB", "SURVCO"], "2026-12-23");
    assert.equal(result.quotes.length, 2);
    assert.equal(result.quotes[0].closeInr, 7573); // Uses EQ row, not BL
    assert.equal(result.quotes[1].symbol, "SURVCO");
    assert.equal(result.quotes[1].closeInr, 412);
    assert.equal(result.quotes[1].dayChangePct, 3);
    assert.ok(result.warnings.some((w) => w.includes('fallback series "BE"')));
  });

  it("loads dated NSE and BSE UDiFF CSV files from a local directory", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "lattice-udiff-"));
    try {
      const nseFile = path.join(tmpDir, "BhavCopy_NSE_CM_0_0_0_20261223_F_0000.csv");
      const bseFile = path.join(tmpDir, "BhavCopy_BSE_CM_0_0_0_20261222_F_0000.CSV");
      fs.writeFileSync(nseFile, SAMPLE_NSE_UDIFF_CSV, "utf8");
      fs.writeFileSync(
        bseFile,
        [
          UDIFF_34_COLS.join(","),
          makeUdiffRow({
            TradDt: "2026-12-22",
            BizDt: "2026-12-22",
            Sgmt: "CM",
            Src: "BSE",
            FinInstrmTp: "STK",
            FinInstrmId: "500002",
            ISIN: "INE117A01022",
            TckrSymb: "ABB",
            SctySrs: "EQ",
            FinInstrmNm: "ABB INDIA LTD",
            OpnPric: "7480.00",
            HghPric: "7520.00",
            LwPric: "7450.00",
            ClsPric: "7509.50",
            LastPric: "7509.50",
            PrvsClsgPric: "7475.00",
            SttlmPric: "7509.50",
            TtlTradgVol: "12000",
            SsnId: "F1",
            NewBrdLotQty: "1",
          }),
        ].join("\n"),
        "utf8"
      );

      const adapter = new NsePublicBhavcopyCsvAdapter({
        csvDir: tmpDir,
        deploymentMode: "personal",
      });

      const latestHealth = await adapter.healthCheck();
      assert.equal(latestHealth.ok, true);
      assert.equal(latestHealth.latestAvailableDate, "2026-12-23");

      // Exact historical BSE fallback date
      const bseBatch = await adapter.fetchEodQuotes(["INE117A01022"], "2026-12-22");
      assert.equal(bseBatch.tradeDate, "2026-12-22");
      assert.equal(bseBatch.quotes.length, 1);
      assert.equal(bseBatch.quotes[0].closeInr, 7509.5);
      assert.equal(bseBatch.quotes[0].dayChangePct, 0.46);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("rejects CSV missing mandatory UDiFF columns", () => {
    assert.throws(
      () => parseUdiffBhavcopyCsv("Symbol,Close\nABB,7573\n"),
      (err) => err instanceof MarketDataProviderError && err.code === "INVALID_UDIFF_HEADERS"
    );
  });
});

describe("4. Official NSE MCP Streamable HTTP JSON-RPC Adapter (Mocked)", () => {
  it("completes initialize handshake, forwards Mcp-Session-Id, lists tools, and parses SSE or JSON", async () => {
    for (const useSse of [false, true]) {
      const resolver = parseNifty500MasterCsv(SAMPLE_NIFTY500_MASTER_CSV);
      const { fetchImpl, calls } = createMockMcpFetch({ useSse });

      const adapter = new NseMcpBhavcopyAdapter({
        deploymentMode: "personal",
        fetchImpl,
        symbolResolver: resolver,
        requestDelayMs: 0,
      });

      const tools = await adapter.listTools();
      assert.ok(tools.some((t) => t.name === "get_bulk_quote"));

      const health = await adapter.healthCheck();
      assert.equal(health.ok, true);
      assert.equal(health.latestAvailableDate, "2026-12-23");
      assert.equal(health.details.totalSymbols, 7202);

      const batch = await adapter.fetchEodQuotes(["INE117A01022", "SONACOMS", "INE000UNKNOWN"]);
      assert.equal(batch.quotes.length, 2);
      assert.deepEqual(batch.missing, ["INE000UNKNOWN"]);
      assert.equal(batch.quotes[0].isin, "INE117A01022");
      assert.equal(batch.quotes[0].symbol, "ABB");
      assert.equal(batch.quotes[0].closeInr, 7573);
      assert.equal(batch.quotes[0].prevCloseInr, 7509.5);
      assert.equal(batch.quotes[0].dayChangePct, 0.85);
      assert.equal(batch.quotes[0].pricesAdjusted, false);

      // Verify exact MCP Streamable HTTP protocol compliance
      assert.equal(calls[0].rpcMethod, "initialize");
      assert.equal(calls[0].rpcParams.protocolVersion, MCP_PROTOCOL_VERSION);
      assert.equal(calls[0].headers.Accept, "application/json, text/event-stream");
      // Subsequent calls forward Mcp-Session-Id returned during initialize
      assert.equal(calls[1].headers["Mcp-Session-Id"], "sess-nse-test-01");
      assert.equal(calls[2].rpcMethod, "tools/call");
      assert.equal(calls[2].rpcParams.name, "get_cache_status");
      assert.equal(calls[3].rpcParams.name, "get_bulk_quote");
    }
  });

  it("chunks >50 symbols sequentially into 50-symbol get_bulk_quote batches", async () => {
    const quotesBySymbol = {};
    const symbols = [];
    for (let i = 1; i <= 112; i += 1) {
      const sym = `SYM${String(i).padStart(3, "0")}`;
      symbols.push(sym);
      quotesBySymbol[sym] = {
        symbol: sym,
        close: 100 + i,
        prev_close: 100,
        pct_change: i,
        date: "2026-12-23",
      };
    }

    const { fetchImpl, calls } = createMockMcpFetch({ quotesBySymbol });
    const sleepCalls = [];
    const adapter = new NseMcpBhavcopyAdapter({
      deploymentMode: "personal",
      fetchImpl,
      requestDelayMs: 50,
      sleepImpl: async (ms) => {
        sleepCalls.push(ms);
      },
      enableCorporateActionCheck: false,
    });

    const result = await adapter.fetchEodQuotes(symbols);
    assert.equal(result.quotes.length, 112);

    const bulkCalls = calls.filter(
      (c) => c.rpcMethod === "tools/call" && c.rpcParams.name === "get_bulk_quote"
    );
    assert.equal(bulkCalls.length, 3);
    assert.equal(bulkCalls[0].rpcParams.arguments.symbols.length, 50);
    assert.equal(bulkCalls[1].rpcParams.arguments.symbols.length, 50);
    assert.equal(bulkCalls[2].rpcParams.arguments.symbols.length, 12);
    assert.ok(sleepCalls.length >= 2);
  });

  it("parses bare float string from get_ltp_by_date when spot fallback is enabled", async () => {
    const { fetchImpl } = createMockMcpFetch({
      quoteDate: "2026-12-23",
      ltpBySymbolDate: { "ABB:2026-12-18": "7412.5" },
    });

    const adapter = new NseMcpBhavcopyAdapter({
      deploymentMode: "personal",
      fetchImpl,
      requestDelayMs: 0,
      allowSpotDateFallback: true,
    });

    const result = await adapter.fetchEodQuotes(["ABB"], "2026-12-18");
    assert.equal(result.quotes.length, 1);
    assert.equal(result.quotes[0].closeInr, 7412.5);
    assert.equal(result.quotes[0].prevCloseInr, null);
    assert.equal(result.quotes[0].dayChangePct, null);
    assert.equal(result.quotes[0].tradeDate, "2026-12-18");
    assert.ok(result.warnings.some((w) => w.includes("get_ltp_by_date")));
  });

  it("checks get_corporate_actions when |dayChangePct| > 15%, compounds same-day split+bonus, and suppresses demerger drop", async () => {
    const { fetchImpl } = createMockMcpFetch({
      quoteDate: "2026-12-23",
      quotesBySymbol: {
        SPLITCO: {
          symbol: "SPLITCO",
          close: 505.0,
          prev_close: 1000.0,
          pct_change: -49.5,
          date: "2026-12-23",
        },
        BOSCHLTD: {
          symbol: "BOSCHLTD",
          close: 3270.0,
          prev_close: 54735.0,
          pct_change: -94.03,
          date: "2026-12-23",
        },
        SIEMENS: {
          symbol: "SIEMENS",
          close: 4100.0,
          prev_close: 6800.0,
          pct_change: -39.71,
          date: "2026-12-23",
        },
      },
      corporateActionsBySymbol: {
        SPLITCO: [
          {
            exDate: "2026-12-23",
            actionType: "SPLIT",
            purpose: "Face Value Split (Sub-Division) - From Rs 10/- to Rs 5/-",
            adjustmentFactor: 0.5,
          },
        ],
        BOSCHLTD: [
          {
            exDate: "2026-12-23",
            actionType: "BONUS",
            purpose: "Bonus 3:1",
            adjustmentFactor: 0.25,
          },
          {
            exDate: "2026-12-23",
            actionType: "SPLIT",
            purpose: "Face Value Split (Sub-Division) - From Rs 10/- Per Share To Rs 2/- Per Share",
            adjustmentFactor: 0.2,
          },
        ],
        SIEMENS: [
          {
            exDate: "2026-12-23",
            actionType: "OTHER",
            purpose: "Demerger of Siemens Energy India Limited",
            adjustmentFactor: 1.0,
          },
        ],
      },
    });

    const adapter = new NseMcpBhavcopyAdapter({
      deploymentMode: "personal",
      fetchImpl,
      requestDelayMs: 0,
      enableCorporateActionCheck: true,
    });

    const batch = await adapter.fetchEodQuotes(["SPLITCO", "BOSCHLTD", "SIEMENS"]);
    const splitCo = batch.quotes.find((q) => q.symbol === "SPLITCO");
    const bosch = batch.quotes.find((q) => q.symbol === "BOSCHLTD");
    const siemens = batch.quotes.find((q) => q.symbol === "SIEMENS");

    // Single 2:1 split: adjustedPrevClose = 500 -> (505 - 500)/500 = +1.0%
    assert.equal(splitCo.corporateActionNotice.actionType, "SPLIT");
    assert.equal(splitCo.corporateActionNotice.adjustmentFactor, 0.5);
    assert.equal(splitCo.dayChangePct, 1);
    assert.ok(batch.warnings.some((w) => w.includes("Adjusted dayChangePct for SPLITCO")));

    // Compound same-day 3:1 Bonus (0.25) + 5:1 Split (0.20) = 0.05 combined factor -> +19.48%
    assert.equal(bosch.corporateActionNotice.actionType, "SPLIT_AND_BONUS");
    assert.equal(bosch.corporateActionNotice.adjustmentFactor, 0.05);
    assert.equal(bosch.dayChangePct, 19.48);
    assert.equal(bosch.closeInr, 3270);
    assert.equal(bosch.prevCloseInr, 54735);
    assert.ok(batch.warnings.some((w) => w.includes("SPLIT_AND_BONUS factor 0.05")));

    // Demerger suppresses raw unadjusted daily % drop to avoid misleading readers
    assert.equal(siemens.corporateActionNotice.actionType, "DEMERGER");
    assert.equal(siemens.dayChangePct, null);
    assert.ok(batch.warnings.some((w) => w.includes("Ex-Demerger")));
  });

  it("strictly forbids non-read-only MCP tools such as force_gc", async () => {
    const { fetchImpl, calls } = createMockMcpFetch();
    const adapter = new NseMcpBhavcopyAdapter({
      deploymentMode: "personal",
      fetchImpl,
      requestDelayMs: 0,
    });

    await assert.rejects(
      () => adapter.callTool("force_gc", {}),
      (err) => err instanceof MarketDataProviderError && err.code === "FORBIDDEN_MCP_TOOL"
    );
    assert.equal(calls.length, 0);
  });

  it("retries transient HTTP 503 errors with backoff, but aborts immediately on HTTP 403", async () => {
    let transientAttempts = 0;
    const { fetchImpl: retryFetch } = createMockMcpFetch({
      onRequest: async (req) => {
        if (req.rpcMethod === "tools/call" && transientAttempts === 0) {
          transientAttempts += 1;
          return new Response("Service Unavailable", { status: 503 });
        }
        return null;
      },
    });

    const retryingAdapter = new NseMcpBhavcopyAdapter({
      deploymentMode: "personal",
      fetchImpl: retryFetch,
      requestDelayMs: 0,
      retryBaseDelayMs: 0,
      maxRetries: 2,
    });
    const okBatch = await retryingAdapter.fetchEodQuotes(["ABB"]);
    assert.equal(okBatch.quotes.length, 1);
    assert.equal(transientAttempts, 1);

    // HTTP 403 must abort immediately without retrying
    let forbiddenCalls = 0;
    const forbiddenAdapter = new NseMcpBhavcopyAdapter({
      deploymentMode: "personal",
      requestDelayMs: 0,
      retryBaseDelayMs: 0,
      maxRetries: 2,
      fetchImpl: async () => {
        forbiddenCalls += 1;
        return new Response("Forbidden by Akamai WAF", { status: 403 });
      },
    });

    await assert.rejects(
      () => forbiddenAdapter.fetchEodQuotes(["ABB"]),
      (err) =>
        err instanceof MarketDataProviderError &&
        err.code === "NSE_MCP_FORBIDDEN" &&
        err.httpStatus === 403 &&
        err.retryable === false
    );
    assert.equal(forbiddenCalls, 1);
  });
});

describe("5. Local SQLite (node:sqlite) & JSON EOD Cache (1 Fetch / Day)", () => {
  it("caches fetched EOD quotes in SQLite and avoids duplicate NSE MCP network calls on the same date", async () => {
    const resolver = parseNifty500MasterCsv(SAMPLE_NIFTY500_MASTER_CSV);
    const { fetchImpl, calls } = createMockMcpFetch({ quoteDate: "2026-12-23" });
    const cache = new SqliteEodCache({ dbPath: ":memory:" });

    try {
      const adapter = new NseMcpBhavcopyAdapter({
        deploymentMode: "personal",
        fetchImpl,
        symbolResolver: resolver,
        cache,
        requestDelayMs: 0,
      });

      // First fetch hits initialize + get_bulk_quote (2 RPC calls)
      const first = await adapter.fetchEodQuotes(["INE117A01022", "SONACOMS"], "2026-12-23");
      assert.equal(first.quotes.length, 2);
      assert.equal(calls.length, 2);

      // Second fetch for the same tradeDate serves 100% from SQLite (ZERO additional network calls!)
      const second = await adapter.fetchEodQuotes(["INE117A01022", "SONACOMS"], "2026-12-23");
      assert.equal(second.quotes.length, 2);
      assert.equal(calls.length, 2);
      assert.equal(second.quotes[0].closeInr, 7573);

      // Sync run audit + static JSON snapshot export
      cache.recordSyncRun({
        providerId: "nse-mcp",
        deploymentMode: "personal",
        tradeDate: "2026-12-23",
        quotesSynced: 2,
        missingCount: 0,
        status: "OK",
      });
      assert.equal(cache.listSyncRuns().length, 1);

      const snapshot = cache.exportLatestSnapshot();
      assert.equal(snapshot.tradeDate, "2026-12-23");
      assert.equal(snapshot.quoteCount, 2);
      assert.equal(snapshot.quotesByIsin.INE117A01022.closeInr, 7573);
      assert.equal(snapshot.quotesBySymbol.SONACOMS.closeInr, 978.8);
    } finally {
      cache.close();
    }
  });

  it("persists and reloads EOD quotes cleanly using JsonEodCache", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "lattice-json-cache-"));
    try {
      const filePath = path.join(tmpDir, "eod-cache.json");
      const fixture = new FixtureMarketDataAdapter({ deploymentMode: "personal" });
      const batch = await fixture.fetchEodQuotes(["ABB", "SONACOMS"], "2026-12-23");

      const writer = new JsonEodCache({ filePath });
      writer.upsertQuotes(batch.quotes);
      writer.close();

      const reader = new JsonEodCache({ filePath });
      assert.equal(reader.getLatestTradeDate(), "2026-12-23");
      const cached = reader.getQuotesForDate(["INE117A01022", "SONACOMS"], "2026-12-23");
      assert.equal(cached.size, 2);
      assert.equal(cached.get("INE117A01022").closeInr, 7573);
      reader.close();
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe("6. Launch Dataset Sync Script (sync-eod.mjs)", () => {
  it("extracts all unique NSE symbols from launch-dataset.json and writes SQLite + quotes-latest.json", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "lattice-sync-eod-"));
    try {
      const miniDatasetPath = path.join(tmpDir, "launch-dataset.json");
      const sqlitePath = path.join(tmpDir, "eod.sqlite");
      const outputPath = path.join(tmpDir, "quotes-latest.json");

      const miniDataset = {
        companies: [
          { isin: "INE117A01022", nseSymbol: "ABB", companyName: "ABB India" },
          { isin: "INE073K01018", nseSymbol: "SONACOMS", companyName: "Sona Comstar" },
        ],
        themes: [
          {
            themeId: "thm_robotics",
            activeMembers: [
              { isin: "INE073K01018", nseSymbol: "SONACOMS", companyName: "Sona Comstar" },
            ],
            exitedOrDivested: [
              { isin: "INE117A01022", nseSymbol: "ABB", companyName: "ABB India" },
            ],
          },
        ],
      };
      fs.writeFileSync(miniDatasetPath, JSON.stringify(miniDataset), "utf8");

      const instruments = extractLaunchInstruments(miniDataset);
      assert.equal(instruments.length, 2);

      const { fetchImpl } = createMockMcpFetch();
      const summary = await syncLaunchEodQuotes({
        datasetPath: miniDatasetPath,
        sqlitePath,
        outputPath,
        deploymentMode: "personal",
        providerId: "nse-mcp",
        fetchImpl,
        requestDelayMs: 0,
      });

      assert.equal(summary.syncedCount, 2);
      assert.equal(summary.usedFallback, false);
      assert.equal(fs.existsSync(sqlitePath), true);
      assert.equal(fs.existsSync(outputPath), true);

      const exported = JSON.parse(fs.readFileSync(outputPath, "utf8"));
      assert.equal(exported.source, "Official NSE Bhavcopy MCP (Non-Commercial Personal Use)");
      assert.equal(exported.providerId, "nse-mcp");
      assert.equal(exported.commercialPermitted, false);
      assert.equal(exported.quotesBySymbol.ABB.closeInr, 7573);
      assert.equal(exported.quotesByIsin.INE073K01018.closeInr, 978.8);

      // Verify offline fallback to local SQLite when NSE MCP becomes unreachable
      const cachedFallback = await syncLaunchEodQuotes({
        datasetPath: miniDatasetPath,
        sqlitePath,
        outputPath,
        deploymentMode: "personal",
        providerId: "nse-mcp",
        fetchImpl: async () => {
          throw new Error("Simulated offline network");
        },
        requestDelayMs: 0,
      });
      assert.equal(cachedFallback.usedFallback, true);
      assert.equal(cachedFallback.syncedCount, 2);

      // Verify offline cold fallback to FixtureMarketDataAdapter when SQLite is empty
      const coldSqlitePath = path.join(tmpDir, "cold.sqlite");
      const coldFallback = await syncLaunchEodQuotes({
        datasetPath: miniDatasetPath,
        sqlitePath: coldSqlitePath,
        outputPath,
        deploymentMode: "personal",
        providerId: "nse-mcp",
        fetchImpl: async () => {
          throw new Error("Simulated offline network");
        },
        requestDelayMs: 0,
      });
      assert.equal(coldFallback.usedFallback, true);
      assert.equal(coldFallback.payload.providerId, "fixture");
      assert.equal(coldFallback.syncedCount, 2);

      // Verify official 500-company nifty500-roster.json parses cleanly & handles non-EQ series gracefully
      if (fs.existsSync(DEFAULT_NIFTY500_ROSTER_PATH)) {
        const realRoster = JSON.parse(fs.readFileSync(DEFAULT_NIFTY500_ROSTER_PATH, "utf8"));
        const rosterInstruments = extractRosterInstruments(realRoster);
        assert.equal(rosterInstruments.length, 500, "Expected all 500 NIFTY 500 roster instruments");
        const rrInstruments = rosterInstruments.filter((i) => i.series === "RR");
        const beInstruments = rosterInstruments.filter((i) => i.series === "BE");
        assert.equal(rrInstruments.length, 3);
        assert.equal(beInstruments.length, 1);
      }

      // Verify missing non-EQ/REIT/BE quotes degrade gracefully without failing sync
      const mixedRosterPath = path.join(tmpDir, "mixed-roster.json");
      fs.writeFileSync(
        mixedRosterPath,
        JSON.stringify({
          effectiveDate: "2026-12-23",
          contentSha256: "test-hash",
          issuers: [
            { isin: "INE117A01022", nseSymbol: "ABB", series: "EQ", displayName: "ABB India" },
            { isin: "INE041025011", nseSymbol: "EMBASSY", series: "RR", displayName: "Embassy Office Parks REIT" },
            { isin: "INE089C01029", nseSymbol: "STLTECH", series: "BE", displayName: "Sterlite Technologies" },
          ],
        }),
        "utf8"
      );
      const mixedOutputPath = path.join(tmpDir, "mixed-quotes.json");
      const mixedSummary = await syncLaunchEodQuotes({
        datasetPath: mixedRosterPath,
        sqlitePath: path.join(tmpDir, "mixed.sqlite"),
        outputPath: mixedOutputPath,
        deploymentMode: "personal",
        providerId: "nse-mcp",
        fetchImpl,
        requestDelayMs: 0,
      });
      assert.equal(mixedSummary.instrumentsCount, 3);
      assert.equal(mixedSummary.syncedCount, 1);
      assert.deepEqual(mixedSummary.missingSymbols.sort(), ["EMBASSY", "STLTECH"]);
      assert.ok(mixedSummary.missingDetails.some((d) => d.symbol === "EMBASSY" && d.series === "RR"));
      assert.ok(mixedSummary.missingDetails.some((d) => d.symbol === "STLTECH" && d.series === "BE"));
      assert.ok(mixedSummary.warnings.some((w) => w.includes("Non-EQ securities")));

      // Verify launch-dataset.json in repo parses cleanly if present
      if (fs.existsSync(DEFAULT_LAUNCH_DATASET_PATH)) {
        const realDataset = JSON.parse(fs.readFileSync(DEFAULT_LAUNCH_DATASET_PATH, "utf8"));
        const realInstruments = extractLaunchInstruments(realDataset);
        assert.ok(realInstruments.length >= 40, "Expected launch dataset instruments >= 40");
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("refuses to run sync-eod.mjs with nse-mcp under commercial deployment mode (no fallback)", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "lattice-sync-comm-"));
    try {
      const miniDatasetPath = path.join(tmpDir, "launch-dataset.json");
      fs.writeFileSync(
        miniDatasetPath,
        JSON.stringify({ companies: [{ isin: "INE117A01022", nseSymbol: "ABB" }], themes: [] }),
        "utf8"
      );

      await assert.rejects(
        () =>
          syncLaunchEodQuotes({
            datasetPath: miniDatasetPath,
            sqlitePath: path.join(tmpDir, "comm.sqlite"),
            outputPath: path.join(tmpDir, "quotes.json"),
            env: { LATTICE_DEPLOYMENT_MODE: "commercial", LATTICE_MARKET_DATA_PROVIDER: "nse-mcp" },
          }),
        CommercialLicenseRequiredError
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe("7. Optional Live Non-Destructive NSE MCP Health Check", () => {
  it("connects read-only to live NSE Bhavcopy MCP when LATTICE_RUN_LIVE_MCP_TEST=1", async (t) => {
    if (process.env.LATTICE_RUN_LIVE_MCP_TEST !== "1") {
      t.skip("Set LATTICE_RUN_LIVE_MCP_TEST=1 to run the live read-only NSE MCP health check.");
      return;
    }

    const resolver = parseNifty500MasterCsv(SAMPLE_NIFTY500_MASTER_CSV);
    const adapter = new NseMcpBhavcopyAdapter({
      endpointUrl: DEFAULT_NSE_MCP_ENDPOINT,
      deploymentMode: "personal",
      symbolResolver: resolver,
      requestDelayMs: 500,
      timeoutMs: 12000,
      maxRetries: 0,
    });

    const health = await adapter.healthCheck();
    if (!health.ok) {
      t.skip(`Live NSE MCP endpoint unreachable or unavailable right now: ${health.error}`);
      return;
    }

    assert.equal(health.providerId, "nse-mcp");
    assert.ok(health.latestAvailableDate, "Expected latestAvailableDate from live get_cache_status");

    const batch = await adapter.fetchEodQuotes(["INE117A01022", "SONACOMS"]);
    assert.equal(batch.quotes.length, 2);
    assert.equal(batch.quotes[0].commercialPermitted, false);
    assert.ok(batch.quotes[0].closeInr > 0);
  });
});

describe("8. Official NSE MCP NIFTY 50 Index Adapter & Sync (sync-index.mjs)", () => {
  const MOCK_HISTORY_ROWS = [
    { indexName: "Nifty 50", close: 25698.9, date: "2026-12-18" },
    { indexName: "Nifty 50", close: 25562.55, date: "2026-12-21" },
    { indexName: "Nifty 50", close: 25465.2, date: "2026-12-22" },
    { indexName: "Nifty 50", close: 25526.0, date: "2026-12-23" },
    { indexName: "Nifty 50", close: 25280.4, date: "2026-12-24" },
  ];

  function createMockIndexFetch({
    snapshotDate = "2026-12-24",
    snapshotClose = 25280.4,
    snapshotChange = -245.6,
    snapshotPct = -0.96,
    historyRows = MOCK_HISTORY_ROWS,
    cmQuotePayload = null,
    failBhavcopy = false,
    failCmMarket = false,
  } = {}) {
    return async (url, init) => {
      const body = JSON.parse(init.body);
      const isCm = url === DEFAULT_NSE_CM_MARKET_MCP_ENDPOINT;

      if (isCm) {
        if (failCmMarket) {
          return new Response("Service Unavailable", { status: 503 });
        }
        if (body.method === "tools/call" && body.params?.name === "cm_get_index_quote") {
          const payload = cmQuotePayload || {
            nseTimestamp: "24-Dec-2026 15:40:00",
            index: {
              indexName: "NIFTY 50",
              last: 25280.4,
              previousClose: 25526.0,
              change: -245.6,
              percChange: -0.96,
              open: 25490.45,
              high: 25496.25,
              low: 25253.0,
            },
          };
          return new Response(
            JSON.stringify({
              jsonrpc: "2.0",
              id: body.id,
              result: {
                content: [{ type: "text", text: JSON.stringify(payload) }],
                isError: false,
              },
            }),
            { status: 200, headers: { "content-type": "application/json" } }
          );
        }
      }

      if (failBhavcopy) {
        return new Response("Bad Gateway", { status: 502 });
      }

      if (body.method === "initialize") {
        return new Response(
          JSON.stringify({
            jsonrpc: "2.0",
            id: body.id,
            result: {
              protocolVersion: MCP_PROTOCOL_VERSION,
              serverInfo: { name: "nse-bhavcopy-redis-mcp", version: "1.0.0" },
            },
          }),
          { status: 200, headers: { "content-type": "application/json" } }
        );
      }

      if (body.method === "tools/call" && body.params?.name === "get_index_snapshot") {
        return new Response(
          JSON.stringify({
            jsonrpc: "2.0",
            id: body.id,
            result: {
              content: [
                {
                  type: "text",
                  text: JSON.stringify({
                    date: snapshotDate,
                    indices: [
                      {
                        indexName: "Nifty 50",
                        open: 25490.45,
                        high: 25496.25,
                        low: 25253.0,
                        close: snapshotClose,
                        pointsChange: snapshotChange,
                        pctChange: snapshotPct,
                        date: snapshotDate,
                      },
                      {
                        indexName: "Nifty 500",
                        close: 23664.05,
                        pointsChange: -214.2,
                        pctChange: -0.9,
                        date: snapshotDate,
                      },
                    ],
                  }),
                },
              ],
              isError: false,
            },
          }),
          { status: 200, headers: { "content-type": "application/json" } }
        );
      }

      if (body.method === "tools/call" && body.params?.name === "get_index_history") {
        return new Response(
          JSON.stringify({
            jsonrpc: "2.0",
            id: body.id,
            result: {
              content: [
                {
                  type: "text",
                  text: JSON.stringify({
                    index: "Nifty 50",
                    trading_days: historyRows.length,
                    data: historyRows,
                  }),
                },
              ],
              isError: false,
            },
          }),
          { status: 200, headers: { "content-type": "application/json" } }
        );
      }

      throw new Error(`Unexpected mock call: ${url} ${body.method} ${body.params?.name || ""}`);
    };
  }

  it("fetches exact NIFTY 50 EOD snapshot + verified >=5pt sparkline outside market hours", async () => {
    const adapter = new NseMcpIndexAdapter({
      deploymentMode: "personal",
      fetchImpl: createMockIndexFetch(),
      requestDelayMs: 0,
      nowProvider: () => new Date("2026-12-26T04:30:00Z"), // Saturday 10:00 IST
    });

    const snapshot = await adapter.fetchMarketIndex();
    assert.equal(snapshot.symbol, "NIFTY 50");
    assert.equal(snapshot.value, 25280.4);
    assert.equal(snapshot.change, -245.6);
    assert.equal(snapshot.changePct, -0.96);
    assert.equal(snapshot.previousClose, 25526);
    assert.equal(snapshot.asOfDate, "2026-12-24");
    assert.equal(snapshot.asOfTime, "15:30 IST");
    assert.equal(snapshot.dataKind, MARKET_INDEX_DATA_KINDS.EOD);
    assert.equal(snapshot.marketStatus, "Market closed · EOD");
    assert.equal(snapshot.commercialPermitted, false);
    assert.equal(snapshot.aiTrainingPermitted, false);
    assert.equal(snapshot.sparkline?.length, 5);
    assert.equal(snapshot.sparkline?.[0].label, "18 Dec");
    assert.equal(snapshot.sparkline?.[4].value, 25280.4);
  });

  it("distinguishes DELAYED_INTRADAY during active NSE market hours without simulating ticks", async () => {
    const fetchImpl = createMockIndexFetch({
      snapshotDate: "2026-12-24",
      cmQuotePayload: {
        nseTimestamp: "28-Dec-2026 11:39:00",
        index: {
          indexName: "NIFTY 50",
          last: 25410.25,
          previousClose: 25280.4,
          change: 129.85,
          percChange: 0.51,
          open: 25310.0,
          high: 25430.5,
          low: 25295.0,
        },
      },
    });

    const adapter = new NseMcpIndexAdapter({
      deploymentMode: "personal",
      fetchImpl,
      requestDelayMs: 0,
      nowProvider: () => new Date("2026-12-28T06:10:00Z"), // Monday 11:40 IST
    });

    const snapshot = await adapter.fetchMarketIndex();
    assert.equal(snapshot.dataKind, MARKET_INDEX_DATA_KINDS.DELAYED_INTRADAY);
    assert.equal(snapshot.marketStatus, "Market open · Delayed 1–3 min");
    assert.equal(snapshot.asOfDate, "2026-12-28");
    assert.equal(snapshot.asOfTime, "11:39 IST");
    assert.equal(snapshot.value, 25410.25);
    assert.equal(snapshot.change, 129.85);
    assert.equal(snapshot.sourceUrl, DEFAULT_NSE_CM_MARKET_MCP_ENDPOINT);
  });

  it("omits sparkline when fewer than 5 verified points exist and never fabricates fallback prices", async () => {
    const shortSeries = buildVerifiedSparkline(MOCK_HISTORY_ROWS.slice(0, 3));
    assert.equal(shortSeries, undefined);

    assert.equal(formatIndexShortDate("2026-12-24"), "24 Dec");
    assert.deepEqual(parseNseTimestampToIst("24-Dec-2026 15:40:00"), {
      isoDate: "2026-12-24",
      timeLabel: "15:40 IST",
      minutesOfDay: 15 * 60 + 40,
    });

    assert.throws(
      () =>
        createMarketIndexSnapshot({
          symbol: "NIFTY 50",
          value: Number.NaN,
          change: 0,
          changePct: 0,
          previousClose: 25000,
          asOfDate: "2026-12-24",
          dataKind: "EOD",
        }),
      MarketDataProviderError
    );

    const failingAdapter = new NseMcpIndexAdapter({
      deploymentMode: "personal",
      fetchImpl: createMockIndexFetch({ failBhavcopy: true, failCmMarket: true }),
      requestDelayMs: 0,
      maxRetries: 0,
    });
    await assert.rejects(() => failingAdapter.fetchMarketIndex(), MarketDataProviderError);
  });

  it("hard-blocks NseMcpIndexAdapter and syncMarketIndex under commercial mode (fail-closed)", async () => {
    assert.throws(
      () => new NseMcpIndexAdapter({ env: { LATTICE_DEPLOYMENT_MODE: "commercial" } }),
      CommercialLicenseRequiredError
    );

    await assert.rejects(
      () =>
        syncMarketIndex({
          outputPath: null,
          env: { LATTICE_ENV: "commercial" },
        }),
      CommercialLicenseRequiredError
    );
  });

  it("writes verified market-index.json end-to-end via syncMarketIndex()", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "lattice-index-sync-"));
    try {
      const outputPath = path.join(tmpDir, "market-index.json");
      const res = await syncMarketIndex({
        outputPath,
        deploymentMode: "personal",
        fetchImpl: createMockIndexFetch(),
        requestDelayMs: 0,
        nowProvider: () => new Date("2026-12-26T04:30:00Z"),
      });

      assert.equal(res.sparklinePoints, 5);
      const written = JSON.parse(fs.readFileSync(outputPath, "utf8"));
      assert.equal(written.symbol, "NIFTY 50");
      assert.equal(written.value, 25280.4);
      assert.equal(written.dataKind, "EOD");
      assert.equal(written.sparkline.length, 5);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
