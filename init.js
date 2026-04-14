#!/usr/bin/env node
/**
 * Initialize or reset progress for Math Wizard
 */

const fs = require('fs');
const path = require('path');

const PROGRESS_FILE = path.join(__dirname, 'progress.json');

const DEFAULT_PROGRESS = {
  childName: "Little Star",
  currentLevel: 1,
  totalStars: 0,
  dailyStreak: 0,
  lastPlayDate: null,
  history: [],
  topicStats: {
    math: { correct: 0, total: 0 },
    animals: { correct: 0, total: 0 },
    birds: { correct: 0, total: 0 },
    space: { correct: 0, total: 0 },
    science: { correct: 0, total: 0 }
  }
};

const args = process.argv.slice(2);

if (args.includes('--reset')) {
  console.log('🔄 Resetting progress...');
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify(DEFAULT_PROGRESS, null, 2));
  console.log('✅ Progress reset to defaults!');
  console.log('\n📝 To customize, edit progress.json with your child\'s name.');
} else if (args.includes('--set-name')) {
  const name = args[args.indexOf('--set-name') + 1];
  if (!name) {
    console.error('❌ Please provide a name: --set-name "Child Name"');
    process.exit(1);
  }
  
  let progress = DEFAULT_PROGRESS;
  if (fs.existsSync(PROGRESS_FILE)) {
    progress = JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf8'));
  }
  
  progress.childName = name;
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify(progress, null, 2));
  console.log(`✅ Name set to "${name}"!`);
} else if (fs.existsSync(PROGRESS_FILE)) {
  const progress = JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf8'));
  console.log('📊 Current Progress:');
  console.log(JSON.stringify(progress, null, 2));
} else {
  console.log('📊 No progress file found. Creating default...');
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify(DEFAULT_PROGRESS, null, 2));
  console.log('✅ Created progress.json with defaults!');
  console.log('\n📝 Usage:');
  console.log('   node init.js --reset            Reset all progress');
  console.log('   node init.js --set-name "Name"   Set child name');
  console.log('   node init.js                    Show current progress');
}
