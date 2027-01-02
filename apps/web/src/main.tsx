import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/editorial.css";
import { App } from "./App";

const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("Root container #root not found in index.html");
}

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// Register Stage-1 local PWA service worker in production builds (subpath-safe)
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    const base = import.meta.env.BASE_URL || "./";
    const swUrl = base.endsWith("/") ? `${base}sw.js` : `${base}/sw.js`;
    navigator.serviceWorker
      .register(swUrl, { updateViaCache: "none" })
      .then((reg) => {
        reg.update().catch(() => undefined);
      })
      .catch(() => {
        // Non-fatal in local preview or restricted contexts
      });
  });
}
