#!/bin/bash
# Shikha's Learning Buddy - Start Quiz Server
# This script starts the quiz UI server and opens it in your browser

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

echo "🌟 Starting Shikha's Learning Buddy..."

# Check if server is already running on port 3847
if lsof -Pi :3847 -sTCP:Listen -t >/dev/null 2>&1; then
    echo "Server already running on port 3847"
else
    echo "Starting server..."
    open http://localhost:3847
    node server.js &
    sleep 2
fi

echo ""
echo "🌟 Quiz should open in your browser!"
echo "   If not, go to: http://localhost:3847"
echo ""
echo "Press Ctrl+C to stop the server when done."
echo ""

# Wait for server
wait
