import os
import signal
import psutil
import subprocess
from recovery.policy import POLICIES

# Track how many times a process is flagged
detection_count = {}

THRESHOLD_COUNT = 3  # detections required before action


def is_test_leak_process(pid):
    """
    Check if this python process is actually our test_leak script
    """
    try:
        proc = psutil.Process(pid)
        cmdline = " ".join(proc.cmdline()).lower()

        if "test_leak" in cmdline:
            return True
    except:
        pass

    return False


def restart_process(pid):
    try:
        proc = psutil.Process(pid)

        # Full executable path
        exe = proc.exe()

        # Full command line
        cmdline = proc.cmdline()

        if len(cmdline) > 1:
            script = cmdline[1]

            # Fix path
            if not os.path.isabs(script):
                script = os.path.abspath(script)

            new_cmd = [exe, script]

        else:
            new_cmd = [exe]

        print(f"🔄 Restarting: {' '.join(new_cmd)}")

        subprocess.Popen(new_cmd)

    except Exception as e:
        print(f"❌ Restart failed: {e}")

    except Exception as e:
        print(f"❌ Restart failed: {e}")


def take_action(anomalies):
    global detection_count

    for a in anomalies:
        pid, name, issue = a

        name_lower = name.lower() if name else ""

        # 🛑 Only consider python processes
        if "python" not in name_lower:
            continue

        # 🛑 Only allow test_leak script
        if not is_test_leak_process(pid):
            continue

        # Only act on memory leak detection
        if issue != "Possible Memory Leak":
            continue

        # Identify process type
        process_type = "default"
        if is_test_leak_process(pid):
            process_type = "test_leak"

        policy = POLICIES.get(process_type, POLICIES["default"])

        threshold = policy["threshold"]
        action = policy["action"]

        # 🔁 Increment detection count
        detection_count[pid] = detection_count.get(pid, 0) + 1

        print(f"⚠️ {name} (PID {pid}) | Count: {detection_count[pid]}")

        # 🚨 Act only after threshold
        if detection_count[pid] >= threshold:

            print(f"🚨 Policy Triggered → {action.upper()}")

            if action == "restart":
                try:
                    proc = psutil.Process(pid)

                    exe = proc.exe()
                    cmdline = proc.cmdline()

                    restart_cmd = None

                    if len(cmdline) > 1:
                        script = cmdline[1]

                        if os.path.isabs(script):
                            restart_cmd = [exe, script]
                        else:
                            try:
                                cwd = proc.cwd()
                                script = os.path.join(cwd, script)
                            except:
                                pass

                            restart_cmd = [exe, script]
                    else:
                        restart_cmd = [exe]

                except Exception as e:
                    print(f"❌ Failed to capture process info: {e}")
                    restart_cmd = None

                # 🔴 Kill process
                try:
                    os.kill(pid, signal.SIGTERM)
                    print(f"✅ Process {name} (PID {pid}) terminated")
                except Exception as e:
                    print(f"❌ Kill failed: {e}")
                    continue

                # 🔄 Restart process
                if restart_cmd:
                    try:
                        print(f"🔄 Restarting: {' '.join(restart_cmd)}")
                        subprocess.Popen(restart_cmd)
                    except Exception as e:
                        print(f"❌ Restart failed: {e}")
                else:
                    print("⚠️ Restart skipped (no command info)")

                # 🔁 Reset counter
                detection_count[pid] = 0