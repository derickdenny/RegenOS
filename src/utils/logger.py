import csv
import os
from datetime import datetime

LOG_FILE = "logs/process_log.csv"

def log_process_data(processes):
    os.makedirs("logs", exist_ok=True)

    file_exists = os.path.isfile(LOG_FILE)

    with open(LOG_FILE, mode='a', newline='') as file:
        writer = csv.writer(file)

        # Write header only once
        if not file_exists:
            writer.writerow(["timestamp", "pid", "name", "memory"])

        timestamp = datetime.now()

        for p in processes:
            writer.writerow([timestamp, p['pid'], p['name'], p['memory']])