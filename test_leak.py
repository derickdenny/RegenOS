import time

data = []

print("Starting SAFE memory leak...")

for i in range(200):  # 🔥 limited loop
    data.append(" " * 1_000_000)  # ~1MB

    print(f"Allocated: {i+1} MB")

    time.sleep(0.5)  # 🔥 slow growth (VERY IMPORTANT)