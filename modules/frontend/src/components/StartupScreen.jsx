import React from "react";
import "./StartupScreen.css";

export default function StartupScreen({ startup }) {
  const { phase, attempt, delayed, diagnostic, sql } = startup;
  const apiConnected = phase !== "api";
  const sessionReady = phase === "sql";
  const progress = 1 + Number(apiConnected) + Number(sessionReady) + Number(sql === "ready" || sql === "unconfigured");
  const sqlLabel = { pending: "pending", starting: "waking up", ready: "ready", failed: "not ready", unconfigured: "not configured" }[sql];
  return (
    <main className="opsight-startup" aria-label="Opsight startup">
      <section className="opsight-startup-card">
        <svg className="opsight-startup-mark" viewBox="0 0 96 96" role="img" aria-label="Opsight analytics mark">
          <rect x="13" y="13" width="70" height="70" rx="21" fill="#122b46" stroke="#55c5bf" strokeWidth="2" />
          <path d="M28 65V51M41 65V43M54 65V55M67 65V35" stroke="#9de9e1" strokeWidth="6" strokeLinecap="round" />
          <path d="M27 46L41 33L54 42L68 26" fill="none" stroke="#54c6bf" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="68" cy="26" r="4" fill="#f2ca72" />
        </svg>
        <div className="opsight-startup-brand">Opsight</div>
        <p className="opsight-startup-subtitle">Operational analytics · Visualization · Machine learning</p>
        <h1>Starting Opsight...</h1>
        <p role="status" aria-live="polite">
          {delayed ? "Startup is taking longer than expected. Retrying automatically." : "Preparing the analytics dashboard."}
        </p>
        <progress aria-label="Completed startup checks" max="4" value={progress} />
        <ol className="opsight-startup-steps">
          <li><span>✓</span> Website loaded</li>
          <li><span>{apiConnected ? "✓" : "…"}</span> API service {apiConnected ? "connected" : "connecting"}</li>
          <li><span>{sessionReady ? "✓" : "…"}</span> {sessionReady ? "Backend session verified" : apiConnected ? "Verifying backend session" : "Backend session pending"}</li>
          <li><span>{sql === "ready" ? "✓" : sql === "failed" ? "!" : "…"}</span> SQL database {sqlLabel}</li>
        </ol>
        <div className="opsight-startup-diagnostic" aria-live="polite">
          <strong>Startup diagnostics</strong>
          <p>{attempt > 0 ? `Attempt ${attempt} · ` : ""}{phase === "session" ? "Session readiness" : phase === "sql" ? "SQL readiness" : "API readiness"}</p>
          {diagnostic && <p>{diagnostic}. No manual refresh is needed.</p>}
        </div>
      </section>
    </main>
  );
}
