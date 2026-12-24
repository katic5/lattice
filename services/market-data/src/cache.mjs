/**
 * Zero-dependency local EOD market-data cache (built-in Node SQLite + JSON snapshot export).
 *
 * Keeps personal Stage 1 operation at $0/mo:
 * - Sync once per trading day after 18:30 IST into local SQLite (`eod_quotes`).
 * - Export compact static `quotes-latest.json` (~35 KB gz for NIFTY 500) for the PWA.
 * - Avoids redundant upstream calls to NSE MCP within the same trading date.
 */

import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { createSecondaryEodQuote, isIsin } from "./port.mjs";

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS eod_quotes (
    isin                    TEXT NOT NULL,
    trade_date              TEXT NOT NULL,
    symbol                  TEXT NOT NULL,
    close_inr               REAL NOT NULL,
    prev_close_inr          REAL,
    open_inr                REAL,
    high_inr                REAL,
    low_inr                 REAL,
    volume                  INTEGER,
    day_change_pct          REAL,
    prices_adjusted         INTEGER NOT NULL DEFAULT 0,
    ca_action_type          TEXT,
    ca_adjustment_factor    REAL,
    ca_purpose              TEXT,
    source_provider_id      TEXT NOT NULL,
    commercial_permitted    INTEGER NOT NULL DEFAULT 0,
    fetched_at_iso          TEXT NOT NULL,
    PRIMARY KEY (isin, trade_date)
);

CREATE INDEX IF NOT EXISTS idx_eod_quotes_symbol_date
    ON eod_quotes (symbol, trade_date DESC);

CREATE TABLE IF NOT EXISTS eod_sync_runs (
    run_id                  TEXT PRIMARY KEY,
    started_at_iso          TEXT NOT NULL,
    finished_at_iso         TEXT,
    provider_id             TEXT NOT NULL,
    deployment_mode         TEXT NOT NULL,
    trade_date              TEXT,
    quotes_synced           INTEGER NOT NULL DEFAULT 0,
    missing_count           INTEGER NOT NULL DEFAULT 0,
    status                  TEXT NOT NULL,
    notes                   TEXT
);
`;

function rowToQuote(row) {
  if (!row) return null;
  const isSyntheticIsin = typeof row.isin === "string" && row.isin.startsWith("SYMBOL:");
  return createSecondaryEodQuote({
    isin: isSyntheticIsin ? null : row.isin,
    symbol: row.symbol,
    closeInr: row.close_inr,
    prevCloseInr: row.prev_close_inr,
    openInr: row.open_inr,
    highInr: row.high_inr,
    lowInr: row.low_inr,
    volume: row.volume,
    dayChangePct: row.day_change_pct,
    tradeDate: row.trade_date,
    sourceName: row.source_provider_id,
    commercialPermitted: Boolean(row.commercial_permitted),
    pricesAdjusted: Boolean(row.prices_adjusted),
    corporateActionNotice: row.ca_action_type
      ? {
          exDate: row.trade_date,
          actionType: row.ca_action_type,
          purpose: row.ca_purpose || "",
          adjustmentFactor: row.ca_adjustment_factor ?? 1,
        }
      : null,
    fetchedAtIso: row.fetched_at_iso,
  });
}

function keyIsinForStorage(quote) {
  return quote.isin ? quote.isin.toUpperCase() : `SYMBOL:${quote.symbol.toUpperCase()}`;
}

/**
 * Local SQLite 3.54 EOD quote cache powered by Node's built-in `node:sqlite`.
 */
export class SqliteEodCache {
  /**
   * @param {{ dbPath?: string }} [options]
   */
  constructor(options = {}) {
    this.dbPath = options.dbPath || ":memory:";
    if (this.dbPath !== ":memory:") {
      fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    }
    this.db = new DatabaseSync(this.dbPath);
    this.db.exec(SCHEMA_SQL);
  }

  /**
   * Persists a batch of SecondaryEodQuote records idempotently (upsert on isin + trade_date).
   *
   * @param {readonly import("./port.d.ts").SecondaryEodQuote[]} quotes
   */
  upsertQuotes(quotes) {
    if (!quotes || quotes.length === 0) return 0;

    const stmt = this.db.prepare(`
      INSERT INTO eod_quotes (
        isin, trade_date, symbol, close_inr, prev_close_inr,
        open_inr, high_inr, low_inr, volume, day_change_pct,
        prices_adjusted, ca_action_type, ca_adjustment_factor, ca_purpose,
        source_provider_id, commercial_permitted, fetched_at_iso
      ) VALUES (
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?
      )
      ON CONFLICT(isin, trade_date) DO UPDATE SET
        symbol = excluded.symbol,
        close_inr = excluded.close_inr,
        prev_close_inr = excluded.prev_close_inr,
        open_inr = excluded.open_inr,
        high_inr = excluded.high_inr,
        low_inr = excluded.low_inr,
        volume = excluded.volume,
        day_change_pct = excluded.day_change_pct,
        prices_adjusted = excluded.prices_adjusted,
        ca_action_type = excluded.ca_action_type,
        ca_adjustment_factor = excluded.ca_adjustment_factor,
        ca_purpose = excluded.ca_purpose,
        source_provider_id = excluded.source_provider_id,
        commercial_permitted = excluded.commercial_permitted,
        fetched_at_iso = excluded.fetched_at_iso
    `);

    this.db.exec("BEGIN");
    let count = 0;
    try {
      for (const quote of quotes) {
        const ca = quote.corporateActionNotice;
        stmt.run(
          keyIsinForStorage(quote),
          quote.tradeDate,
          quote.symbol,
          quote.closeInr,
          quote.prevCloseInr,
          quote.openInr,
          quote.highInr,
          quote.lowInr,
          quote.volume,
          quote.dayChangePct,
          quote.pricesAdjusted ? 1 : 0,
          ca ? ca.actionType : null,
          ca ? ca.adjustmentFactor : null,
          ca ? ca.purpose : null,
          quote.sourceName,
          quote.commercialPermitted ? 1 : 0,
          quote.fetchedAtIso
        );
        count += 1;
      }
      this.db.exec("COMMIT");
    } catch (err) {
      this.db.exec("ROLLBACK");
      throw err;
    }

    return count;
  }

  /**
   * Retrieves cached quotes for the given ISINs or symbols on an exact trade date.
   *
   * @param {readonly string[]} identifiers
   * @param {string} tradeDate
   * @returns {Map<string, import("./port.d.ts").SecondaryEodQuote>}
   */
  getQuotesForDate(identifiers, tradeDate) {
    const found = new Map();
    if (!identifiers || identifiers.length === 0 || !tradeDate) {
      return found;
    }

    const byIsinStmt = this.db.prepare(
      "SELECT * FROM eod_quotes WHERE isin = ? AND trade_date = ?"
    );
    const bySymbolStmt = this.db.prepare(
      "SELECT * FROM eod_quotes WHERE symbol = ? AND trade_date = ? ORDER BY fetched_at_iso DESC LIMIT 1"
    );

    for (const rawId of identifiers) {
      const normalized = String(rawId).trim().toUpperCase();
      if (!normalized) continue;
      const row = isIsin(normalized)
        ? byIsinStmt.get(normalized, tradeDate)
        : bySymbolStmt.get(normalized, tradeDate);
      if (row) {
        found.set(normalized, rowToQuote(row));
      }
    }

    return found;
  }

  /**
   * Returns the latest cached trade date stored in the database, optionally filtered by source.
   *
   * @param {string} [sourceName]
   * @returns {string | null}
   */
  getLatestTradeDate(sourceName) {
    const row = sourceName
      ? this.db
          .prepare("SELECT MAX(trade_date) AS latest FROM eod_quotes WHERE source_provider_id = ?")
          .get(sourceName)
      : this.db.prepare("SELECT MAX(trade_date) AS latest FROM eod_quotes").get();
    return row?.latest ?? null;
  }

  /**
   * Retrieves the most recent quote available per symbol/ISIN.
   *
   * @param {readonly string[]} [identifiers]
   */
  getLatestQuotes(identifiers) {
    if (!identifiers || identifiers.length === 0) {
      const rows = this.db
        .prepare(
          `
          SELECT q.*
          FROM eod_quotes q
          INNER JOIN (
            SELECT isin, MAX(trade_date) AS max_date
            FROM eod_quotes
            GROUP BY isin
          ) latest
            ON q.isin = latest.isin AND q.trade_date = latest.max_date
          ORDER BY q.symbol ASC
        `
        )
        .all();
      return rows.map(rowToQuote);
    }

    const byIsinStmt = this.db.prepare(
      "SELECT * FROM eod_quotes WHERE isin = ? ORDER BY trade_date DESC LIMIT 1"
    );
    const bySymbolStmt = this.db.prepare(
      "SELECT * FROM eod_quotes WHERE symbol = ? ORDER BY trade_date DESC LIMIT 1"
    );

    const out = [];
    for (const rawId of identifiers) {
      const normalized = String(rawId).trim().toUpperCase();
      const row = isIsin(normalized)
        ? byIsinStmt.get(normalized)
        : bySymbolStmt.get(normalized);
      if (row) {
        out.push(rowToQuote(row));
      }
    }
    return out;
  }

  /**
   * Records a daily EOD sync run for local observability.
   *
   * @param {{
   *   runId?: string,
   *   startedAtIso?: string,
   *   finishedAtIso?: string,
   *   providerId: string,
   *   deploymentMode: string,
   *   tradeDate?: string | null,
   *   quotesSynced: number,
   *   missingCount: number,
   *   status: "OK" | "PARTIAL" | "FAILED",
   *   notes?: string | null
   * }} run
   */
  recordSyncRun(run) {
    const runId = run.runId || randomUUID();
    const startedAtIso = run.startedAtIso || new Date().toISOString();
    const finishedAtIso = run.finishedAtIso || new Date().toISOString();
    this.db
      .prepare(
        `
        INSERT INTO eod_sync_runs (
          run_id, started_at_iso, finished_at_iso, provider_id, deployment_mode,
          trade_date, quotes_synced, missing_count, status, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `
      )
      .run(
        runId,
        startedAtIso,
        finishedAtIso,
        run.providerId,
        run.deploymentMode,
        run.tradeDate ?? null,
        run.quotesSynced,
        run.missingCount,
        run.status,
        run.notes ?? null
      );
    return runId;
  }

  /**
   * Lists recent sync runs (newest first).
   *
   * @param {number} [limit]
   */
  listSyncRuns(limit = 10) {
    return this.db
      .prepare("SELECT * FROM eod_sync_runs ORDER BY started_at_iso DESC LIMIT ?")
      .all(limit);
  }

  /**
   * Exports a compact static JSON snapshot suitable for Stage 1 PWA consumption (~35 KB gz for NIFTY 500).
   *
   * @param {{ outputPath?: string, attributionText?: string }} [options]
   */
  exportLatestSnapshot(options = {}) {
    const latestQuotes = this.getLatestQuotes();
    const latestTradeDate = this.getLatestTradeDate();
    const quotesByIsin = {};
    const quotesBySymbol = {};

    for (const quote of latestQuotes) {
      if (quote.isin) {
        quotesByIsin[quote.isin] = quote;
      }
      quotesBySymbol[quote.symbol] = quote;
    }

    const payload = {
      schemaVersion: "1.0.0",
      generatedAtIso: new Date().toISOString(),
      tradeDate: latestTradeDate,
      quoteCount: latestQuotes.length,
      attributionText:
        options.attributionText ||
        "Secondary EOD market context for personal educational research only.",
      quotesByIsin,
      quotesBySymbol,
    };

    if (options.outputPath) {
      fs.mkdirSync(path.dirname(options.outputPath), { recursive: true });
      fs.writeFileSync(options.outputPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
    }

    return payload;
  }

  close() {
    this.db.close();
  }
}

/**
 * Lightweight JSON-file EOD cache alternative when SQLite storage is not desired.
 */
export class JsonEodCache {
  /**
   * @param {{ filePath: string }} options
   */
  constructor(options) {
    if (!options?.filePath) {
      throw new Error("JsonEodCache requires a filePath option.");
    }
    this.filePath = options.filePath;
    this.store = this.#load();
  }

  #load() {
    if (!fs.existsSync(this.filePath)) {
      return { quotesByDate: {} };
    }
    try {
      const parsed = JSON.parse(fs.readFileSync(this.filePath, "utf8"));
      return parsed && typeof parsed === "object" && parsed.quotesByDate
        ? parsed
        : { quotesByDate: {} };
    } catch {
      return { quotesByDate: {} };
    }
  }

  #save() {
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    fs.writeFileSync(this.filePath, `${JSON.stringify(this.store, null, 2)}\n`, "utf8");
  }

  /**
   * @param {readonly import("./port.d.ts").SecondaryEodQuote[]} quotes
   */
  upsertQuotes(quotes) {
    if (!quotes || quotes.length === 0) return 0;
    for (const quote of quotes) {
      const bucket = this.store.quotesByDate[quote.tradeDate] || {};
      bucket[quote.symbol] = quote;
      if (quote.isin) {
        bucket[quote.isin] = quote;
      }
      this.store.quotesByDate[quote.tradeDate] = bucket;
    }
    this.#save();
    return quotes.length;
  }

  /**
   * @param {readonly string[]} identifiers
   * @param {string} tradeDate
   */
  getQuotesForDate(identifiers, tradeDate) {
    const found = new Map();
    const bucket = this.store.quotesByDate[tradeDate];
    if (!bucket) return found;
    for (const rawId of identifiers) {
      const key = String(rawId).trim().toUpperCase();
      if (bucket[key]) {
        found.set(key, createSecondaryEodQuote(bucket[key]));
      }
    }
    return found;
  }

  getLatestTradeDate() {
    const dates = Object.keys(this.store.quotesByDate).sort();
    return dates.length > 0 ? dates[dates.length - 1] : null;
  }

  close() {
    // No open file descriptors to release.
  }
}
