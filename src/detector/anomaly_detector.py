# src/detector/anomaly_detector.py

# Store previous memory usage
previous_usage = {}

IGNORE_PROCESSES = [
    "chrome", "code", "spotify", "notion",
    "explorer", "system", "registry",
    "msmpeng", "whatsapp", "icloud",
    "mysqld"   
]

MEMORY_THRESHOLD = 300  # MB (you can adjust later)

def detect_anomalies(processes):
    anomalies = []

    global previous_usage

    for p in processes:
        pid = p["pid"]
        memory = p["memory"]

        name_lower = p["name"].lower() if p["name"] else ""

        if any(proc in name_lower for proc in IGNORE_PROCESSES):
            continue

        # 🔴 1. Threshold detection
        if memory > MEMORY_THRESHOLD:
            anomalies.append((pid, p["name"], "High Memory Usage"))

        # 🟠 2. Trend detection (simple version)
        if pid in previous_usage:
            prev_memory = previous_usage[pid]

            # Detect consistent growth
            if memory > prev_memory:
                growth = memory - prev_memory

                if growth > 5:  # small growth threshold
                    anomalies.append((pid, p["name"], "Possible Memory Leak"))

        # Update memory
        previous_usage[pid] = memory

    return anomalies