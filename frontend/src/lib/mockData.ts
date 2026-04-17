export interface Process {
  pid: number;
  name: string;
  memory: number;
}

export interface Anomaly {
  pid: number;
  name: string;
  issue: string;
  severity: "warning" | "critical";
  timestamp: Date;
}

export interface LogEntry {
  id: string;
  message: string;
  type: "info" | "warning" | "error" | "success";
  timestamp: Date;
}

export interface MemorySnapshot {
  time: string;
  usage: number;
}

const processNames = [
  "chrome.exe", "python.exe", "node.exe", "vscode.exe", "docker.exe",
  "postgres.exe", "nginx.exe", "redis-server", "java.exe", "rust-analyzer",
  "webpack.exe", "eslint.exe", "typescript.exe", "ssh-agent", "systemd",
  "kubelet", "containerd", "grafana", "prometheus", "electron.exe",
];

const issues = [
  "Possible Memory Leak",
  "Excessive Memory Allocation",
  "Unbounded Buffer Growth",
  "Memory Fragmentation Detected",
];

let memoryHistory: MemorySnapshot[] = [];
let logHistory: LogEntry[] = [];
let logCounter = 0;

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateProcesses(): Process[] {
  return processNames.slice(0, 15).map((name, i) => ({
    pid: 1000 + i * 137,
    name,
    memory: randomInt(20, name === "chrome.exe" ? 2400 : name === "python.exe" ? 1800 : 800),
  })).sort((a, b) => b.memory - a.memory);
}

export function generateAnomalies(processes: Process[]): Anomaly[] {
  const highMem = processes.filter(p => p.memory > 500);
  const leaked = highMem.slice(0, randomInt(1, 3));
  return leaked.map(p => ({
    pid: p.pid,
    name: p.name,
    issue: issues[randomInt(0, issues.length - 1)],
    severity: p.memory > 1200 ? "critical" : "warning",
    timestamp: new Date(),
  }));
}

export function updateMemoryHistory(processes: Process[]): MemorySnapshot[] {
  const totalUsage = processes.reduce((sum, p) => sum + p.memory, 0);
  const now = new Date();
  const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
  
  memoryHistory = [...memoryHistory, { time: timeStr, usage: Math.round(totalUsage) }];
  if (memoryHistory.length > 20) memoryHistory = memoryHistory.slice(-20);
  return [...memoryHistory];
}

export function generateLogEntries(anomalies: Anomaly[]): LogEntry[] {
  const newEntries: LogEntry[] = [];
  
  if (anomalies.length > 0) {
    const a = anomalies[randomInt(0, anomalies.length - 1)];
    newEntries.push({
      id: `log-${logCounter++}`,
      message: `Leak detected in ${a.name} (PID: ${a.pid})`,
      type: "warning",
      timestamp: new Date(),
    });

    if (Math.random() > 0.5) {
      newEntries.push({
        id: `log-${logCounter++}`,
        message: `Process ${a.name} terminated (PID: ${a.pid})`,
        type: "error",
        timestamp: new Date(),
      });
      newEntries.push({
        id: `log-${logCounter++}`,
        message: `Process ${a.name} restarted successfully`,
        type: "success",
        timestamp: new Date(),
      });
    }
  } else {
    newEntries.push({
      id: `log-${logCounter++}`,
      message: "System health check passed",
      type: "info",
      timestamp: new Date(),
    });
  }

  logHistory = [...newEntries, ...logHistory].slice(0, 50);
  return [...logHistory];
}
