import { useState, useEffect } from "react";
import DashboardHeader from "@/components/DashboardHeader";
import ProcessTable from "@/components/ProcessTable";
import AnomalyPanel from "@/components/AnomalyPanel";
import SystemStatus from "@/components/SystemStatus";
import MemoryGraph from "@/components/MemoryGraph";
import ActivityLog from "@/components/ActivityLog";

const API_BASE = "http://127.0.0.1:8000";

const Index = () => {
  const [processes, setProcesses] = useState<any[]>([]);
  const [anomalies, setAnomalies] = useState<any[]>([]);
  const [memoryData, setMemoryData] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [leakStatus, setLeakStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const addMemoryPoint = (value: number) => {
    if (!Number.isFinite(value) || value <= 0) return;

    setMemoryData((prev) => [
      ...prev.slice(-19),
      {
        time: new Date().toLocaleTimeString(),
        value: Math.round(value),
      },
    ]);
  };

  const fetchLeakStatus = async () => {
    try {
      const res = await fetch(`${API_BASE}/leak_status`);
      if (!res.ok) throw new Error("Leak status failed");

      const data = await res.json();
      setLeakStatus(data);

      if (data?.memory && (data.active || data.restarting || data.manualKilled)) {
        addMemoryPoint(Number(data.memory));
      }
    } catch (err) {
      console.error("❌ Leak status failed", err);
    }
  };

  const refreshAll = async () => {
    await Promise.all([fetchProcesses(), fetchAnomalies(), fetchLeakStatus()]);
  };

  const startLeak = async () => {
    await fetch(`${API_BASE}/start_leak`, { method: "POST" });
    await refreshAll();
  };

  const stopLeak = async () => {
    await fetch(`${API_BASE}/stop_leak`, { method: "POST" });
    await refreshAll();
  };

  const killLeak = async () => {
    await fetch(`${API_BASE}/kill_leak`, { method: "POST" });
    await refreshAll();
  };

  // 🔥 Fetch processes (STABLE VERSION)
  const fetchProcesses = async () => {
    try {
      const res = await fetch(`${API_BASE}/processes`);
      if (!res.ok) throw new Error("API failed");

      const data = await res.json();
      if (!Array.isArray(data)) return;

      const sorted = [...data].sort(
        (a: any, b: any) => Number(b.memory || 0) - Number(a.memory || 0)
      );

      setProcesses(sorted);
    } catch (err) {
      console.error("❌ Process API failed", err);
    }
  };

  // 🔥 Fetch anomalies (STABLE VERSION)
  const fetchAnomalies = async () => {
    try {
      const res = await fetch(`${API_BASE}/anomalies`);
      if (!res.ok) throw new Error("API failed");

      const data = await res.json();
      if (!Array.isArray(data)) return;

      setAnomalies(data);

      const newLogs = data.length
        ? data.map((a: any, index: number) => ({
            id: `log-${a.pid ?? index}`,
            message: `${a.name || "Process"} → ${a.issue || "Issue detected"}`,
            type: a.severity === "critical" ? "error" : "warning",
            timestamp: new Date(),
          }))
        : [
            {
              id: "log-system-ok",
              message: "System is stable. No memory issues detected.",
              type: "success",
              timestamp: new Date(),
            },
          ];

      setLogs(newLogs);
    } catch (err) {
      console.error("❌ Anomaly API failed", err);
    }
  };

  // 🔁 Auto refresh
  useEffect(() => {
    refreshAll().finally(() => setLoading(false));

    const interval = setInterval(() => {
      refreshAll();
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // 🔥 Health logic
  const health = anomalies.length > 0 ? "Warning" : "Healthy";
  const safeProcesses = Array.isArray(processes) ? processes : [];
  const isBackendDown = !loading && safeProcesses.length === 0;
  const memoryTextLog = memoryData.map((entry) => `${entry.value} MB`);
  const topProcess = safeProcesses[0];
  const manualKillDisabled = !leakStatus?.active || leakStatus?.manualKilled || leakStatus?.restarting;

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-3">
          <div className="h-3 w-3 rounded-full bg-primary animate-pulse-glow" />
          <span className="font-mono text-sm text-muted-foreground">
            Connecting to backend...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background grid-pattern">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        <DashboardHeader
          isHealthy={health === "Healthy"}
          alertCount={anomalies.length}
        />

        <SystemStatus
          totalProcesses={safeProcesses.length}
          alertCount={anomalies.length}
          health={health}
        />

        {isBackendDown && (
          <div className="text-yellow-400 font-mono text-sm">
            ⚠️ Backend not responding... showing last known state
          </div>
        )}

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex gap-4 flex-wrap">
            <button
              onClick={startLeak}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 transition text-white rounded-lg"
            >
              🔥 Start Leak
            </button>
            <button
              onClick={stopLeak}
              className="px-4 py-2 bg-green-500 hover:bg-green-600 transition text-white rounded-lg"
            >
              🛑 Stop Leak
            </button>
            <button
              onClick={killLeak}
              disabled={manualKillDisabled}
              className={`px-4 py-2 transition text-white rounded-lg ${manualKillDisabled ? "bg-slate-500 cursor-not-allowed" : "bg-orange-500 hover:bg-orange-600"}`}
            >
              💀 Manual Kill
            </button>
          </div>

          {topProcess && (
            <div className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
              <div className="font-medium text-foreground mb-1">Top memory consumer</div>
              <div className="font-mono text-sm">{topProcess.name}</div>
              <div className="font-mono text-xs text-muted-foreground">{topProcess.memory?.toFixed(2)} MB</div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3">
            <ProcessTable processes={safeProcesses} />
          </div>
          <div className="lg:col-span-2 space-y-6">
            <AnomalyPanel anomalies={anomalies} />

            <div className="rounded-xl border border-border bg-card p-5">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                Leak Progress
              </h2>
              <div className="space-y-3 text-sm font-mono text-foreground">
                <div className="flex justify-between items-center">
                  <span>Status</span>
                  <span className="text-xs text-muted-foreground">
                    {leakStatus?.active
                      ? "Active"
                      : leakStatus?.manualKilled
                      ? "Manually killed"
                      : leakStatus?.restarting
                      ? "Restarting"
                      : "Idle"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span>PID</span>
                  <span className="text-xs text-muted-foreground">
                    {leakStatus?.pid ?? "-"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Memory</span>
                  <span className="text-xs text-muted-foreground">
                    {leakStatus?.memory ? `${leakStatus.memory} MB` : "-"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Detection count</span>
                  <span className="text-xs text-muted-foreground">
                    {leakStatus?.detectionCount ?? 0}
                  </span>
                </div>
              </div>

              <div className="mt-4 rounded-2xl bg-slate-950/80 p-3 text-sm font-mono text-muted-foreground">
                <div className="uppercase tracking-[.2em] text-[10px] mb-2">Memory increments</div>
                {memoryTextLog.length > 0 ? (
                  <div className="max-h-52 overflow-y-scroll space-y-1 pr-1 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-950">
                    {memoryTextLog.map((entry, idx) => (
                      <div key={`${entry}-${idx}`} className="flex justify-between text-xs text-foreground">
                        <span>Step {idx + 1}</span>
                        <span>{entry}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div>Waiting for leak memory data...</div>
                )}
              </div>

              <div className="mt-4 text-xs text-muted-foreground">
                {leakStatus?.message || "No current leak activity."}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3">
            <MemoryGraph data={memoryData} />
          </div>
          <div className="lg:col-span-2">
            <ActivityLog logs={logs} />
          </div>
        </div>

      </div>
    </div>
  );
};

export default Index;