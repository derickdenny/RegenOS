import { motion } from "framer-motion";
import { Shield, Activity } from "lucide-react";

interface DashboardHeaderProps {
  isHealthy: boolean;
  alertCount: number;
}

const DashboardHeader = ({ isHealthy, alertCount }: DashboardHeaderProps) => {
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
    >
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
          <Shield className="h-7 w-7 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-mono">
            RegenOS Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Real-time Monitoring & Autonomous Recovery System
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className={`h-3 w-3 rounded-full ${
            isHealthy ? "bg-success glow-green" : "bg-destructive glow-red"
          }`}
        />
        <span className={`text-sm font-medium font-mono ${
          isHealthy ? "text-success" : "text-destructive"
        }`}>
          {isHealthy ? "HEALTHY" : "LEAK DETECTED"}
        </span>
        {alertCount > 0 && (
          <span className="ml-2 px-2 py-0.5 text-xs font-mono rounded-full bg-destructive/15 text-destructive border border-destructive/20">
            {alertCount} alert{alertCount > 1 ? "s" : ""}
          </span>
        )}
        <Activity className="h-4 w-4 text-muted-foreground ml-2" />
      </div>
    </motion.header>
  );
};

export default DashboardHeader;
