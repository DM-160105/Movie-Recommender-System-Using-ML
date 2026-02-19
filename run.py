"""
run.py — Start both the FastAPI backend and Vite React frontend
with a single command:  python run.py
"""

import subprocess
import sys
import os
import signal
import time

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.join(ROOT_DIR, "frontend")

processes = []


def cleanup(signum=None, frame=None):
    """Gracefully terminate all child processes."""
    print("\n🛑 Shutting down...")
    for proc in processes:
        try:
            proc.terminate()
            proc.wait(timeout=5)
        except Exception:
            proc.kill()
    sys.exit(0)


signal.signal(signal.SIGINT, cleanup)
signal.signal(signal.SIGTERM, cleanup)


def main():
    # ── Backend (FastAPI + Uvicorn) ─────────────────────────────────
    print("🚀 Starting backend  →  http://localhost:8000")
    backend = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "api:app", "--host", "0.0.0.0", "--port", "8000", "--reload"],
        cwd=ROOT_DIR,
    )
    processes.append(backend)

    # ── Frontend (Vite dev server) ──────────────────────────────────
    print("🚀 Starting frontend →  http://localhost:5173")
    frontend = subprocess.Popen(
        ["npm", "run", "dev"],
        cwd=FRONTEND_DIR,
    )
    processes.append(frontend)

    print("\n✅ Both servers are running. Press Ctrl+C to stop.\n")

    # Keep the script alive until a child exits or the user interrupts
    try:
        while True:
            for proc in processes:
                if proc.poll() is not None:
                    name = "Backend" if proc == backend else "Frontend"
                    print(f"⚠️  {name} exited with code {proc.returncode}")
                    cleanup()
            time.sleep(1)
    except KeyboardInterrupt:
        cleanup()


if __name__ == "__main__":
    main()
