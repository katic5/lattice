import { Compass, RefreshCw } from "lucide-react";
import { AppShell } from "./components/AppShell";
import { CitationReaderDialog } from "./components/CitationReaderDialog";
import { MethodologyDialog } from "./components/MethodologyDialog";
import { LatticeProvider, useLattice } from "./data/store";
import { CollectionsView } from "./views/CollectionsView";
import { CompanyProfileView } from "./views/CompanyProfileView";
import { HomeAtlasView } from "./views/HomeAtlasView";
import { SearchView } from "./views/SearchView";
import { SuperthemeView } from "./views/SuperthemeView";
import { ThemeDetailView } from "./views/ThemeDetailView";
import { ThemeDirectoryView } from "./views/ThemeDirectoryView";
import { TrailsView } from "./views/TrailsView";
import { ValueChainView } from "./views/ValueChainView";

function LatticeRouter() {
  const {
    atlas,
    loading,
    error,
    route,
    activeCitation,
    closeCitation,
    isMethodologyOpen,
    closeMethodology,
    openMethodology,
  } = useLattice();

  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }} aria-busy="true">
        <div
          className="skeleton-shimmer"
          style={{ height: 220, borderRadius: "var(--radius-lg)" }}
        />
        <div
          className="skeleton-shimmer"
          style={{ height: 180, borderRadius: "var(--radius-md)" }}
        />
      </div>
    );
  }

  if (error || !atlas) {
    return (
      <>
        <section className="editorial-loading-card" aria-live="polite">
          <Compass size={28} strokeWidth={1.6} color="var(--accent-primary)" aria-hidden="true" />
          <h1 className="editorial-h2">Preparing the NIFTY 500 Atlas</h1>
          <p className="editorial-prose" style={{ maxWidth: "46ch" }}>
            {error ?? "Waiting for local snapshot /data/atlas-snapshot.json."}
          </p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 10,
              marginTop: 6,
            }}
          >
            <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
              <RefreshCw size={15} aria-hidden="true" />
              <span>Reload Snapshot</span>
            </button>
            <button type="button" className="btn-secondary" onClick={openMethodology}>
              About &amp; sources
            </button>
          </div>
        </section>
        <MethodologyDialog isOpen={isMethodologyOpen} onClose={closeMethodology} />
      </>
    );
  }

  const renderView = () => {
    switch (route.view) {
      case "home":
        return <HomeAtlasView />;
      case "supertheme":
        return (
          <SuperthemeView
            superthemeId={route.superthemeId}
            initialBranchId={route.branchId}
          />
        );
      case "characteristics":
        return (
          <CollectionsView
            mode="characteristics"
            initialGroupId={route.groupId}
          />
        );
      case "scenarios":
        return (
          <CollectionsView
            mode="scenarios"
            initialScenarioId={route.scenarioId}
          />
        );
      case "directory":
        return (
          <ThemeDirectoryView
            familyId={route.familyId}
            kindFilter={route.kindFilter ?? "ALL"}
          />
        );
      case "theme":
        return (
          <ThemeDetailView
            themeId={route.themeId}
            initialExpandedSymbol={route.expandSymbol}
            fromThemeId={route.fromThemeId}
            focusPartId={route.focusPartId}
            focusStageId={route.focusStageId}
            initialScenarioDirection={route.scenarioDirection}
          />
        );
      case "value-chain":
        return <ValueChainView themeId={route.themeId} />;
      case "search":
        return (
          <SearchView
            initialQuery={route.query}
            initialLenses={route.lenses}
          />
        );
      case "trails":
        return <TrailsView />;
      case "company":
        return (
          <CompanyProfileView
            symbol={route.symbol}
            fromOrigin={route.fromOrigin}
            fromLabel={route.fromLabel}
            fromSearchQuery={route.fromSearchQuery}
            fromThemeId={route.fromThemeId}
            fromPartId={route.fromPartId}
            fromStageId={route.fromStageId}
            fromScenarioDir={route.fromScenarioDir}
            fromExpandedSymbol={route.fromExpandedSymbol}
            fromScrollY={route.fromScrollY}
          />
        );
    }
  };

  return (
    <>
      {renderView()}
      <CitationReaderDialog payload={activeCitation} onClose={closeCitation} />
      <MethodologyDialog isOpen={isMethodologyOpen} onClose={closeMethodology} />
    </>
  );
}

export function App() {
  return (
    <LatticeProvider>
      <AppShell>
        <LatticeRouter />
      </AppShell>
    </LatticeProvider>
  );
}
