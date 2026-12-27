import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { deflateRawSync } from "node:zlib";

import {
  CommercialLicenseRequiredError,
  MarketDataProviderError,
  PROVIDER_IDS,
  extractSingleCsvFromZip,
  parseNseIndexCloseCsv,
} from "../src/index.mjs";
import {
  isIndexPayloadSemanticallyEqual,
  isQuotesPayloadSemanticallyEqual,
  syncDailyEod,
  validateIndexPayload,
  validateQuotesPayload,
} from "../scripts/sync-daily-eod.mjs";

/**
 * Builds a minimal valid PKZIP (Deflate method 8) buffer containing a single file,
 * matching NSE's `BhavCopy_NSE_CM_0_0_0_YYYYMMDD_F_0000.csv.zip` archive structure.
 */
function buildSingleFileZip(fileName, contentStr) {
  const nameBuf = Buffer.from(fileName, "utf8");
  const rawBuf = Buffer.from(contentStr, "utf8");
  const compBuf = deflateRawSync(rawBuf);

  const localHeader = Buffer.alloc(30 + nameBuf.length);
  localHeader.writeUInt32LE(0x04034b50, 0);
  localHeader.writeUInt16LE(20, 4);
  localHeader.writeUInt16LE(0, 6);
  localHeader.writeUInt16LE(8, 8); // deflate
  localHeader.writeUInt32LE(compBuf.length, 18);
  localHeader.writeUInt32LE(rawBuf.length, 22);
  localHeader.writeUInt16LE(nameBuf.length, 26);
  localHeader.writeUInt16LE(0, 28);
  nameBuf.copy(localHeader, 30);

  const cdOffset = localHeader.length + compBuf.length;
  const cdHeader = Buffer.alloc(46 + nameBuf.length);
  cdHeader.writeUInt32LE(0x02014b50, 0);
  cdHeader.writeUInt16LE(20, 4);
  cdHeader.writeUInt16LE(20, 6);
  cdHeader.writeUInt16LE(0, 8);
  cdHeader.writeUInt16LE(8, 10); // deflate
  cdHeader.writeUInt32LE(compBuf.length, 20);
  cdHeader.writeUInt32LE(rawBuf.length, 24);
  cdHeader.writeUInt16LE(nameBuf.length, 28);
  cdHeader.writeUInt16LE(0, 30);
  cdHeader.writeUInt16LE(0, 32);
  cdHeader.writeUInt32LE(0, 42); // localHeaderOffset
  nameBuf.copy(cdHeader, 46);

  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(1, 8);
  eocd.writeUInt16LE(1, 10);
  eocd.writeUInt32LE(cdHeader.length, 12);
  eocd.writeUInt32LE(cdOffset, 16);

  return Buffer.concat([localHeader, compBuf, cdHeader, eocd]);
}

function makeIndexSnapshot(overrides = {}) {
  return {
    schemaVersion: "1.0.0",
    symbol: "NIFTY 50",
    value: 25280.4,
    change: -245.6,
    changePct: -0.96,
    previousClose: 25526,
    asOfDate: "2026-12-24",
    asOfTime: "15:30 IST",
    dataKind: "EOD",
    marketStatus: "Market closed · EOD",
    source: "Official NSE Bhavcopy MCP",
    sourceUrl: "https://mcp.nseindia.in/bhavcopy/cm/mcp",
    disclaimer: "Official NSE MCP index data for personal educational use only.",
    sparkline: [
      { label: "18 Dec", value: 25728.55, date: "2026-12-18" },
      { label: "21 Dec", value: 25562.55, date: "2026-12-21" },
      { label: "22 Dec", value: 25465.2, date: "2026-12-22" },
      { label: "23 Dec", value: 25526, date: "2026-12-23" },
      { label: "24 Dec", value: 25280.4, date: "2026-12-24" },
    ],
    sparklineCaption: "5-session EOD close trend",
    open: 25490.45,
    high: 25496.25,
    low: 25253,
    generatedAtIso: "2026-12-27T04:00:00.000Z",
    licenseScope: "PERSONAL_NON_COMMERCIAL",
    commercialPermitted: false,
    aiTrainingPermitted: false,
    ...overrides,
  };
}

function makeQuotesPayload(count = 460, tradeDate = "2026-12-24", overrides = {}) {
  const quotesBySymbol = {};
  const quotesByIsin = {};
  for (let i = 1; i <= count; i += 1) {
    const symbol = `SYM${String(i).padStart(3, "0")}`;
    const isin = `INE${String(i).padStart(6, "0")}010`;
    const quote = {
      isin,
      symbol,
      series: "EQ",
      closeInr: Number((100 + i * 1.25).toFixed(2)),
      prevCloseInr: Number((99 + i * 1.25).toFixed(2)),
      openInr: Number((99.5 + i * 1.25).toFixed(2)),
      highInr: Number((101 + i * 1.25).toFixed(2)),
      lowInr: Number((98.5 + i * 1.25).toFixed(2)),
      volume: 10000 + i * 10,
      dayChangePct: 1.0,
      tradeDate,
      sourceName: "Official NSE Bhavcopy MCP (Non-Commercial Personal Use)",
      commercialPermitted: false,
      pricesAdjusted: false,
      corporateActionNotice: null,
      fetchedAtIso: "2026-12-27T04:00:00.000Z",
    };
    quotesBySymbol[symbol] = quote;
    quotesByIsin[isin] = quote;
  }

  return {
    schemaVersion: "1.1.0",
    generatedAtIso: "2026-12-27T04:00:00.000Z",
    tradeDate,
    source: "Official NSE Bhavcopy MCP (Non-Commercial Personal Use)",
    providerId: PROVIDER_IDS.NSE_MCP,
    licenseScope: "PERSONAL_NON_COMMERCIAL",
    commercialPermitted: false,
    aiTrainingPermitted: false,
    attributionText: "NSE EOD Bhavcopy via Official NSE MCP",
    quoteCount: count,
    requestedCount: count,
    missingSymbols: [],
    missingDetails: [],
    warnings: [],
    quotesBySymbol,
    quotesByIsin,
    ...overrides,
  };
}

describe("9. Unified Daily EOD Sync (sync-daily-eod.mjs) & NSE Archive Fallback", () => {
  it("treats unchanged semantic market data as an idempotent no-op even when timestamps change", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "lattice-daily-idemp-"));
    try {
      const indexPath = path.join(tmpDir, "market-index.json");
      const quotesPath = path.join(tmpDir, "quotes-latest.json");
      const ghOutPath = path.join(tmpDir, "github_output.txt");

      const initialIndex = makeIndexSnapshot({ generatedAtIso: "2026-12-26T04:00:00.000Z" });
      const initialQuotes = makeQuotesPayload(460, "2026-12-24", {
        generatedAtIso: "2026-12-26T04:00:00.000Z",
      });
      fs.writeFileSync(indexPath, `${JSON.stringify(initialIndex, null, 2)}\n`, "utf8");
      fs.writeFileSync(quotesPath, `${JSON.stringify(initialQuotes, null, 2)}\n`, "utf8");

      const indexMtimeBefore = fs.statSync(indexPath).mtimeMs;
      const quotesMtimeBefore = fs.statSync(quotesPath).mtimeMs;

      // Next run returns identical market values with brand-new generatedAtIso & fetchedAtIso.
      const nextIndex = makeIndexSnapshot({ generatedAtIso: "2026-12-27T14:00:00.000Z" });
      const nextQuotes = makeQuotesPayload(460, "2026-12-24", {
        generatedAtIso: "2026-12-27T14:00:00.000Z",
      });
      for (const q of Object.values(nextQuotes.quotesBySymbol)) {
        q.fetchedAtIso = "2026-12-27T14:00:01.000Z";
      }

      assert.equal(isIndexPayloadSemanticallyEqual(initialIndex, nextIndex), true);
      assert.equal(isQuotesPayloadSemanticallyEqual(initialQuotes, nextQuotes), true);

      const res = await syncDailyEod({
        indexOutputPath: indexPath,
        quotesOutputPath: quotesPath,
        githubOutputPath: ghOutPath,
        deploymentMode: "personal",
        syncIndexImpl: async () => ({ snapshot: nextIndex }),
        syncQuotesImpl: async () => ({ payload: nextQuotes }),
      });

      assert.equal(res.changed, false);
      assert.equal(res.indexChanged, false);
      assert.equal(res.stocksChanged, false);
      assert.equal(fs.statSync(indexPath).mtimeMs, indexMtimeBefore);
      assert.equal(fs.statSync(quotesPath).mtimeMs, quotesMtimeBefore);

      // Existing volatile timestamps on disk must remain untouched (zero git diff).
      const onDiskIndex = JSON.parse(fs.readFileSync(indexPath, "utf8"));
      assert.equal(onDiskIndex.generatedAtIso, "2026-12-26T04:00:00.000Z");

      const ghOut = fs.readFileSync(ghOutPath, "utf8");
      assert.match(ghOut, /^changed=false$/m);
      assert.match(ghOut, /^index_date=2026-12-24$/m);
      assert.match(ghOut, /^stocks_date=2026-12-24$/m);
      assert.match(ghOut, /^quote_count=460$/m);
      assert.match(ghOut, /^nifty_value=25280\.40$/m);
      assert.match(ghOut, /^nifty_change_pct=-0\.96$/m);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("detects real market updates when tradeDate/asOfDate advance and emits changed=true to GITHUB_OUTPUT", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "lattice-daily-update-"));
    try {
      const indexPath = path.join(tmpDir, "market-index.json");
      const quotesPath = path.join(tmpDir, "quotes-latest.json");
      const ghOutPath = path.join(tmpDir, "github_output.txt");

      fs.writeFileSync(indexPath, `${JSON.stringify(makeIndexSnapshot(), null, 2)}\n`, "utf8");
      fs.writeFileSync(
        quotesPath,
        `${JSON.stringify(makeQuotesPayload(460, "2026-12-23"), null, 2)}\n`,
        "utf8"
      );

      const updatedIndex = makeIndexSnapshot({
        asOfDate: "2026-12-28",
        value: 25410.25,
        change: 129.85,
        changePct: 0.51,
        previousClose: 25280.4,
      });
      const updatedQuotes = makeQuotesPayload(460, "2026-12-28");

      const res = await syncDailyEod({
        indexOutputPath: indexPath,
        quotesOutputPath: quotesPath,
        githubOutputPath: ghOutPath,
        deploymentMode: "personal",
        syncIndexImpl: async () => ({ snapshot: updatedIndex }),
        syncQuotesImpl: async () => ({ payload: updatedQuotes }),
      });

      assert.equal(res.changed, true);
      assert.equal(res.indexChanged, true);
      assert.equal(res.stocksChanged, true);

      const diskIndex = JSON.parse(fs.readFileSync(indexPath, "utf8"));
      const diskQuotes = JSON.parse(fs.readFileSync(quotesPath, "utf8"));
      assert.equal(diskIndex.asOfDate, "2026-12-28");
      assert.equal(diskIndex.value, 25410.25);
      assert.equal(diskQuotes.tradeDate, "2026-12-28");

      const ghOut = fs.readFileSync(ghOutPath, "utf8");
      assert.match(ghOut, /^changed=true$/m);
      assert.match(ghOut, /^index_date=2026-12-28$/m);
      assert.match(ghOut, /^stocks_date=2026-12-28$/m);
      assert.match(ghOut, /^quote_count=460$/m);
      assert.match(ghOut, /^nifty_value=25410\.25$/m);
      assert.match(ghOut, /^nifty_change_pct=0\.51$/m);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("refuses to overwrite existing files on fixture, non-EOD, <=0 value, or <450 quote payloads", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "lattice-daily-failsafe-"));
    try {
      const indexPath = path.join(tmpDir, "market-index.json");
      const quotesPath = path.join(tmpDir, "quotes-latest.json");

      const sentinelIndex = makeIndexSnapshot();
      const sentinelQuotes = makeQuotesPayload(480, "2026-12-24");
      fs.writeFileSync(indexPath, `${JSON.stringify(sentinelIndex, null, 2)}\n`, "utf8");
      fs.writeFileSync(quotesPath, `${JSON.stringify(sentinelQuotes, null, 2)}\n`, "utf8");

      // Direct validators
      assert.throws(() => validateIndexPayload(makeIndexSnapshot({ value: 0 })), MarketDataProviderError);
      assert.throws(
        () => validateIndexPayload(makeIndexSnapshot({ dataKind: "DELAYED_INTRADAY" })),
        MarketDataProviderError
      );
      assert.throws(
        () => validateQuotesPayload(makeQuotesPayload(460, "2026-12-24", { providerId: "fixture" })),
        MarketDataProviderError
      );
      assert.throws(
        () => validateQuotesPayload(makeQuotesPayload(449, "2026-12-24")),
        MarketDataProviderError
      );

      // End-to-end refusal leaves existing files intact on disk
      await assert.rejects(
        () =>
          syncDailyEod({
            indexOutputPath: indexPath,
            quotesOutputPath: quotesPath,
            deploymentMode: "personal",
            syncIndexImpl: async () => ({
              snapshot: makeIndexSnapshot({ asOfDate: "2026-12-28", value: 25999 }),
            }),
            syncQuotesImpl: async () => ({
              payload: makeQuotesPayload(10, "2026-12-28", { providerId: "fixture" }),
            }),
          }),
        MarketDataProviderError
      );

      // Neither file was overwritten (atomic validation ran before writing index!)
      const diskIndex = JSON.parse(fs.readFileSync(indexPath, "utf8"));
      const diskQuotes = JSON.parse(fs.readFileSync(quotesPath, "utf8"));
      assert.equal(diskIndex.asOfDate, "2026-12-24");
      assert.equal(diskQuotes.quoteCount, 480);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("falls back cleanly to NSE public UDiFF ZIP + Index Close CSV in personal mode when NSE MCP returns 403/503", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "lattice-daily-archive-"));
    try {
      const indexPath = path.join(tmpDir, "market-index.json");
      const quotesPath = path.join(tmpDir, "quotes-latest.json");
      const rosterPath = path.join(tmpDir, "mini-roster.json");
      const sqlitePath = path.join(tmpDir, "test.sqlite");

      // Seed existing market-index.json with 5 verified sparkline points to verify carry-forward
      fs.writeFileSync(indexPath, `${JSON.stringify(makeIndexSnapshot(), null, 2)}\n`, "utf8");
      fs.writeFileSync(
        rosterPath,
        JSON.stringify({
          effectiveDate: "2026-12-24",
          issuers: [
            { isin: "INE117A01022", nseSymbol: "ABB", series: "EQ", displayName: "ABB India" },
            { isin: "INE041025011", nseSymbol: "EMBASSY", series: "RR", displayName: "Embassy REIT" },
          ],
        }),
        "utf8"
      );

      const udiffCsv = [
        "TradDt,BizDt,Sgmt,Src,FinInstrmTp,FinInstrmId,ISIN,TckrSymb,SctySrs,OpnPric,HghPric,LwPric,ClsPric,PrvsClsgPric,TtlTradgVol",
        "2026-12-28,2026-12-28,CM,NSE,STK,13,INE117A01022,ABB,EQ,7580,7620,7550,7610,7573,101200",
        "2026-12-28,2026-12-28,CM,NSE,STK,99,INE041025011,EMBASSY,RR,380,385,378,382,379,45000",
      ].join("\n");
      const zipBuf = buildSingleFileZip("BhavCopy_NSE_CM_0_0_0_20261228_F_0000.csv", udiffCsv);
      const extracted = extractSingleCsvFromZip(zipBuf);
      assert.equal(extracted.fileName, "BhavCopy_NSE_CM_0_0_0_20261228_F_0000.csv");
      assert.ok(extracted.csvText.includes("INE117A01022"));

      const indexCsv = [
        "Index Name,Index Date,Open Index Value,High Index Value,Low Index Value,Closing Index Value,Points Change,Change(%),Volume,Turnover (Rs. Cr.),P/E,P/B,Div Yield",
        "Nifty 50,28-12-2026,25310.00,25440.50,25290.10,25410.25,129.85,.51,210000000,20100.50,20.7,3.12,1.34",
      ].join("\n");
      const parsedIdx = parseNseIndexCloseCsv(indexCsv, "Nifty 50");
      assert.equal(parsedIdx.value, 25410.25);
      assert.equal(parsedIdx.changePct, 0.51);
      assert.equal(parsedIdx.asOfDate, "2026-12-28");

      const archiveFetchImpl = async (url) => {
        if (url.endsWith("ind_close_all_28122026.csv")) {
          return new Response(indexCsv, { status: 200, headers: { "content-type": "text/csv" } });
        }
        if (url.endsWith("BhavCopy_NSE_CM_0_0_0_20261228_F_0000.csv.zip")) {
          return new Response(zipBuf, { status: 200, headers: { "content-type": "application/zip" } });
        }
        return new Response("Not Found", { status: 404 });
      };

      const res = await syncDailyEod({
        indexOutputPath: indexPath,
        quotesOutputPath: quotesPath,
        datasetPath: rosterPath,
        sqlitePath,
        deploymentMode: "personal",
        minQuoteCount: 2,
        nowProvider: () => new Date("2026-12-28T13:30:00Z"), // Mon 19:00 IST
        syncIndexImpl: async () => {
          throw new MarketDataProviderError("NSE MCP returned HTTP 403", {
            code: "NSE_MCP_FORBIDDEN",
            httpStatus: 403,
          });
        },
        syncQuotesImpl: async () => {
          throw new MarketDataProviderError("NSE MCP returned HTTP 503", {
            code: "NSE_MCP_HTTP_RETRY_EXHAUSTED",
            httpStatus: 503,
          });
        },
        archiveFetchImpl,
      });

      assert.equal(res.changed, true);
      assert.equal(res.indexUsedArchiveFallback, true);
      assert.equal(res.stocksUsedArchiveFallback, true);
      assert.equal(res.indexSnapshot.asOfDate, "2026-12-28");
      assert.equal(res.indexSnapshot.source, "NSE Public Index Archive CSV");
      assert.equal(res.indexSnapshot.sparkline?.length, 6);
      assert.equal(res.indexSnapshot.sparkline?.[5].date, "2026-12-28");
      assert.equal(res.quotesPayload.quoteCount, 2);
      assert.equal(res.quotesPayload.providerId, PROVIDER_IDS.BHAVCOPY_CSV);
      assert.equal(res.quotesPayload.quotesBySymbol.EMBASSY.closeInr, 382);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("hard-blocks syncDailyEod under commercial mode with zero fallback", async () => {
    await assert.rejects(
      () =>
        syncDailyEod({
          env: { LATTICE_DEPLOYMENT_MODE: "commercial" },
        }),
      CommercialLicenseRequiredError
    );

    await assert.rejects(
      () =>
        syncDailyEod({
          env: { LATTICE_ENV: "commercial" },
        }),
      CommercialLicenseRequiredError
    );
  });
});
