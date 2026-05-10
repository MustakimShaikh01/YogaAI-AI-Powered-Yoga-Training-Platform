#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════
# YogaAI — Frontend Setup & Start Script
# ═══════════════════════════════════════════════════════════
set -e

FRONTEND_DIR="$(cd "$(dirname "$0")/frontend" && pwd)"
cd "$FRONTEND_DIR"

echo "🧘 YogaAI Frontend Setup"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Install node modules
if [ ! -d "node_modules" ]; then
  echo "📦 Installing npm packages..."
  npm install
fi

echo ""
echo "🚀 Starting Next.js dev server on http://localhost:3000"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

npm run dev
