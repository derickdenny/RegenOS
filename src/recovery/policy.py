# src/recovery/policy.py

POLICIES = {
    "test_leak": {
        "action": "restart",   # kill + restart
        "threshold": 3
    },
    "default": {
        "action": "ignore",
        "threshold": 5
    }
}