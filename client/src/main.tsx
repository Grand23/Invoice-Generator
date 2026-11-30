/** Browser entry point: load global styles and mount the invoice app into Vite's root element. */
import React from "react";
import ReactDOM from "react-dom/client";
import * as Sentry from "@sentry/react";
import App from "./App";
import "./index.css";

if (import.meta.env.VITE_SENTRY_DSN) {
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    environment: import.meta.env.MODE,
    tracesSampleRate: 0.1,
  });
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Sentry.ErrorBoundary
      fallback={
        <main className="p-8 text-center">
          Something went wrong. Please refresh the page.
        </main>
      }
    >
      <App />
    </Sentry.ErrorBoundary>
  </React.StrictMode>,
);
