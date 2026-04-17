import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, XCircle } from "lucide-react";

interface AnomalyPanelProps {
  anomalies: Array<{ pid: number; name: string; issue: string; severity: string }>;
}

const AnomalyPanel = ({ anomalies }: AnomalyPanelProps) => {
  const formattedAnomalies = anomalies.map((a) => ({
    pid: a.pid,
    name: a.name,
    issue: a.issue,
    severity: a.severity || "warning",
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
        Anomaly Detection
      </h2>

      {formattedAnomalies.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
          <div className="h-10 w-10 rounded-full bg-green-500/10 flex items-center justify-center mb-2">
            <div className="h-3 w-3 rounded-full bg-green-500" />
          </div>
          <span className="text-sm font-mono">No anomalies detected</span>
        </div>
      ) : (
        <AnimatePresence mode="popLayout">
          <div className="space-y-2">
            {formattedAnomalies.map((anomaly, i) => (
              <motion.div
                key={`${anomaly.pid}-${i}`}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`rounded-lg border p-3 ${
                  anomaly.severity === "critical"
                    ? "border-red-500/30 bg-red-500/5"
                    : "border-yellow-500/30 bg-yellow-500/5"
                }`}
              >
                <div className="flex items-start gap-3">
                  {anomaly.severity === "critical" ? (
                    <XCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-mono font-medium text-foreground">
                        {anomaly.name}
                      </span>
                      <span className="text-xs font-mono text-muted-foreground">
                        PID {anomaly.pid}
                      </span>
                    </div>
                    <span
                      className={`text-xs font-medium ${
                        anomaly.severity === "critical"
                          ? "text-red-500"
                          : "text-yellow-500"
                      }`}
                    >
                      {anomaly.issue}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      )}
    </motion.div>
  );
};

export default AnomalyPanel;