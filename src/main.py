from monitor.process_monitor import get_process_data
from utils.logger import log_process_data
from detector.anomaly_detector import detect_anomalies
from recovery.recovery_engine import take_action
import time
import os

def clear_console():
    os.system('cls' if os.name == 'nt' else 'clear')

print("📊 Self-Healing OS Monitor Started...\n")

while True:
    clear_console()

    print("📊 Monitoring Running Processes...\n")

    processes = get_process_data()
    
    processes = sorted(processes, key=lambda x: x['memory'], reverse=True) #SORT by memory (IMPORTANT)

    # Log data
    log_process_data(processes[:20])  # only log top 20

    # Detect anomalies
    anomalies = detect_anomalies(processes)

    # Display processes
    for p in processes[:10]:
        print(f"PID: {p['pid']} | Name: {p['name']} | Memory: {p['memory']:.2f} MB")

    # 🔍 ALWAYS show python processes (for debugging)
    print("\n🐍 Python Processes:\n")

    for p in processes:
        if "python" in (p["name"] or "").lower():
            print(f"[PYTHON] PID: {p['pid']} | Memory: {p['memory']:.2f} MB")

    if anomalies:
        print("\n🚨 Leak Detected:\n")
        for a in anomalies:
            print(f"PID: {a[0]} | {a[1]} → {a[2]}")

        # 🔥 THIS WAS MISSING
        take_action(anomalies)

    time.sleep(3)  # Monitor every 3 seconds