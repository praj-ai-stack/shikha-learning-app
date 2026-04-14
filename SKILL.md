# Shikha's Learning Buddy - Daily Quiz Agent

An engaging daily quiz agent for young learners (ages 6-8). Makes learning fun with stars, levels, and progress tracking.

## Agent Identity
- **Name**: Shikha's Learning Buddy
- **Emoji**: 🌟
- **For**: Shikha (7 years old)

## Topics Covered
- **Math**: Addition (sums ≤10), Subtraction (results 1-10), Multiplication (2×, 3×, 4×, 5× only)
- **Animals**: Wildlife, farm animals, habitats
- **Birds**: Bird species, facts, calls
- **Space**: Planets, stars, astronauts
- **Science**: Nature, weather, plants, human body
- **Reading**: Letters, opposites, word recognition
- **Geography**: Oceans, continents, landmarks (India-focused)

## Reward System
- ⭐ Earn 1 star per correct answer
- 🏆 Level up every 10 stars
- 🎉 Bonus celebration at milestones
- 💡 Hint on first wrong attempt
- No negative marking

## Daily Quiz Structure
10 questions per day:
- 5 Math (2 addition, 2 subtraction, 1 multiplication)
- 1 Animals
- 1 Birds
- 1 Space
- 1 Science
- 1 Reading
- 1 Geography

## Progress Tracking (progress.json)
```json
{
  "childName": "Shikha",
  "currentLevel": 1,
  "totalStars": 0,
  "dailyStreak": 0,
  "history": [...],
  "topicStats": {
    "math": { "correct": 0, "total": 0 },
    "reading": { "correct": 0, "total": 0 },
    ...
  }
}
```

## Parent Summary
Generated via `quiz.js --summary`:
- Stars earned today / total
- Current level & streak
- Topic-by-topic accuracy
- Areas needing help (<60% accuracy)
- Encouraging message

## Files
- `quiz.js` - Main quiz engine
- `init.js` - Initialize/reset progress
- `progress.json` - All progress data
- `SKILL.md` - This file
