"""Local SQLite 3.54 snapshot exporter with FTS5 search & Recursive CTE traversal.

Designed for Lattice's `$0/mo` personal local-first stack using Python 3.9+
stdlib `sqlite3` only (no Docker, no hosted Postgres).

LEGAL AIR-GAP INVARIANT (NSE MCP Terms of Use, 15/12/2026):
This database stores strictly corporate-filing classifications, citations,
corporate actions, and value-chain links. It contains ZERO market-price or
NSE MCP quote tables (`secondary_eod_quotes` / `eod_quotes`), enforcing the
strict zero-AI-training/scoring boundary.
"""

from __future__ import annotations

import json
from pathlib import Path
import sqlite3
from typing import Any, Dict, List, Optional, Sequence, Union

from .models import CompanyRecord, ThemeMembership, ValueChainLink, VariableThemeRoster

SCHEMA_SQL = """
PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS companies (
    isin TEXT PRIMARY KEY,
    nse_symbol TEXT NOT NULL UNIQUE,
    company_name TEXT NOT NULL,
    legal_name TEXT NOT NULL,
    nse_industry TEXT NOT NULL,
    cap_tier TEXT NOT NULL,
    fiscal_calendar TEXT NOT NULL DEFAULT 'APR_MAR',
    is_bfsi INTEGER NOT NULL DEFAULT 0 CHECK (is_bfsi IN (0, 1))
);

CREATE TABLE IF NOT EXISTS themes (
    theme_id TEXT PRIMARY KEY,
    theme_name TEXT NOT NULL,
    archetype_id TEXT NOT NULL,
    polarity TEXT NOT NULL,
    as_of_date TEXT NOT NULL,
    active_count INTEGER NOT NULL CHECK (active_count >= 0),
    exited_count INTEGER NOT NULL CHECK (exited_count >= 0),
    hypotheses_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS theme_memberships (
    theme_id TEXT NOT NULL REFERENCES themes(theme_id) ON DELETE CASCADE,
    company_isin TEXT NOT NULL REFERENCES companies(isin) ON DELETE CASCADE,
    membership_status TEXT NOT NULL CHECK (
        membership_status IN ('ACTIVE', 'EXITED_DIVESTED', 'PERIPHERAL_MENTION')
    ),
    evidence_certainty TEXT NOT NULL CHECK (
        evidence_certainty IN (
            'AUDITED_STATUTORY',
            'FILING_DISCLOSED',
            'EARLY_DISCLOSURE',
            'EXITED_DIVESTED',
            'INSUFFICIENT_OR_EXCLUDED'
        )
    ),
    financial_materiality TEXT NOT NULL CHECK (
        financial_materiality IN (
            'PRIMARY',
            'MEANINGFUL',
            'MINOR',
            'UNDISCLOSED_BELOW_THRESHOLD',
            'DISCLOSED_NOT_QUANTIFIED',
            'NONE_OR_EXITED'
        )
    ),
    commercial_maturity TEXT NOT NULL CHECK (
        commercial_maturity IN (
            'AT_SCALE',
            'SCALING_ORDER_BOOK',
            'PILOT_MOU_RD',
            'DIVESTED_WINDING_DOWN'
        )
    ),
    role_scope_label TEXT NOT NULL,
    materiality_scope_note TEXT,
    context_summary TEXT NOT NULL,
    active_exit_event_json TEXT,
    pending_corporate_action_json TEXT,
    latest_filing_date TEXT,
    as_of_date TEXT NOT NULL,
    hypotheses_json TEXT NOT NULL,
    PRIMARY KEY (theme_id, company_isin)
);

CREATE TABLE IF NOT EXISTS membership_citations (
    citation_id TEXT PRIMARY KEY,
    theme_id TEXT NOT NULL,
    company_isin TEXT NOT NULL,
    citation_slot INTEGER NOT NULL CHECK (citation_slot IN (1, 2)),
    span_id TEXT NOT NULL,
    doc_id TEXT NOT NULL,
    doc_type TEXT NOT NULL,
    section_type TEXT NOT NULL,
    claim_facet TEXT NOT NULL,
    fiscal_period TEXT NOT NULL,
    fiscal_period_end_date TEXT,
    event_effective_date TEXT,
    publish_date TEXT NOT NULL,
    page_number INTEGER NOT NULL,
    source_url TEXT NOT NULL,
    verbatim_quote TEXT NOT NULL,
    verified_in_source INTEGER NOT NULL CHECK (verified_in_source = 1),
    citation_mode TEXT NOT NULL DEFAULT 'VERIFIED_EXCERPT' CHECK (
        citation_mode IN ('VERIFIED_EXCERPT', 'LATTICE_SUMMARY')
    ),
    verified_verbatim INTEGER NOT NULL DEFAULT 1 CHECK (
        (citation_mode = 'VERIFIED_EXCERPT' AND verified_verbatim = 1)
        OR (citation_mode = 'LATTICE_SUMMARY' AND verified_verbatim = 0)
    ),
    short_source_label TEXT,
    UNIQUE (theme_id, company_isin, citation_slot),
    FOREIGN KEY (theme_id, company_isin)
        REFERENCES theme_memberships(theme_id, company_isin)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS corporate_action_events (
    event_id TEXT PRIMARY KEY,
    theme_id TEXT NOT NULL REFERENCES themes(theme_id) ON DELETE CASCADE,
    company_isin TEXT NOT NULL REFERENCES companies(isin) ON DELETE CASCADE,
    shock_type TEXT NOT NULL,
    exit_effective_date TEXT NOT NULL,
    consideration_inr_cr REAL,
    accounting_note TEXT,
    superseded_doc_ids_json TEXT NOT NULL,
    blocked_publication_lag_doc_ids_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS excluded_audit_log (
    theme_id TEXT NOT NULL REFERENCES themes(theme_id) ON DELETE CASCADE,
    company_isin TEXT NOT NULL REFERENCES companies(isin) ON DELETE CASCADE,
    nse_symbol TEXT NOT NULL,
    primary_reason TEXT NOT NULL,
    detail TEXT NOT NULL,
    span_audits_json TEXT NOT NULL,
    as_of_date TEXT NOT NULL,
    PRIMARY KEY (theme_id, company_isin)
);

CREATE TABLE IF NOT EXISTS value_chain_edges (
    edge_id TEXT PRIMARY KEY,
    source_theme_id TEXT NOT NULL,
    target_theme_id TEXT NOT NULL,
    edge_type TEXT NOT NULL,
    economic_verb TEXT NOT NULL,
    bridge_symbols_json TEXT NOT NULL,
    hypothesis_json TEXT NOT NULL
);

CREATE VIRTUAL TABLE IF NOT EXISTS citations_fts USING fts5(
    theme_id UNINDEXED,
    company_isin UNINDEXED,
    membership_status UNINDEXED,
    nse_symbol,
    company_name,
    theme_name,
    role_scope_label,
    context_summary,
    verbatim_quote,
    tokenize='porter unicode61'
);

CREATE INDEX IF NOT EXISTS idx_memberships_theme_status
    ON theme_memberships (theme_id, membership_status, commercial_maturity);

CREATE INDEX IF NOT EXISTS idx_vc_source
    ON value_chain_edges (source_theme_id, edge_type);
"""


class ClassifierSqliteStore:
    """Local SQLite 3.54 snapshot exporter, FTS5 search, and Recursive CTE helper."""

    def __init__(self, db_path: Union[str, Path] = ":memory:") -> None:
        self.db_path = str(db_path)
        self.conn = sqlite3.connect(self.db_path)
        self.conn.row_factory = sqlite3.Row
        self.conn.executescript(SCHEMA_SQL)
        self.conn.commit()

    def close(self) -> None:
        self.conn.close()

    def __enter__(self) -> "ClassifierSqliteStore":
        return self

    def __exit__(self, exc_type: Any, exc: Any, tb: Any) -> None:
        self.close()

    def list_table_names(self) -> List[str]:
        rows = self.conn.execute(
            "SELECT name FROM sqlite_master WHERE type IN ('table', 'view') ORDER BY name"
        ).fetchall()
        return [str(r["name"]) for r in rows]

    def upsert_companies(self, companies: Sequence[CompanyRecord]) -> None:
        with self.conn:
            for c in companies:
                self.conn.execute(
                    """
                    INSERT INTO companies (
                        isin, nse_symbol, company_name, legal_name,
                        nse_industry, cap_tier, fiscal_calendar, is_bfsi
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(isin) DO UPDATE SET
                        nse_symbol=excluded.nse_symbol,
                        company_name=excluded.company_name,
                        legal_name=excluded.legal_name,
                        nse_industry=excluded.nse_industry,
                        cap_tier=excluded.cap_tier,
                        fiscal_calendar=excluded.fiscal_calendar,
                        is_bfsi=excluded.is_bfsi
                    """,
                    (
                        c.isin,
                        c.nse_symbol,
                        c.company_name,
                        c.legal_name,
                        c.nse_industry,
                        c.cap_tier,
                        c.fiscal_calendar,
                        1 if c.is_bfsi else 0,
                    ),
                )

    def upsert_value_chain_edges(self, edges: Sequence[ValueChainLink]) -> None:
        with self.conn:
            for edge in edges:
                self.conn.execute(
                    """
                    INSERT INTO value_chain_edges (
                        edge_id, source_theme_id, target_theme_id,
                        edge_type, economic_verb, bridge_symbols_json, hypothesis_json
                    ) VALUES (?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(edge_id) DO UPDATE SET
                        source_theme_id=excluded.source_theme_id,
                        target_theme_id=excluded.target_theme_id,
                        edge_type=excluded.edge_type,
                        economic_verb=excluded.economic_verb,
                        bridge_symbols_json=excluded.bridge_symbols_json,
                        hypothesis_json=excluded.hypothesis_json
                    """,
                    (
                        edge.edge_id,
                        edge.source_theme_id,
                        edge.target_theme_id,
                        edge.edge_type.value,
                        edge.economic_verb,
                        json.dumps(list(edge.bridge_symbols)),
                        json.dumps(edge.hypothesis.to_dict()),
                    ),
                )

    def export_roster(
        self,
        roster: VariableThemeRoster,
        companies: Sequence[CompanyRecord],
        value_chain_edges: Optional[Sequence[ValueChainLink]] = None,
    ) -> None:
        """Persist a variable-size roster, citations, audit trail, and FTS5 index."""
        self.upsert_companies(companies)
        if value_chain_edges:
            self.upsert_value_chain_edges(value_chain_edges)

        with self.conn:
            # Refresh theme & clear previous FTS rows for this theme_id
            self.conn.execute(
                "DELETE FROM citations_fts WHERE theme_id = ?",
                (roster.theme_id,),
            )
            self.conn.execute(
                "DELETE FROM corporate_action_events WHERE theme_id = ?",
                (roster.theme_id,),
            )
            self.conn.execute(
                "DELETE FROM excluded_audit_log WHERE theme_id = ?",
                (roster.theme_id,),
            )
            self.conn.execute(
                "DELETE FROM theme_memberships WHERE theme_id = ?",
                (roster.theme_id,),
            )

            self.conn.execute(
                """
                INSERT INTO themes (
                    theme_id, theme_name, archetype_id, polarity,
                    as_of_date, active_count, exited_count, hypotheses_json
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(theme_id) DO UPDATE SET
                    theme_name=excluded.theme_name,
                    archetype_id=excluded.archetype_id,
                    polarity=excluded.polarity,
                    as_of_date=excluded.as_of_date,
                    active_count=excluded.active_count,
                    exited_count=excluded.exited_count,
                    hypotheses_json=excluded.hypotheses_json
                """,
                (
                    roster.theme_id,
                    roster.theme_name,
                    roster.archetype_id,
                    roster.polarity.value,
                    roster.as_of_date.isoformat(),
                    roster.active_count,
                    roster.exited_count,
                    json.dumps([h.to_dict() for h in roster.applied_hypotheses]),
                ),
            )

            all_memberships: List[ThemeMembership] = (
                list(roster.active_members)
                + list(roster.exited_or_divested)
                + list(roster.peripheral_mentions)
            )
            for member in all_memberships:
                self.conn.execute(
                    """
                    INSERT INTO theme_memberships (
                        theme_id, company_isin, membership_status,
                        evidence_certainty, financial_materiality, commercial_maturity,
                        role_scope_label, materiality_scope_note, context_summary,
                        active_exit_event_json, pending_corporate_action_json,
                        latest_filing_date, as_of_date, hypotheses_json
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        member.theme_id,
                        member.company_isin,
                        member.membership_status,
                        member.evidence_certainty.value,
                        member.financial_materiality.value,
                        member.commercial_maturity.value,
                        member.role_scope_label,
                        member.materiality_scope_note,
                        member.context_summary,
                        json.dumps(member.active_exit_event)
                        if member.active_exit_event
                        else None,
                        json.dumps(member.pending_corporate_action)
                        if member.pending_corporate_action
                        else None,
                        member.latest_filing_date.isoformat()
                        if member.latest_filing_date
                        else None,
                        member.as_of_date.isoformat(),
                        json.dumps([h.to_dict() for h in member.applied_hypotheses]),
                    ),
                )

                if member.active_exit_event:
                    ev = member.active_exit_event
                    self.conn.execute(
                        """
                        INSERT INTO corporate_action_events (
                            event_id, theme_id, company_isin, shock_type,
                            exit_effective_date, consideration_inr_cr, accounting_note,
                            superseded_doc_ids_json, blocked_publication_lag_doc_ids_json
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            f"ca_{member.theme_id}_{member.company_isin}_{ev['exit_effective_date']}",
                            member.theme_id,
                            member.company_isin,
                            ev["shock_type"],
                            ev["exit_effective_date"],
                            ev.get("consideration_inr_cr"),
                            ev.get("accounting_note"),
                            json.dumps(list(ev.get("superseded_doc_ids", ()))),
                            json.dumps(
                                list(ev.get("blocked_publication_lag_doc_ids", ()))
                            ),
                        ),
                    )

                for slot, citation in enumerate(member.citations, start=1):
                    self.conn.execute(
                        """
                        INSERT INTO membership_citations (
                            citation_id, theme_id, company_isin, citation_slot,
                            span_id, doc_id, doc_type, section_type, claim_facet,
                            fiscal_period, fiscal_period_end_date, event_effective_date,
                            publish_date, page_number, source_url, verbatim_quote,
                            verified_in_source, citation_mode, verified_verbatim,
                            short_source_label
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            f"{member.theme_id}:{member.company_isin}:{slot}",
                            member.theme_id,
                            member.company_isin,
                            slot,
                            citation.span_id,
                            citation.doc_id,
                            citation.doc_type,
                            citation.section_type.value,
                            citation.claim_facet.value,
                            citation.fiscal_period,
                            citation.fiscal_period_end_date.isoformat()
                            if citation.fiscal_period_end_date
                            else None,
                            citation.event_effective_date.isoformat()
                            if citation.event_effective_date
                            else None,
                            citation.publish_date.isoformat(),
                            citation.page_number,
                            citation.source_url,
                            citation.verbatim_quote,
                            1 if citation.verified_in_source else 0,
                            citation.citation_mode,
                            1 if citation.verified_verbatim else 0,
                            citation.short_source_label,
                        ),
                    )
                    self.conn.execute(
                        """
                        INSERT INTO citations_fts (
                            theme_id, company_isin, membership_status,
                            nse_symbol, company_name, theme_name,
                            role_scope_label, context_summary, verbatim_quote
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            member.theme_id,
                            member.company_isin,
                            member.membership_status,
                            member.nse_symbol,
                            member.company_name,
                            roster.theme_name,
                            member.role_scope_label,
                            member.context_summary,
                            citation.verbatim_quote,
                        ),
                    )

            for audit in roster.excluded_audit_log:
                self.conn.execute(
                    """
                    INSERT INTO excluded_audit_log (
                        theme_id, company_isin, nse_symbol,
                        primary_reason, detail, span_audits_json, as_of_date
                    ) VALUES (?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        roster.theme_id,
                        audit.company_isin,
                        audit.nse_symbol,
                        audit.primary_reason.value,
                        audit.detail,
                        json.dumps([a.to_dict() for a in audit.span_audits]),
                        roster.as_of_date.isoformat(),
                    ),
                )

    def get_variable_roster_counts(self) -> Dict[str, Dict[str, int]]:
        """Return actual active & exited company counts stored per theme."""
        rows = self.conn.execute(
            """
            SELECT theme_id, active_count, exited_count
            FROM themes
            ORDER BY theme_id
            """
        ).fetchall()
        return {
            str(r["theme_id"]): {
                "active_count": int(r["active_count"]),
                "exited_count": int(r["exited_count"]),
            }
            for r in rows
        }

    def get_theme_members(
        self,
        theme_id: str,
        *,
        membership_status: Optional[str] = "ACTIVE",
    ) -> List[Dict[str, Any]]:
        """Retrieve persisted 3-axis memberships for a theme."""
        params: List[Any] = [theme_id]
        status_clause = ""
        if membership_status is not None:
            status_clause = "AND tm.membership_status = ?"
            params.append(membership_status)

        rows = self.conn.execute(
            f"""
            SELECT
                tm.theme_id,
                tm.company_isin,
                c.nse_symbol,
                c.company_name,
                tm.membership_status,
                tm.evidence_certainty,
                tm.financial_materiality,
                tm.commercial_maturity,
                tm.role_scope_label,
                tm.materiality_scope_note,
                tm.context_summary,
                tm.active_exit_event_json,
                COUNT(mc.citation_id) AS citation_count
            FROM theme_memberships tm
            JOIN companies c ON c.isin = tm.company_isin
            LEFT JOIN membership_citations mc
                ON mc.theme_id = tm.theme_id AND mc.company_isin = tm.company_isin
            WHERE tm.theme_id = ? {status_clause}
            GROUP BY tm.theme_id, tm.company_isin
            ORDER BY c.nse_symbol
            """,
            params,
        ).fetchall()
        return [dict(r) for r in rows]

    def search_fts(
        self,
        query: str,
        *,
        active_only: bool = False,
        limit: int = 20,
    ) -> List[Dict[str, Any]]:
        """Run local SQLite FTS5 full-text search over summaries & verified quotes."""
        status_filter = "AND f.membership_status = 'ACTIVE'" if active_only else ""
        rows = self.conn.execute(
            f"""
            SELECT
                f.theme_id,
                f.company_isin,
                f.nse_symbol,
                f.company_name,
                f.theme_name,
                f.membership_status,
                tm.evidence_certainty,
                tm.financial_materiality,
                tm.commercial_maturity,
                f.verbatim_quote,
                bm25(citations_fts) AS fts_rank
            FROM citations_fts f
            JOIN theme_memberships tm
                ON tm.theme_id = f.theme_id AND tm.company_isin = f.company_isin
            WHERE citations_fts MATCH ? {status_filter}
            ORDER BY fts_rank ASC
            LIMIT ?
            """,
            (query, limit),
        ).fetchall()
        return [dict(r) for r in rows]

    def traverse_value_chain(
        self,
        start_theme_id: str,
        max_hops: int = 3,
    ) -> List[Dict[str, Any]]:
        """Execute a cycle-safe SQLite Recursive CTE value-chain discovery query."""
        rows = self.conn.execute(
            """
            WITH RECURSIVE trail(
                theme_id,
                depth,
                edge_type,
                economic_verb,
                bridge_symbols_json,
                path_ids
            ) AS (
                SELECT
                    e.target_theme_id,
                    1 AS depth,
                    e.edge_type,
                    e.economic_verb,
                    e.bridge_symbols_json,
                    '|' || e.source_theme_id || '|' || e.target_theme_id || '|' AS path_ids
                FROM value_chain_edges e
                WHERE e.source_theme_id = ?

                UNION ALL

                SELECT
                    e.target_theme_id,
                    t.depth + 1 AS depth,
                    e.edge_type,
                    e.economic_verb,
                    e.bridge_symbols_json,
                    t.path_ids || e.target_theme_id || '|' AS path_ids
                FROM trail t
                JOIN value_chain_edges e ON e.source_theme_id = t.theme_id
                WHERE t.depth < ?
                  AND instr(t.path_ids, '|' || e.target_theme_id || '|') = 0
            )
            SELECT
                t.theme_id,
                t.depth,
                t.edge_type,
                t.economic_verb,
                t.bridge_symbols_json,
                t.path_ids,
                COALESCE(th.theme_name, t.theme_id) AS theme_name,
                COALESCE(th.active_count, 0) AS active_count
            FROM trail t
            LEFT JOIN themes th ON th.theme_id = t.theme_id
            ORDER BY t.depth ASC, t.theme_id ASC
            """,
            (start_theme_id, max_hops),
        ).fetchall()
        results: List[Dict[str, Any]] = []
        for r in rows:
            item = dict(r)
            item["bridge_symbols"] = json.loads(item.pop("bridge_symbols_json"))
            item["path"] = [p for p in str(item["path_ids"]).split("|") if p]
            results.append(item)
        return results
