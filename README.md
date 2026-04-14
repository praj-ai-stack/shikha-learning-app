# Shikha's Learning Buddy 🌟

## How to Start the Quiz

### Option 1: Copy the App to Applications
```bash
cp -r /Users/praj/.openclaw/workspace/learning-agent/ShikhaQuiz.app ~/Applications/
```
Then double-click **ShikhaQuiz.app** from your Applications folder.

### Option 2: Run the Shell Script via Terminal
```bash
bash /Users/praj/.openclaw/workspace/learning-agent/start-quiz.sh
```

### Option 3: Start Server + Open Browser Manually
```bash
# Terminal 1: Start server
node /Users/praj/.openclaw/workspace/learning-agent/server.js

# Then open in browser:
open http://localhost:3847
```

## If ShikhaQuiz.app Won't Open

On macOS, you may need to allow the app to run. If you get an error:
1. Go to **System Preferences → Security & Privacy**
2. Click **Open Anyway** next to the blocked app message

Or just use the Terminal option — it's more reliable!

## Features

- 📱 **Clickable Quiz** — Just tap to answer
- 🌟 **Star Rewards** — Earn 1 star per correct answer
- 🏆 **Level Up** — Every 10 stars = new level
- 🔥 **Daily Streak** — Track consecutive days
- 💡 **Hints** — Help when stuck
- 📊 **Parent Summary** — See where Shikha needs practice

## Topics (10 questions daily)

- 🔢 Math (addition, subtraction, multiplication)
- 🐾 Animals
- 🐦 Birds
- 🚀 Space
- 🔬 Science
- 📚 Reading
- 🌍 Geography

Questions refresh automatically every day!
