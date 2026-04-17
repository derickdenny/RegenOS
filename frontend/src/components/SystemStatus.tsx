import { motion } from "framer-motion";
import { Cpu, AlertCircle, HeartPulse } from "lucide-react";

interface SystemStatusProps {
  totalProcesses: number;
  alertCount: number;
  health: "Healthy" | "Warning" | "Critical";
}

const SystemStatus = ({ totalProcesses, alertCount, health }: SystemStatusProps) => {
  const healthConfig = {
    Healthy: { color: "text-success", bg: "bg-success/10", border: "border-success/20" },
    Warning: { color: "text-warning", bg: "bg-warning/10", border: "border-warning/20" },
    Critical: { color: "text-destructive", bg: "bg-destructive/10", border: "border-destructive/20" },
  };

  const cfg = healthConfig[health];

  const cards = [
    {
      label: "Total Processes",
      value: totalProcesses,
      icon: Cpu,
      color: "text-primary",
      bg: "bg-primary/10",
      border: "border-primary/20",
    },
    {
      label: "Active Alerts",
      value: alertCount,
      icon: AlertCircle,
      color: alertCount > 0 ? "text-destructive" : "text-muted-foreground",
      bg: alertCount > 0 ? "bg-destructive/10" : "bg-muted",
      border: alertCount > 0 ? "border-destructive/20" : "border-border",
    },
    {
      label: "System Health",
      value: health,
      icon: HeartPulse,
      color: cfg.color,
      bg: cfg.bg,
      border: cfg.border,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      className="grid grid-cols-3 gap-3"
    >
      {cards.map((card, i) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15 + i * 0.05 }}
          className={`rounded-xl border ${card.border} ${card.bg} p-4`}
        >
          <div className="flex items-center gap-2 mb-2">
            <card.icon className={`h-4 w-4 ${card.color}`} />
            <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
              {card.label}
            </span>
          </div>
          <span className={`text-2xl font-bold font-mono ${card.color}`}>
            {card.value}
          </span>
        </motion.div>
      ))}
    </motion.div>
  );
};

export default SystemStatus;
