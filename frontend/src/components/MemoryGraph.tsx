import { motion } from "framer-motion";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Area,
  AreaChart
} from "recharts";

interface MemoryGraphProps {
  data: any[];
}

const MemoryGraph = ({ data }: MemoryGraphProps) => {

  // 🔥 Filter only valid data (CRASH FIX)
  const safeData = data?.filter(
    (d) => d && typeof d.value === "number" && !isNaN(d.value)
  );

  const hasEnoughData = safeData && safeData.length >= 2;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
        Memory Usage Over Time
      </h2>

      {!hasEnoughData ? (
        <div className="flex items-center justify-center h-48 text-muted-foreground text-sm font-mono">
          Collecting data...
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart
            data={safeData}
            margin={{ top: 5, right: 10, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="memGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(199, 89%, 48%)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(199, 89%, 48%)" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 18%)" />

            <XAxis
              dataKey="time"
              tick={{
                fill: "hsl(215, 15%, 50%)",
                fontSize: 10,
                fontFamily: "JetBrains Mono"
              }}
              axisLine={{ stroke: "hsl(220, 13%, 18%)" }}
              tickLine={false}
            />

            <YAxis
              tick={{
                fill: "hsl(215, 15%, 50%)",
                fontSize: 10,
                fontFamily: "JetBrains Mono"
              }}
              axisLine={{ stroke: "hsl(220, 13%, 18%)" }}
              tickLine={false}
              domain={[0, "dataMax + 100"]} // 🔥 prevents overflow crash
              label={{
                value: "MB",
                position: "insideTopLeft",
                offset: 0,
                style: {
                  fill: "hsl(215, 15%, 50%)",
                  fontSize: 10,
                  fontFamily: "JetBrains Mono"
                }
              }}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(220, 18%, 10%)",
                border: "1px solid hsl(220, 13%, 18%)",
                borderRadius: "8px",
                fontSize: 12,
                fontFamily: "JetBrains Mono",
                color: "hsl(210, 20%, 90%)"
              }}
            />

            <Area
              type="monotone"
              dataKey="value"
              stroke="hsl(199, 89%, 48%)"
              strokeWidth={2}
              fill="url(#memGradient)"
              animationDuration={500}
              isAnimationActive={true}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </motion.div>
  );
};

export default MemoryGraph;