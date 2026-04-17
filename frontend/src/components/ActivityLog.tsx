import { motion, AnimatePresence } from "framer-motion";
import { Info, AlertTriangle, XCircle, CheckCircle2 } from "lucide-react";
import type { LogEntry } from "@/lib/mockData";

interface ActivityLogProps {
  logs: LogEntry[];
}

const iconMap = {
  info: Info,
  warning: AlertTriangle,
  error: XCircle,
  success: CheckCircle2,
};

const colorMap = {
  info: "text-muted-foreground",
  warning: "text-warning",
  error: "text-destructive",
  success: "text-success",
};

const ActivityLog = ({ logs }: ActivityLogProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
        Activity Log
      </h2>

      <div className="max-h-64 overflow-y-auto space-y-1 pr-1">
        {logs.length === 0 ? (
          <div className="flex items-center justify-center py-8 text-muted-foreground text-sm font-mono">
            Waiting for events...
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {logs.map((log, index) => {
              const safeType = log?.type && iconMap[log.type] ? log.type : "info";
              const Icon = iconMap[safeType] || Info;
              const timestamp = log?.timestamp
                ? new Date(log.timestamp).toLocaleTimeString()
                : "";

              return (
                <motion.div
                  key={log?.id ?? `log-${index}`}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="flex items-start gap-2 py-1.5 px-2 rounded-md hover:bg-accent/30 transition-colors"
                >
                  <Icon className={`h-3.5 w-3.5 mt-0.5 shrink-0 ${colorMap[safeType]}`} />
                  <span className="text-xs font-mono text-foreground/80 leading-relaxed">
                    {log?.message || "Event recorded"}
                  </span>
                  <span className="ml-auto text-[10px] font-mono text-muted-foreground whitespace-nowrap">
                    {timestamp}
                  </span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </motion.div>
  );
};

export default ActivityLog;
