"""
Quick-start setup script.
Run once: python setup.py
  - Creates a Python virtual environment
  - Installs all requirements
  - Copies .env.example to .env (if .env does not exist)
"""
import subprocess
import sys
import shutil
from pathlib import Path

ROOT = Path(__file__).parent
VENV = ROOT / ".venv"
ENV = ROOT / ".env"
ENV_EXAMPLE = ROOT / ".env.example"


def run(cmd, **kwargs):
    print("\n>  " + " ".join(cmd))
    subprocess.run(cmd, check=True, **kwargs)


def main():
    # 1. Virtual environment
    if not VENV.exists():
        print("Creating virtual environment...")
        run([sys.executable, "-m", "venv", str(VENV)])
    else:
        print("Virtual environment already exists.")

    # 2. Pip install
    if sys.platform == "win32":
        pip = str(VENV / "Scripts" / "pip")
    else:
        pip = str(VENV / "bin" / "pip")

    run([pip, "install", "-q", "-r", str(ROOT / "requirements.txt")])

    # 3. .env file
    if not ENV.exists():
        shutil.copy(ENV_EXAMPLE, ENV)
        print("\n[OK] Created .env -- please edit it with your database URL and credentials.")
    else:
        print("\n.env already exists -- skipping copy.")

    print("\n" + "=" * 60)
    print("Setup complete!  Next steps:")
    print("  1. Edit backend/.env with your DB + Kaggle credentials")
    print("  2. Activate venv and start the server:")
    if sys.platform == "win32":
        print("       .venv\\Scripts\\activate")
    else:
        print("       source .venv/bin/activate")
    print("       uvicorn app.main:app --reload --port 8000")
    print("  3. Open http://localhost:8000/docs")
    print("=" * 60)


if __name__ == "__main__":
    main()
