from datetime import datetime

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()
leak_active = False
leak_memory = 50
leak_pid = 9999
leak_detected_count = 0
leak_manual_killed = False
leak_auto_killed = False
leak_restart_delay = 0
leak_message = "Idle"

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "Self-Healing OS API Running"}

@app.post("/start_leak")
def start_leak():
    global leak_active, leak_memory, leak_detected_count, leak_manual_killed, leak_auto_killed, leak_restart_delay, leak_message
    leak_active = True
    leak_memory = 50
    leak_detected_count = 0
    leak_manual_killed = False
    leak_auto_killed = False
    leak_restart_delay = 0
    leak_message = "Leak started"
    return {"status": "Leak started"}

@app.post("/stop_leak")
def stop_leak():
    global leak_active, leak_memory, leak_detected_count, leak_restart_delay, leak_message
    leak_active = False
    leak_memory = 50
    leak_detected_count = 0
    leak_restart_delay = 0
    leak_message = "Leak stopped"
    return {"status": "Leak stopped"}

@app.post("/kill_leak")
def kill_leak():
    global leak_active, leak_manual_killed, leak_auto_killed, leak_detected_count, leak_restart_delay, leak_message
    leak_active = False
    leak_manual_killed = True
    leak_auto_killed = False
    leak_detected_count = 0
    leak_restart_delay = 0
    leak_message = "Leak process manually terminated"
    return {"status": "Leak manually killed"}

@app.get("/processes")
def get_processes():
    global leak_active, leak_memory, leak_manual_killed, leak_auto_killed, leak_restart_delay, leak_detected_count, leak_message

    from psutil import process_iter

    if leak_auto_killed and leak_restart_delay > 0:
        leak_restart_delay -= 1
        if leak_restart_delay <= 0 and not leak_manual_killed:
            leak_active = True
            leak_auto_killed = False
            leak_detected_count = 0
            leak_memory = 80
            leak_message = "Leak process restarted automatically"

    processes = []

    for proc in process_iter(['pid', 'name', 'memory_info']):
        try:
            processes.append({
                "pid": proc.info['pid'],
                "name": proc.info['name'],
                "memory": proc.info['memory_info'].rss / (1024 * 1024)
            })
        except Exception:
            pass

    if leak_active and not leak_manual_killed:
        leak_memory += 80
        processes.append({
            "pid": leak_pid,
            "name": "python_leak_sim",
            "memory": leak_memory,
        })

    processes = sorted(processes, key=lambda item: item['memory'], reverse=True)
    return processes[:15]

@app.get("/anomalies")
def get_anomalies():
    global leak_active, leak_memory, leak_detected_count, leak_manual_killed, leak_auto_killed, leak_restart_delay, leak_message

    anomalies = []

    if leak_active and not leak_manual_killed and leak_memory > 150:
        leak_detected_count += 1
        if leak_detected_count >= 3 and not leak_auto_killed:
            leak_active = False
            leak_auto_killed = True
            leak_restart_delay = 2
            leak_message = "Leak process killed after 3 detections"
            anomalies.append({
                "pid": leak_pid,
                "name": "python_leak_sim",
                "issue": "Leak reached 3 detections and was killed. Restarting soon.",
                "severity": "critical",
                "timestamp": datetime.utcnow().isoformat() + "Z",
            })
        else:
            anomalies.append({
                "pid": leak_pid,
                "name": "python_leak_sim",
                "issue": "Possible Memory Leak",
                "severity": "critical",
                "timestamp": datetime.utcnow().isoformat() + "Z",
            })
    elif leak_auto_killed and leak_restart_delay > 0:
        anomalies.append({
            "pid": leak_pid,
            "name": "python_leak_sim",
            "issue": f"Leak process killed. Restarting in {leak_restart_delay * 3}s.",
            "severity": "warning",
            "timestamp": datetime.utcnow().isoformat() + "Z",
        })

    return anomalies

@app.get("/leak_status")
def leak_status():
    return {
        "active": leak_active,
        "memory": leak_memory,
        "pid": leak_pid if leak_active or leak_auto_killed else None,
        "detectionCount": leak_detected_count,
        "manualKilled": leak_manual_killed,
        "autoKilled": leak_auto_killed,
        "restarting": leak_restart_delay > 0,
        "restartDelay": leak_restart_delay,
        "message": leak_message,
    }
