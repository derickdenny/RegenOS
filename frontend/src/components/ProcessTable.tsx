import { motion, AnimatePresence } from "framer-motion";

interface ProcessTableProps {
  processes: any[]; // 🔥 backend data
}

const ProcessTable = ({ processes }: ProcessTableProps) => {

  const getMemoryColor = (mem: number) => {
    if (mem > 500) return "text-red-500";
    if (mem > 200) return "text-yellow-500";
    return "text-green-500";
  };

  const getBarWidth = (mem: number) => {
    const max = Math.max(...processes.map(p => p.memory || 0), 1);
    return `${(mem / max) * 100}%`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
        Process Monitor
      </h2>

      <div className="overflow-hidden">
        <div className="grid grid-cols-[60px_1fr_120px] gap-2 text-xs font-mono text-muted-foreground mb-2 px-2">
          <span>PID</span>
          <span>Process</span>
          <span className="text-right">Memory (MB)</span>
        </div>

        <AnimatePresence mode="popLayout">
          {processes.map((proc: any, i: number) => (
            <motion.div
              key={`${proc.pid}-${i}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.02 }}
              className={`group grid grid-cols-[60px_1fr_120px] gap-2 items-center px-2 py-1.5 rounded-md transition-colors text-sm ${
                i === 0 ? "border border-emerald-500/20 bg-emerald-500/5" : "hover:bg-accent/50"
              }`}
            >
              <span className="font-mono text-xs text-muted-foreground">
                {proc.pid}
              </span>

              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono text-foreground truncate">
                  {proc.name}
                </span>
                {i === 0 && (
                  <span className="rounded-full bg-emerald-500/10 text-emerald-400 px-2 py-0.5 text-[10px] font-mono uppercase tracking-[.18em]">
                    Top
                  </span>
                )}

                <div className="flex-1 h-1 rounded-full bg-secondary overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full ${
                      proc.memory > 500
                        ? "bg-red-500"
                        : proc.memory > 200
                        ? "bg-yellow-500"
                        : "bg-green-500"
                    }`}
                    initial={{ width: 0 }}
                    animate={{ width: getBarWidth(proc.memory) }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                  />
                </div>
              </div>

              <span
                className={`text-right font-mono text-xs font-medium ${getMemoryColor(proc.memory)}`}
              >
                {proc.memory?.toFixed(2)} MB
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default ProcessTable;