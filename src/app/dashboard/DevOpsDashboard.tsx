"use client";

import { useState, useEffect } from "react";
import { useCopilotReadable, useCopilotAction } from "@copilotkit/react-core";

/* ──────────────────────────────────────────────────────
 * Types
 * ────────────────────────────────────────────────────── */
interface Incident {
  id: string;
  title: string;
  severity: "critical" | "high" | "medium" | "low";
  status: "open" | "investigating" | "resolved";
  timestamp: string;
  source: string;
}

interface SystemMetric {
  label: string;
  value: string;
  status: "healthy" | "degraded" | "down";
  icon: string;
}

/* ──────────────────────────────────────────────────────
 * Static mock data — gives the AI context to reason about
 * ────────────────────────────────────────────────────── */
const INITIAL_METRICS: SystemMetric[] = [
  { label: "API Gateway", value: "99.97%", status: "healthy", icon: "🟢" },
  { label: "Database", value: "98.2%", status: "degraded", icon: "🟡" },
  { label: "CDN Edge", value: "100%", status: "healthy", icon: "🟢" },
  { label: "Auth Service", value: "99.9%", status: "healthy", icon: "🟢" },
  { label: "Worker Queue", value: "87.4%", status: "degraded", icon: "🟡" },
  { label: "Storage", value: "99.99%", status: "healthy", icon: "🟢" },
];

const INITIAL_INCIDENTS: Incident[] = [
  {
    id: "INC-1042",
    title: "Elevated error rate on /api/payments endpoint",
    severity: "high",
    status: "investigating",
    timestamp: new Date(Date.now() - 25 * 60_000).toISOString(),
    source: "Datadog Alert",
  },
  {
    id: "INC-1041",
    title: "Database connection pool exhaustion (read replicas)",
    severity: "critical",
    status: "open",
    timestamp: new Date(Date.now() - 47 * 60_000).toISOString(),
    source: "PagerDuty",
  },
  {
    id: "INC-1040",
    title: "Worker queue backlog exceeding 10k jobs",
    severity: "medium",
    status: "investigating",
    timestamp: new Date(Date.now() - 2 * 3600_000).toISOString(),
    source: "Custom Monitor",
  },
];

/* ──────────────────────────────────────────────────────
 * Severity badge colours
 * ────────────────────────────────────────────────────── */
const SEVERITY_COLORS: Record<string, string> = {
  critical: "bg-red-500/20 text-red-400 border-red-500/30",
  high: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  medium: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  low: "bg-blue-500/20 text-blue-400 border-blue-500/30",
};

const STATUS_COLORS: Record<string, string> = {
  open: "bg-red-500/10 text-red-400",
  investigating: "bg-amber-500/10 text-amber-400",
  resolved: "bg-green-500/10 text-green-400",
};

/* ──────────────────────────────────────────────────────
 * Dashboard component
 * ────────────────────────────────────────────────────── */
export function DevOpsDashboard() {
  const [incidents, setIncidents] = useState<Incident[]>(INITIAL_INCIDENTS);
  const [metrics, setMetrics] = useState<SystemMetric[]>(INITIAL_METRICS);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [alertBanner, setAlertBanner] = useState<string | null>(null);
  const [flashId, setFlashId] = useState<string | null>(null);

  // Live clock
  useEffect(() => {
    const t = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Clear flash animation after 3s
  useEffect(() => {
    if (!flashId) return;
    const t = setTimeout(() => setFlashId(null), 3000);
    return () => clearTimeout(t);
  }, [flashId]);

  // Clear alert banner after 8s
  useEffect(() => {
    if (!alertBanner) return;
    const t = setTimeout(() => setAlertBanner(null), 8000);
    return () => clearTimeout(t);
  }, [alertBanner]);

  /* ── Simulate a new incident (demo button) ────── */
  const simulateIncident = () => {
    // Degrade a metric
    setMetrics((prev) =>
      prev.map((m) =>
        m.label === "Auth Service"
          ? { ...m, value: "34.1%", status: "down" as const, icon: "🔴" }
          : m.label === "API Gateway"
            ? { ...m, value: "91.3%", status: "degraded" as const, icon: "🟡" }
            : m,
      ),
    );
    // Add a new incident
    const newInc: Incident = {
      id: `INC-${1043 + incidents.length}`,
      title: "Auth service returning 503 — login flow completely broken",
      severity: "critical",
      status: "open",
      timestamp: new Date().toISOString(),
      source: "Simulated Alert",
    };
    setIncidents((prev) => [newInc, ...prev]);
    setFlashId(newInc.id);
    setAlertBanner(
      `🚨 CRITICAL ALERT: ${newInc.title} — Ask the AI to investigate!`,
    );
  };

  /* ── Expose dashboard state to the AI ─────────────── */
  useCopilotReadable({
    description:
      "Current system metrics showing health status for all infrastructure components",
    value: metrics,
  });

  useCopilotReadable({
    description:
      "Active incidents displayed on the DevOps dashboard. Each has an id, title, severity, status, and timestamp.",
    value: incidents,
  });

  /* ── Let the AI add incidents to the dashboard ────── */
  useCopilotAction({
    name: "add_incident_to_dashboard",
    description:
      "Add a new incident to the DevOps dashboard. Use this AFTER creating a GitHub issue, to also display it on the live dashboard.",
    parameters: [
      { name: "title", type: "string", description: "Short incident title", required: true },
      { name: "severity", type: "string", description: "critical | high | medium | low", required: true },
      { name: "source", type: "string", description: "Where the incident came from (e.g. 'GitHub Issue #42')", required: true },
    ],
    handler: async ({ title, severity, source }: any) => {
      const newIncident: Incident = {
        id: `INC-${1043 + incidents.length}`,
        title,
        severity: (severity || "medium") as Incident["severity"],
        status: "open",
        timestamp: new Date().toISOString(),
        source,
      };
      setIncidents((prev) => [newIncident, ...prev]);
      setFlashId(newIncident.id);
      setAlertBanner(`New incident ${newIncident.id} added to dashboard by AI agent`);
      return `Incident ${newIncident.id} added to dashboard`;
    },
  });

  useCopilotAction({
    name: "resolve_incident_on_dashboard",
    description: "Mark an incident as resolved on the dashboard by its ID (e.g. INC-1041).",
    parameters: [
      { name: "incidentId", type: "string", description: "Incident ID like INC-1041", required: true },
    ],
    handler: async ({ incidentId }: any) => {
      setIncidents((prev) =>
        prev.map((i) =>
          i.id === incidentId ? { ...i, status: "resolved" as const } : i,
        ),
      );
      return `Incident ${incidentId} marked as resolved`;
    },
  });

  /* ── Time formatter ─────────────────────────────── */
  const relativeTime = (iso: string) => {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60_000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    return `${hrs}h ${mins % 60}m ago`;
  };

  /* ── Render ─────────────────────────────────────── */
  return (
    <div className="flex h-full flex-col overflow-auto bg-[#0a0a0f] text-gray-100">
      {/* ── Header ──────────────────────────────── */}
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-white/5 bg-[#0a0a0f]/90 px-6 py-4 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/20 text-lg">
            🚨
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">
              DevOps Incident Command Center
            </h1>
            <p className="text-xs text-gray-500">
              Powered by AI &middot; OpenClaw Unhackathon
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs text-gray-500">
          <span className="hidden sm:inline">
            {currentTime.toLocaleDateString("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric",
            })}
          </span>
          <span className="font-mono tabular-nums">
            {currentTime.toLocaleTimeString("en-US", { hour12: false })}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
            </span>
            Live
          </span>
          <button
            onClick={simulateIncident}
            className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/20"
          >
            ⚡ Simulate Incident
          </button>
        </div>
      </header>

      {/* ── Alert Banner ────────────────────── */}
      {alertBanner && (
        <div className="mx-6 mt-4 animate-pulse rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-300">
          {alertBanner}
        </div>
      )}

      <div className="flex-1 space-y-6 p-6">
        {/* ── System Health Grid ─────────────────── */}
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-500">
            System Health
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {metrics.map((m) => (
              <div
                key={m.label}
                className={`rounded-lg border p-3 ${
                  m.status === "healthy"
                    ? "border-green-500/20 bg-green-500/5"
                    : m.status === "degraded"
                      ? "border-yellow-500/20 bg-yellow-500/5"
                      : "border-red-500/20 bg-red-500/5"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">{m.label}</span>
                  <span>{m.icon}</span>
                </div>
                <p className="mt-1 text-lg font-bold tabular-nums">{m.value}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Active Incidents ───────────────────── */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
              Active Incidents
            </h2>
            <span className="rounded-full bg-red-500/20 px-2.5 py-0.5 text-xs font-medium text-red-400">
              {incidents.filter((i) => i.status !== "resolved").length} open
            </span>
          </div>

          <div className="space-y-2">
            {incidents.map((inc) => (
              <div
                key={inc.id}
                className={`flex items-start gap-4 rounded-lg border p-4 transition-all hover:bg-white/[0.04] ${
                  flashId === inc.id
                    ? "border-red-500/50 bg-red-500/10 animate-pulse"
                    : "border-white/5 bg-white/[0.02]"
                }`}
              >
                <div className="pt-0.5">
                  <span
                    className={`inline-block rounded border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${SEVERITY_COLORS[inc.severity]}`}
                  >
                    {inc.severity}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-gray-500">
                      {inc.id}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${STATUS_COLORS[inc.status]}`}
                    >
                      {inc.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium">{inc.title}</p>
                  <div className="mt-1 flex items-center gap-3 text-[11px] text-gray-500">
                    <span>{relativeTime(inc.timestamp)}</span>
                    <span>&middot;</span>
                    <span>{inc.source}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Prompt hints ───────────────────────── */}
        <section className="rounded-lg border border-white/5 bg-white/[0.02] p-5">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-500">
            Quick Commands
          </h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {[
              "Show me the latest commits on owner/repo",
              "Create an incident issue for the DB connection pool exhaustion",
              "List all open issues on owner/repo",
              "Get info about the owner/repo repository",
            ].map((cmd) => (
              <div
                key={cmd}
                className="rounded-md border border-white/5 bg-white/[0.03] px-3 py-2 text-xs text-gray-400"
              >
                &ldquo;{cmd}&rdquo;
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-gray-600">
            Use the chat sidebar to interact with the AI SRE agent. It can read
            your GitHub repos, create incident issues, and update this dashboard
            in real time.
          </p>
        </section>
      </div>
    </div>
  );
}
