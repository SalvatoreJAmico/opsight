import React, { useEffect, useState, useCallback, useRef } from "react";
import { getHealth, getSessionState, resetSession, startSqlServer } from "./api/client";
import { resolveBaseUrl } from "./config/env";
import StartupScreen from "./components/StartupScreen";
import GlobalStatusBar from "./components/GlobalStatusBar";
import DatasetTab from "./tabs/DatasetTab";
import MetricsTab from "./tabs/MetricsTab";
import ChartsTab from "./tabs/ChartsTab";
import CleaningAuditTab from "./tabs/CleaningAuditTab";
import AnomalyDetectionTab from "./tabs/AnomalyDetectionTab";
import PredictionTab from "./tabs/PredictionTab";

const API_STARTUP_RETRY_MS = 3000;
const API_STARTUP_WINDOW_MS = 120000;
const API_SLOW_RETRY_MS = 30000;

const RESET_SESSION_STATE = {
  pipeline_status: "not_run",
  anomaly_status: "idle",
  prediction_status: "idle",
};

function buildResetSessionState(datasetId) {
  return {
    active_dataset: datasetId || null,
    ...RESET_SESSION_STATE,
  };
}

const tabs = [
  { id: "dataset", label: "Dataset" },
  { id: "metrics", label: "Metrics" },
  { id: "charts", label: "Charts" },
  { id: "cleaning-audit", label: "Cleaning Audit" },
  { id: "anomaly-detection", label: "Anomaly Detection" },
  { id: "prediction", label: "Prediction" },
];

export default function App() {
  const isDev = import.meta.env.DEV;
  const [activeTab, setActiveTab] = useState("dataset");
  const [uiResetVersion, setUiResetVersion] = useState(0);
  const [resettingSession, setResettingSession] = useState(false);
  const [healthStatus, setHealthStatus] = useState("Starting Opsight...");
  const [apiReady, setApiReady] = useState(false);
  const [startup, setStartup] = useState({ phase: "api", attempt: 0, delayed: false, diagnostic: "", sql: "pending" });
  const [initialSqlReadiness, setInitialSqlReadiness] = useState("idle");
  const [healthError, setHealthError] = useState("");
  const [apiVersion, setApiVersion] = useState("");
  const [pipelineResult, setPipelineResult] = useState(null);
  const [sessionState, setSessionState] = useState(null);
  const [pendingDatasetId, setPendingDatasetId] = useState(null);

  const selectionVersion = useRef(0);
  const pendingDataset = useRef(null);
  const runInFlight = useRef(false);

  const activeDatasetIdentity = pendingDatasetId ?? sessionState?.active_dataset ?? null;
  const pipelineCompleted = pendingDatasetId == null && sessionState?.pipeline_status === "completed";

  const applySessionState = useCallback((result, version) => {
    if (!result.ok || version !== selectionVersion.current || runInFlight.current || pendingDataset.current !== null) return;
    setSessionState(result.data);
  }, []);

  const refreshSessionState = useCallback(async () => {
    const version = selectionVersion.current;
    const result = await getSessionState();
    applySessionState(result, version);
  }, [applySessionState]);

  const handleDatasetChange = useCallback((datasetId) => {
    selectionVersion.current += 1;
    runInFlight.current = false;
    pendingDataset.current = datasetId ?? "";
    setPendingDatasetId(datasetId || null);
    setPipelineResult(null);
    setSessionState(buildResetSessionState(datasetId));
  }, []);

  const handlePipelineStart = useCallback((datasetId) => {
    selectionVersion.current += 1;
    runInFlight.current = true;
    setPipelineResult(null);
    setSessionState({ ...buildResetSessionState(datasetId), pipeline_status: "running" });
    return selectionVersion.current;
  }, []);

  const handlePipelineComplete = (result, version) => {
    if (version != null && version !== selectionVersion.current) return;
    pendingDataset.current = null;
    setPendingDatasetId(null);
    setPipelineResult({ datasetId: activeDatasetIdentity, data: result });
    setSessionState((previous) => ({ ...previous, pipeline_status: "completed", pipeline_run_id: result?.pipeline_run_id ?? previous?.pipeline_run_id }));
  };

  const handlePipelineAction = (version) => {
    if (version != null && version !== selectionVersion.current) return;
    if (runInFlight.current) {
      selectionVersion.current += 1;
      runInFlight.current = false;
      pendingDataset.current = null;
      setPendingDatasetId(null);
    }
    refreshSessionState();
  };

  useEffect(() => {
    let cancelled = false;
    let retryTimer;
    const startedAt = Date.now();

    let attempt = 0;
    let sqlTask;
    const target = isDev ? "local" : "cloud";
    function warmSql(configured) {
      if (!configured) {
        setStartup(previous => ({ ...previous, sql: "unconfigured" }));
        return Promise.resolve("idle");
      }
      if (!sqlTask) {
        setStartup(previous => ({ ...previous, sql: "starting" }));
        sqlTask = (async () => {
          try {
            const result = await startSqlServer({ target, baseUrl: resolveBaseUrl(target), timeoutMs: 120000 });
            return result.ok && (result.data?.ready === true || result.data?.status === "ready") ? "ready" : "failed";
          } catch {
            return "failed";
          }
        })().then(status => {
          if (!cancelled) setStartup(previous => ({ ...previous, sql: status }));
          return status;
        });
      }
      return sqlTask;
    }

    async function checkApi() {
      attempt += 1;
      setStartup(previous => ({ ...previous, phase: "api", attempt, diagnostic: "" }));
      let phase = "api";
      let result;
      try {
        result = await getHealth();
        if (cancelled) return;
        if (result.ok && result.data?.status === "ok") {
          phase = "session";
          setStartup(previous => ({ ...previous, phase }));
          const version = result.data.version || "";
          const sql = warmSql(result.data.sql_configured === true);
          result = await getSessionState();
          if (cancelled) return;
          const state = result.data;
          if (result.ok && state && ["not_run", "running", "completed", "failed"].includes(state.pipeline_status)) {
            setStartup(previous => ({ ...previous, phase: "sql" }));
            const sqlStatus = await sql;
            if (cancelled) return;
            setInitialSqlReadiness(sqlStatus);
            setSessionState(state);
            setApiVersion(version);
            setApiReady(true);
            setHealthStatus("API connected");
            setHealthError("");
            return;
          }
        }
      } catch {
        if (cancelled) return;
        result = { ok: false, status: 0 };
      }
      const delayed = Date.now() - startedAt >= API_STARTUP_WINDOW_MS;
      // Public diagnostics describe the failed stage, without exposing raw errors,
      // credentials, cloud URLs, or other infrastructure information.
      const diagnostic = result?.ok
        ? "Unexpected service response"
        : result?.status > 0
          ? `Service returned HTTP ${result.status}`
          : result?.error === "Request timed out"
            ? "Service did not respond in time"
            : "Service connection unavailable";
      setStartup(previous => ({ ...previous, phase, attempt, delayed, diagnostic }));
      retryTimer = setTimeout(checkApi, delayed ? API_SLOW_RETRY_MS : API_STARTUP_RETRY_MS);
    }

    checkApi();
    return () => { cancelled = true; clearTimeout(retryTimer); };
  }, [isDev]);

  useEffect(() => {
    if (!apiReady) return;
    let cancelled = false;
    const poll = async () => {
      const version = selectionVersion.current;
      const result = await getSessionState();
      if (!cancelled) applySessionState(result, version);
    };
    const intervalId = setInterval(poll, 8000);
    return () => { cancelled = true; clearInterval(intervalId); };
  }, [apiReady, applySessionState]);

  const handleSessionReset = useCallback(async () => {
    setResettingSession(true);
    setHealthError("");

    const response = await resetSession();
    if (!response.ok) {
      setHealthError(response.error || "Session reset failed.");
      setResettingSession(false);
      return;
    }

    selectionVersion.current += 1;
    pendingDataset.current = null;
    runInFlight.current = false;
    setPendingDatasetId(null);
    setPipelineResult(null);
    setSessionState(response.data?.session || buildResetSessionState(null));
    setActiveTab("dataset");
    setUiResetVersion((prev) => prev + 1);
    await refreshSessionState();
    setResettingSession(false);
  }, [refreshSessionState]);

  const panelKey = `${activeTab}-${uiResetVersion}`;
  const analysisKey = `${panelKey}-${activeDatasetIdentity}-${sessionState?.pipeline_status}-${sessionState?.pipeline_run_id || ""}`;
  const modelKey = `${analysisKey}-${sessionState?.selected_variables?.target || ""}`;
  const currentMetrics = pipelineCompleted
    ? sessionState?.pipeline_summary || (pipelineResult?.datasetId === activeDatasetIdentity ? pipelineResult.data : null)
    : null;

  const renderPanel = () => {
    switch (activeTab) {
      case "dataset":
        return (
          <DatasetTab
            key={panelKey}
            apiReady={isDev || apiReady}
            initialSqlReadiness={pipelineCompleted && activeDatasetIdentity === "sales_sql" ? "ready" : initialSqlReadiness}
            activeDatasetId={activeDatasetIdentity}
            pipelineRunning={sessionState?.pipeline_status === "running"}
            onPipelineComplete={handlePipelineComplete}
            onPipelineStart={handlePipelineStart}
            onAction={handlePipelineAction}
            onDatasetChange={handleDatasetChange}
          />
        );
      case "metrics":
        return <MetricsTab key={panelKey} pipelineResult={currentMetrics} />;
      case "charts":
        return <ChartsTab key={analysisKey} activeDatasetId={pipelineCompleted ? activeDatasetIdentity : null} />;
      case "cleaning-audit":
        return <CleaningAuditTab key={analysisKey} activeDatasetId={pipelineCompleted ? activeDatasetIdentity : null} />;
      case "anomaly-detection":
        return <AnomalyDetectionTab key={modelKey} onAction={refreshSessionState} pipelineCompleted={pipelineCompleted} />;
      case "prediction":
        return <PredictionTab key={modelKey} onAction={refreshSessionState} pipelineCompleted={pipelineCompleted} />;
      default:
        return null;
    }
  };

  if (!apiReady) return <StartupScreen startup={startup} />;

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "2rem" }}>
      <header style={{ marginBottom: "1.5rem" }}>
        <h1>Opsight</h1>
        <p>A working demo for operational analytics, visualization, and anomaly detection.</p>
        <p>
          Tested with selected CSV, SQL, JSON, Parquet, and XLSX datasets.
          {" "}Long-term goal: support every dataset.
        </p>

        {isDev ? (
          <>
            <div
              style={{
                marginTop: "1rem",
                padding: "0.75rem 1rem",
                 border: "1px solid #444",
                borderRadius: "10px",
                 background: "#1a1a1a",
                fontSize: "0.9rem",
                             textAlign: "center",
                             color: "#e0e0e0",
              }}
            >
              <strong>{healthStatus}</strong>
              {apiVersion ? <span> — version {apiVersion}</span> : null}
              {healthError ? (
                 <p style={{ marginTop: "0.5rem", color: "#ff6b6b" }}>{healthError}</p>
              ) : null}
            </div>
             <div style={{ marginTop: "0.75rem", textAlign: "center" }}>
              <button
                type="button"
                onClick={handleSessionReset}
                disabled={resettingSession}
                style={{
                  padding: "0.65rem 1rem",
                  borderRadius: "8px",
                   border: "1px solid #555",
                  cursor: resettingSession ? "not-allowed" : "pointer",
                  fontWeight: 600,
                   background: "#333",
                   color: "#e0e0e0",
                  fontSize: "0.9rem",
                }}
              >
                {resettingSession ? "Resetting..." : "Reset Session"}
              </button>
            </div>
          </>
        ) : (
          <div
            style={{
              marginTop: "1rem",
              padding: "0.75rem 1rem",
              borderRadius: "10px",
              fontSize: "0.9rem",
               color: "#999",
            }}
          >
            {healthError ? (
               <p style={{ color: "#ff6b6b", marginBottom: 0 }}>{healthError}</p>
            ) : (
              <p style={{ marginBottom: 0, opacity: 0.7 }}>{healthStatus}</p>
            )}
          </div>
        )}
      </header>

      {initialSqlReadiness === "failed" && (
        <p role="status" style={{ marginBottom: "1rem", color: "var(--text)" }}>
          SQL database did not become ready during startup. File datasets remain available.
        </p>
      )}
      <GlobalStatusBar sessionState={sessionState} />

      <nav
        style={{
          display: "flex",
          gap: "0.75rem",
          marginBottom: "1.5rem",
          flexWrap: "wrap",
        }}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: "0.75rem 1rem",
              borderRadius: "8px",
              border: "1px solid #ccc",
              cursor: "pointer",
              fontWeight: activeTab === tab.id ? "700" : "400",
            }}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <main
        style={{
          border: "1px solid #ddd",
          borderRadius: "12px",
          padding: "1.5rem",
          minHeight: "280px",
        }}
      >
        {renderPanel()}
      </main>
    </div>
  );
}
