#!/bin/bash
# Shikha's Learning Buddy - Desktop Shortcut
# Double-click this file to start the quiz!

cd "/Users/praj/.openclaw/workspace/learning-agent"

# Check if server is already running
if ! lsof -Pi :3847 -sTCP:Listen -t >/dev/null 2>&1; then
    echo "Starting server..."
    node server.js &
    sleep 2
else
    echo "Server already running"
fi

echo "Opening quiz in browser..."
open http://localhost:3847

echo "Done! Quiz should open in your browser."
echo "Press Enter to close this window..."
read
