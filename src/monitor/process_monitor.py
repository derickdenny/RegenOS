import psutil

def get_process_data():
    process_list = []

    for process in psutil.process_iter(['pid', 'name', 'memory_info']):
        try:
            pid = process.info['pid']
            name = process.info['name']
            memory = process.info['memory_info'].rss / (1024 * 1024)

            process_list.append({
                "pid": pid,
                "name": name,
                "memory": memory
            })

        except (psutil.NoSuchProcess, psutil.AccessDenied):
            continue

    return process_list