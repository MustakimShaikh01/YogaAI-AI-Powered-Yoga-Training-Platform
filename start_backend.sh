#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════
# YogaAI — Backend Setup & Start Script
# ═══════════════════════════════════════════════════════════
set -e

BACKEND_DIR="$(cd "$(dirname "$0")/backend" && pwd)"
cd "$BACKEND_DIR"

echo "🧘 YogaAI Backend Setup"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Create virtual environment if needed
if [ ! -d "venv" ]; then
  echo "📦 Creating virtual environment..."
  python3 -m venv venv
fi

# Activate
source venv/bin/activate

# Install deps
echo "📦 Installing dependencies..."
pip install --upgrade pip -q
pip install -r requirements.txt -q

# Copy .env if missing
if [ ! -f ".env" ]; then
  echo "⚙️  Creating .env from example..."
  cp .env.example .env
fi

# Create model directory
mkdir -p app/ai/models

echo ""
echo "✅ Setup complete!"
echo ""
echo "🤖 (Optional) Train ML model first:"
echo "   source venv/bin/activate"
echo "   python3 ../training/train.py"
echo ""
echo "🚀 Starting FastAPI server on http://localhost:8000"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
