#!/usr/bin/env node
/**
 * Shikha's Learning Buddy - Daily Quiz Agent for Kids
 * An engaging daily quiz for young learners (ages 6-8)
 */

const fs = require('fs');
const path = require('path');

const PROGRESS_FILE = path.join(__dirname, 'progress.json');

// ============ CONFIG ============

const AGENT_NAME = "Shikha's Learning Buddy";
const AGENT_EMOJI = "🌟";

// ============ QUESTION BANK ============

const QUESTIONS = {
  math: {
    addition: [
      // Easy (sums under 10)
      { q: "2 + 3 = ?", a: 5 }, { q: "1 + 4 = ?", a: 5 }, { q: "3 + 2 = ?", a: 5 },
      { q: "4 + 1 = ?", a: 5 }, { q: "2 + 5 = ?", a: 7 }, { q: "5 + 2 = ?", a: 7 },
      { q: "1 + 6 = ?", a: 7 }, { q: "6 + 1 = ?", a: 7 }, { q: "3 + 4 = ?", a: 7 },
      { q: "4 + 3 = ?", a: 7 }, { q: "2 + 6 = ?", a: 8 }, { q: "6 + 2 = ?", a: 8 },
      { q: "3 + 5 = ?", a: 8 }, { q: "5 + 3 = ?", a: 8 }, { q: "1 + 7 = ?", a: 8 },
      { q: "7 + 1 = ?", a: 8 }, { q: "4 + 4 = ?", a: 8 }, { q: "2 + 7 = ?", a: 9 },
      { q: "7 + 2 = ?", a: 9 }, { q: "3 + 6 = ?", a: 9 }, { q: "6 + 3 = ?", a: 9 },
      { q: "1 + 8 = ?", a: 9 }, { q: "8 + 1 = ?", a: 9 }, { q: "4 + 5 = ?", a: 9 },
      { q: "5 + 4 = ?", a: 9 }, { q: "3 + 7 = ?", a: 10 }, { q: "7 + 3 = ?", a: 10 },
      { q: "2 + 8 = ?", a: 10 }, { q: "8 + 2 = ?", a: 10 }, { q: "4 + 6 = ?", a: 10 },
      { q: "6 + 4 = ?", a: 10 }, { q: "5 + 5 = ?", a: 10 }, { q: "1 + 9 = ?", a: 10 },
      { q: "9 + 1 = ?", a: 10 }
    ],
    subtraction: [
      // Easy (results 0-10)
      { q: "5 - 2 = ?", a: 3 }, { q: "5 - 3 = ?", a: 2 }, { q: "6 - 1 = ?", a: 5 },
      { q: "6 - 5 = ?", a: 1 }, { q: "7 - 1 = ?", a: 6 }, { q: "7 - 6 = ?", a: 1 },
      { q: "7 - 2 = ?", a: 5 }, { q: "7 - 5 = ?", a: 2 }, { q: "7 - 3 = ?", a: 4 },
      { q: "7 - 4 = ?", a: 3 }, { q: "8 - 1 = ?", a: 7 }, { q: "8 - 7 = ?", a: 1 },
      { q: "8 - 2 = ?", a: 6 }, { q: "8 - 6 = ?", a: 2 }, { q: "8 - 3 = ?", a: 5 },
      { q: "8 - 5 = ?", a: 3 }, { q: "8 - 4 = ?", a: 4 }, { q: "9 - 1 = ?", a: 8 },
      { q: "9 - 8 = ?", a: 1 }, { q: "9 - 2 = ?", a: 7 }, { q: "9 - 7 = ?", a: 2 },
      { q: "9 - 3 = ?", a: 6 }, { q: "9 - 6 = ?", a: 3 }, { q: "9 - 4 = ?", a: 5 },
      { q: "9 - 5 = ?", a: 4 }, { q: "10 - 1 = ?", a: 9 }, { q: "10 - 9 = ?", a: 1 },
      { q: "10 - 2 = ?", a: 8 }, { q: "10 - 8 = ?", a: 2 }, { q: "10 - 3 = ?", a: 7 },
      { q: "10 - 7 = ?", a: 3 }, { q: "10 - 4 = ?", a: 6 }, { q: "10 - 6 = ?", a: 4 },
      { q: "10 - 5 = ?", a: 5 }
    ],
    multiplication: [
      // Focus on 2, 3, 4, 5 times tables (easy)
      { q: "2 × 1 = ?", a: 2 }, { q: "2 × 2 = ?", a: 4 }, { q: "2 × 3 = ?", a: 6 },
      { q: "3 × 2 = ?", a: 6 }, { q: "2 × 4 = ?", a: 8 }, { q: "4 × 2 = ?", a: 8 },
      { q: "2 × 5 = ?", a: 10 }, { q: "5 × 2 = ?", a: 10 }, { q: "3 × 3 = ?", a: 9 },
      { q: "3 × 1 = ?", a: 3 }, { q: "1 × 3 = ?", a: 3 }, { q: "4 × 1 = ?", a: 4 },
      { q: "1 × 4 = ?", a: 4 }, { q: "5 × 1 = ?", a: 5 }, { q: "1 × 5 = ?", a: 5 },
      { q: "2 × 2 = ?", a: 4 }
    ]
  },
  animals: [
    { q: "What sound does a dog make?", a: "woof", hints: ["It says woof woof!", "Dogs say woof!"] },
    { q: "What do cows give us?", a: "milk", hints: ["White drink from a farm animal", "Cows give us milk!"] },
    { q: "Where does a fish live?", a: "water", hints: ["Something wet!", "Fish swim in water!"] },
    { q: "What is a baby cat called?", a: "kitten", hints: ["It starts with K!", "A baby cat is a kitten!"] },
    { q: "How many legs does a spider have?", a: "8", hints: ["Count them: 1, 2, 3... 8!", "Spiders have 8 legs!"] },
    { q: "What animal says 'meow'?", a: "cat", hints: ["It's soft and furry!", "Cats say meow!"] },
    { q: "What do rabbits love to eat?", a: "carrot", hints: ["Orange and crunchy!", "Bugs Bunny loves carrots!"] },
    { q: "Where do penguins live?", a: "cold places", hints: ["Very cold, icy places", "Antarctica!"] },
    { q: "What animal has a long trunk?", a: "elephant", hints: ["It's the biggest land animal!", "Elephants have trunks!"] },
    { q: "What do butterflies come from?", a: "caterpillar", hints: ["They wiggle and crawl first!", "Caterpillars become butterflies!"] },
    { q: "How many legs does a dog have?", a: "4", hints: ["Count: front two, back two!", "Dogs have 4 legs!"] },
    { q: "What animal builds dams?", a: "beaver", hints: ["They love trees!", "Beavers build dams!"] },
    { q: "What is a baby cow called?", a: "calf", hints: ["It starts with C!", "A baby cow is a calf!"] },
    { q: "Where does a turtle hide?", a: "shell", hints: ["It carries its home!", "Turtles go inside their shell!"] },
    { q: "What animal hops?", a: "frog", hints: ["They sit on lily pads!", "Frogs hop and jump!"] },
    { q: "What do bees make?", a: "honey", hints: ["It's sweet and yellow!", "Bees make honey!"] },
    { q: "What animal has stripes?", a: "zebra", hints: ["Black and white!", "Zebras have stripes!"] },
    { q: "How many legs does a butterfly have?", a: "6", hints: ["Count them!", "Butterflies have 6 legs!"] },
    { q: "What animal sleeps upside down?", a: "bat", hints: ["It's not a bird!", "Bats sleep hanging!"] },
    { q: "What do snakes use to move?", a: "slither", hints: ["They slide!", "Snakes slither!"] }
  ],
  birds: [
    { q: "What bird says 'tweet tweet'?", a: "sparrow", hints: ["Small brown bird", "A little singing bird!"] },
    { q: "What bird is black and white?", a: "penguin", hints: ["It cannot fly!", "Lives in cold places!"] },
    { q: "What bird lays eggs?", a: "hen", hints: ["It clucks!", "Farm birds lay eggs!"] },
    { q: "What bird has a long neck?", a: "flamingo", hints: ["Stands on one leg!", "Pink bird!"] },
    { q: "What bird says 'caw caw'?", a: "crow", hints: ["Black bird", "Loud black bird!"] },
    { q: "What bird can fly high?", a: "eagle", hints: ["King of birds!", "Eagles soar!"] },
    { q: "What bird says 'quack quack'?", a: "duck", hints: ["Near ponds!", "Ducks say quack!"] },
    { q: "What bird is yellow?", a: "canary", hints: ["Small yellow singer!", "Like a little sun!"] },
    { q: "What bird has colorful feathers?", a: "parrot", hints: ["Very colorful!", "Copies sounds!"] },
    { q: "What bird hunts at night?", a: "owl", hints: ["It says 'hoo hoo'!", "Owl is awake at night!"] },
    { q: "What bird has a beautiful tail?", a: "peacock", hints: ["Colorful feathers!", "Like a rainbow!"] },
    { q: "What bird builds nests?", a: "robin", hints: ["Red breast bird", "Robins build nests!"] },
    { q: "What bird flies south in winter?", a: "goose", hints: ["They fly in a line!", "Birds migrate!"] },
    { q: "What bird scratches in dirt?", a: "chicken", hints: ["Farm bird", "Chickens scratch!"] },
    { q: "What bird is white and beautiful?", a: "swan", hints: ["Graceful!", "White as snow!"] }
  ],
  space: [
    { q: "What do we see at night that twinkles?", a: "star", hints: ["There are billions!", "Stars twinkle!"] },
    { q: "What is the name of our planet?", a: "earth", hints: ["We live on it!", "Third from the Sun!"] },
    { q: "What shape is the Moon?", a: "circle", hints: ["Round like a ball!", "Sometimes it's round!"] },
    { q: "What do astronauts wear on their heads?", a: "helmet", hints: ["To breathe in space!", "Space helmet!"] },
    { q: "What do we see during the day?", a: "sun", hints: ["Gives us light!", "Bright and warm!"] },
    { q: "How many legs does an astronaut have?", a: "2", hints: ["Same as us!", "People have 2 legs!"] },
    { q: "What do rockets fly in?", a: "space", hints: ["Big and dark!", "Stars are in space!"] },
    { q: "What is the Sun?", a: "star", hints: ["Big ball of fire!", "A star!"] },
    { q: "What do we call someone who goes to space?", a: "astronaut", hints: ["Like Neil Armstrong!", "Space explorer!"] },
    { q: "What do planets go around?", a: "sun", hints: ["Hot and bright!", "Center of solar system!"] },
    { q: "What is the biggest planet?", a: "jupiter", hints: ["Has a big red spot!", "Largest planet!"] },
    { q: "What has craters on it?", a: "moon", hints: ["We see it at night!", "The Moon!"] },
    { q: "How many planets in our solar system?", a: "8", hints: ["Count them!", "Eight planets!"] },
    { q: "What is the closest planet to the Sun?", a: "mercury", hints: ["Very hot!", "First planet!"] },
    { q: "What do we see that is round at night?", a: "moon", hints: ["Comes out at night!", "Our Moon!"] }
  ],
  science: [
    { q: "What do plants need to grow?", a: "water", hints: ["Give plants this daily!", "Water helps plants grow!"] },
    { q: "What is it when it's cloudy and rainy?", a: "cloudy", hints: ["Grey sky!", "Sometimes it's cloudy!"] },
    { q: "What do we need to see?", a: "eyes", hints: ["Two of them!", "We see with eyes!"] },
    { q: "What is one state of water?", a: "ice", hints: ["Cold and solid!", "Solid water is ice!"] },
    { q: "What planet do we live on?", a: "earth", hints: ["Blue and green!", "Our home!"] },
    { q: "What makes a rainbow?", a: "rain", hints: ["Colors after rain!", "Rainbow comes after rain!"] },
    { q: "What do bees make from flowers?", a: "honey", hints: ["Sweet and yellow!", "Bees make honey!"] },
    { q: "What are parts of a plant?", a: "roots", hints: ["Under the ground!", "Roots, stem, leaves!"] },
    { q: "What do we use to hear?", a: "ears", hints: ["Two of them!", "We hear with ears!"] },
    { q: "What is the weather when sun shines bright?", a: "sunny", hints: ["Hot and bright!", "Clear sunny day!"] },
    { q: "Why do leaves fall in autumn?", a: "fall", hints: ["It's that season!", "Leaves fall off!"] },
    { q: "What do caterpillars become?", a: "butterfly", hints: ["Beautiful wings!", "It transforms!"] },
    { q: "What is it when it's super hot?", a: "hot", hints: ["Very warm!", "Summer is hot!"] },
    { q: "What do we breathe with?", a: "lungs", hints: ["Inside our chest!", "We breathe with lungs!"] },
    { q: "What does a seed grow into?", a: "plant", hints: ["With water and sun!", "A baby plant!"] }
  ],
  reading: [
    { q: "What letter does 'Apple' start with?", a: "A", hints: ["It's the first letter!", "A for Apple!"] },
    { q: "What letter does 'Ball' start with?", a: "B", hints: ["It's the first letter!", "B for Ball!"] },
    { q: "How many letters are in 'cat'?", a: "3", hints: ["Count: c-a-t!", "Three letters!"] },
    { q: "What letter does 'Dog' start with?", a: "D", hints: ["It's the first letter!", "D for Dog!"] },
    { q: "What letter does 'Elephant' start with?", a: "E", hints: ["Long word!", "E for Elephant!"] },
    { q: "What is the opposite of 'big'?", a: "small", hints: ["Little, tiny!", "Small is the opposite!"] },
    { q: "What letter does 'Fish' start with?", a: "F", hints: ["Swims in water!", "F for Fish!"] },
    { q: "What letter does 'Goat' start with?", a: "G", hints: ["Farm animal!", "G for Goat!"] },
    { q: "What is the opposite of 'up'?", a: "down", hints: ["The other way!", "Down is the opposite!"] },
    { q: "How many letters in 'sun'?", a: "3", hints: ["Count: s-u-n!", "Three letters!"] },
    { q: "What letter does 'Hat' start with?", a: "H", hints: ["Wear it on your head!", "H for Hat!"] },
    { q: "What is the opposite of 'happy'?", a: "sad", hints: ["Not happy!", "Sad is the opposite!"] },
    { q: "What letter does 'Ice' start with?", a: "I", hints: ["Cold stuff!", "I for Ice!"] },
    { q: "How many letters in 'tree'?", a: "4", hints: ["Count: t-r-e-e!", "Four letters!"] },
    { q: "What letter does 'Jump' start with?", a: "J", hints: ["Bounce high!", "J for Jump!"] }
  ],
  geography: [
    { q: "What do we call the water around land?", a: "ocean", hints: ["Very big water!", "The ocean!"] },
    { q: "What is the name of our country?", a: "india", hints: ["Where we live!", "India!"] },
    { q: "What do trees grow from?", a: "seeds", hints: ["Under the ground!", "Seeds grow into trees!"] },
    { q: "What is a very hot desert?", a: "thar", hints: ["In India!", "The Thar Desert!"] },
    { q: "What do we call the place with sand and water?", a: "beach", hints: ["Where waves crash!", "Fun at the beach!"] },
    { q: "What is the biggest ocean?", a: "pacific", hints: ["Very very big!", "Pacific Ocean!"] },
    { q: "What do we breathe?", a: "air", hints: ["We can't see it!", "Air all around us!"] },
    { q: "What continent has penguins?", a: "antarctica", hints: ["Very cold!", "Antarctica!"] },
    { q: "What planet do we live on?", a: "earth", hints: ["Blue and green!", "Our planet!"] },
    { q: "What is a river of melted ice?", a: "stream", hints: ["Small flowing water!", "A stream!"] },
    { q: "What do we call a forest full of trees?", a: "jungle", hints: ["Wild animals live here!", "Dense forest!"] },
    { q: "What is the biggest continent?", a: "asia", hints: ["Largest land!", "Asia!"] },
    { q: "What is snow made of?", a: "water", hints: ["Cold and white!", "Snow is frozen water!"] },
    { q: "What do we call water that falls from clouds?", a: "rain", hints: ["Wet falling water!", "Rain falls from clouds!"] },
    { q: "What is the hottest planet?", a: "mercury", hints: ["Closest to Sun!", "Mercury!"] }
  ]
};

// ============ UTILITIES ============

function loadProgress() {
  if (fs.existsSync(PROGRESS_FILE)) {
    return JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf8'));
  }
  return {
    childName: "Shikha",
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
      science: { correct: 0, total: 0 },
      reading: { correct: 0, total: 0 },
      geography: { correct: 0, total: 0 }
    }
  };
}

function saveProgress(progress) {
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify(progress, null, 2));
}

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getTodayDate() {
  return new Date().toISOString().split('T')[0];
}

function calculateLevel(stars) {
  return Math.floor(stars / 10) + 1;
}

function checkStreak(progress) {
  const today = getTodayDate();
  const lastPlay = progress.lastPlayDate;
  
  if (!lastPlay) return 1;
  
  const lastDate = new Date(lastPlay);
  const todayDate = new Date(today);
  const diffDays = Math.floor((todayDate - lastDate) / (1000 * 60 * 60 * 24));
  
  if (diffDays === 1) return progress.dailyStreak + 1;
  if (diffDays === 0) return progress.dailyStreak;
  return 1;
}

// ============ QUESTION GENERATION ============

function generateQuestions() {
  const mathQ = [];
  
  // 2 addition (easy, sums under 10)
  const additions = shuffle(QUESTIONS.math.addition.filter(q => q.a <= 10)).slice(0, 2);
  mathQ.push(...additions.map(q => ({ ...q, type: 'addition' })));
  
  // 1 subtraction (easy, results under 10)
  const subtractions = shuffle(QUESTIONS.math.subtraction.filter(q => q.a <= 10 && q.a >= 1)).slice(0, 1);
  mathQ.push(...subtractions.map(q => ({ ...q, type: 'subtraction' })));
  
  // 1 multiplication (2, 3, 4, 5 only)
  const multiplications = shuffle(QUESTIONS.math.multiplication.filter(q => q.a <= 10)).slice(0, 1);
  mathQ.push(...multiplications.map(q => ({ ...q, type: 'multiplication' })));
  
  // Animals: 1 question
  const animals = shuffle(QUESTIONS.animals).slice(0, 1);
  
  // Birds: 1 question
  const birds = shuffle(QUESTIONS.birds).slice(0, 1);
  
  // Space: 1 question
  const space = shuffle(QUESTIONS.space).slice(0, 1);
  
  // Science: 1 question
  const science = shuffle(QUESTIONS.science).slice(0, 1);
  
  // Reading: 1 question
  const reading = shuffle(QUESTIONS.reading).slice(0, 1);
  
  // Geography: 1 question
  const geography = shuffle(QUESTIONS.geography).slice(0, 1);
  
  // Total: 4 math + 6 other = 10 questions
  const allQuestions = [
    ...mathQ.map(q => ({ ...q, topic: 'math' })),
    ...animals.map(q => ({ ...q, topic: 'animals' })),
    ...birds.map(q => ({ ...q, topic: 'birds' })),
    ...space.map(q => ({ ...q, topic: 'space' })),
    ...science.map(q => ({ ...q, topic: 'science' })),
    ...reading.map(q => ({ ...q, topic: 'reading' })),
    ...geography.map(q => ({ ...q, topic: 'geography' }))
  ];
  
  return shuffle(allQuestions);
}

// ============ QUIZ LOGIC ============

function checkAnswer(question, userAnswer) {
  if (question.topic === 'math') {
    const expected = parseInt(question.a);
    const given = parseInt(userAnswer);
    return !isNaN(given) && given === expected;
  } else {
    const normalized = userAnswer.toLowerCase().trim().replace(/[.?]/g, '');
    const expected = question.a.toLowerCase();
    return normalized.includes(expected) || expected.includes(normalized);
  }
}

function getTopicEmoji(topic) {
  const emojis = {
    math: '🔢',
    animals: '🐾',
    birds: '🐦',
    space: '🚀',
    science: '🔬',
    reading: '📚',
    geography: '🌍'
  };
  return emojis[topic] || '❓';
}

// ============ PARENT SUMMARY ============

function generateParentSummary(progress) {
  const today = getTodayDate();
  const todayHistory = progress.history.filter(h => h.date === today);
  
  const topicPerformance = {};
  for (const topic of Object.keys(progress.topicStats)) {
    const stats = progress.topicStats[topic];
    const percentage = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
    topicPerformance[topic] = {
      accuracy: percentage,
      needsHelp: percentage < 60 && stats.total > 0
    };
  }
  
  const strugglingTopics = Object.entries(topicPerformance)
    .filter(([_, data]) => data.needsHelp)
    .map(([topic]) => topic);
  
  const summary = {
    generatedAt: new Date().toISOString(),
    agentName: AGENT_NAME,
    childName: progress.childName,
    currentLevel: progress.currentLevel,
    totalStars: progress.totalStars,
    dailyStreak: progress.dailyStreak,
    todayPerformance: {
      questionsAnswered: todayHistory.length,
      starsEarnedToday: todayHistory.filter(h => h.correct).length
    },
    overallAccuracy: calculateOverallAccuracy(progress.topicStats),
    topicBreakdown: topicPerformance,
    strugglingTopics,
    encouragement: generateEncouragement(progress, strugglingTopics)
  };
  
  return summary;
}

function calculateOverallAccuracy(topicStats) {
  let totalCorrect = 0;
  let totalQuestions = 0;
  for (const topic of Object.values(topicStats)) {
    totalCorrect += topic.correct;
    totalQuestions += topic.total;
  }
  return totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
}

function generateEncouragement(progress, strugglingTopics) {
  if (strugglingTopics.length > 0) {
    const topicNames = strugglingTopics.join(' and ');
    return `Great effort, Shikha! Let's practice more ${topicNames} together! 💪`;
  }
  if (progress.dailyStreak >= 3) {
    return `Amazing! ${progress.dailyStreak} days in a row! You're on fire! 🔥`;
  }
  if (progress.currentLevel >= 3) {
    return `Level ${progress.currentLevel}! You're becoming a true star! ⭐`;
  }
  return `Keep up the fantastic work, ${progress.childName}! ⭐`;
}

// ============ INTERACTIVE MODE ============

async function interactiveQuiz() {
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  const question = (prompt) => new Promise(resolve => rl.question(prompt, resolve));
  
  const progress = loadProgress();
  progress.dailyStreak = checkStreak(progress);
  
  console.log(`\n${AGENT_EMOJI}✨ ${AGENT_NAME} - DAILY QUIZ ✨${AGENT_EMOJI}\n`);
  console.log(`Welcome back, ${progress.childName}!`);
  console.log(`Level ${progress.currentLevel} ⭐ | ${progress.totalStars} total stars | ${progress.dailyStreak} day streak\n`);
  
  const questions = generateQuestions();
  let sessionCorrect = 0;
  
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    console.log(`\n📝 Question ${i + 1} of 10 ${getTopicEmoji(q.topic)}`);
    console.log(`   ${q.q}`);
    console.log('─'.repeat(40));
    
    let attempts = 0;
    let correct = false;
    
    while (attempts < 2 && !correct) {
      const answer = await question('Your answer: ');
      
      correct = checkAnswer(q, answer);
      
      if (correct) {
        sessionCorrect++;
        progress.totalStars++;
        progress.currentLevel = calculateLevel(progress.totalStars);
        
        console.log('\n🎉 YAY! Correct! ⭐');
        console.log(`   Total stars: ${progress.totalStars} | Level ${progress.currentLevel}`);
        
        progress.history.push({
          date: getTodayDate(),
          topic: q.topic,
          question: q.q,
          correct: true,
          starsEarned: 1
        });
        progress.topicStats[q.topic].correct++;
        progress.topicStats[q.topic].total++;
      } else {
        attempts++;
        if (attempts < 2) {
          console.log(`\n💔 Oops! Try again! Hint: ${q.hints[0]}`);
          progress.history.push({
            date: getTodayDate(),
            topic: q.topic,
            question: q.q,
            correct: false,
            starsEarned: 0
          });
          progress.topicStats[q.topic].total++;
        } else {
          console.log(`\n😊 The answer was: ${q.a}`);
          progress.history.push({
            date: getTodayDate(),
            topic: q.topic,
            question: q.q,
            correct: false,
            starsEarned: 0
          });
          progress.topicStats[q.topic].total++;
        }
      }
    }
  }
  
  progress.lastPlayDate = getTodayDate();
  saveProgress(progress);
  
  console.log('\n' + '═'.repeat(40));
  console.log('\n🏆 QUIZ COMPLETE!');
  console.log(`   Stars earned today: ${sessionCorrect}/10 ⭐`);
  console.log(`   Total stars: ${progress.totalStars}`);
  console.log(`   Current level: ${progress.currentLevel}`);
  
  const summary = generateParentSummary(progress);
  console.log('\n📊 PARENT SUMMARY');
  console.log('─'.repeat(40));
  console.log(JSON.stringify(summary, null, 2));
  
  rl.close();
  
  if (sessionCorrect >= 8) {
    console.log('\n🌟🌟🌟 SUPER STAR! 🌟🌟🌟');
  } else if (sessionCorrect >= 5) {
    console.log('\n🌟 Great job, superstar!');
  } else {
    console.log('\n💪 Keep practicing! You\'ll get better!');
  }
}

// ============ AGENT MODE ============

function agentMode() {
  const progress = loadProgress();
  const questions = generateQuestions();
  
  return {
    agentName: AGENT_NAME,
    childName: progress.childName,
    currentLevel: progress.currentLevel,
    totalStars: progress.totalStars,
    dailyStreak: progress.dailyStreak,
    questions: questions.map((q, i) => ({
      number: i + 1,
      topic: q.topic,
      topicEmoji: getTopicEmoji(q.topic),
      question: q.q,
      answer: q.a,
      hints: q.hints || []
    }))
  };
}

// ============ CLI INTERFACE ============

const args = process.argv.slice(2);

if (args.includes('--interactive') || args.includes('-i')) {
  interactiveQuiz().catch(console.error);
} else if (args.includes('--agent') || args.includes('-a')) {
  console.log(JSON.stringify(agentMode(), null, 2));
} else if (args.includes('--summary')) {
  const progress = loadProgress();
  console.log(JSON.stringify(generateParentSummary(progress), null, 2));
} else {
  console.log(`
${AGENT_EMOJI} ${AGENT_NAME} - Daily Quiz Agent ${AGENT_EMOJI}

Usage:
  node quiz.js --interactive    Start an interactive quiz session
  node quiz.js --agent          Get questions for today
  node quiz.js --summary        Get parent progress summary

Topics: Math, Animals, Birds, Space, Science, Reading, Geography
Earn stars, level up, and track progress!
  `);
}

module.exports = { generateQuestions, checkAnswer, loadProgress, saveProgress, generateParentSummary, AGENT_NAME };
