#!/usr/bin/env node
/**
 * Shikha's Learning Buddy - Quiz UI Server
 * Serves the quiz interface and manages progress
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3847;
const PROGRESS_FILE = path.join(__dirname, 'progress.json');
const QUESTIONS_FILE = path.join(__dirname, 'daily-questions.json');

const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg'
};

// ============ OLLAMA INTEGRATION ============

const OLLAMA_API_URL = 'http://localhost:11434/api/generate';
const OLLAMA_MODEL = 'llama3'; // Available models: llama3, mistral, neural-chat, etc.

/**
 * Call Ollama to generate quiz questions
 * Returns an array of question objects
 */
async function generateQuestionsWithOllama(topic, difficulty = 'easy', count = 2) {
  try {
    let prompt;

    // Specialized prompts for different topics
    if (topic === 'math') {
      prompt = `Generate exactly ${count} 2nd grade math word problems for a 7-8 year old child.

REQUIRED FORMAT - Word problems that combine multiplication with addition or subtraction:
- Format: "[Subject] has [number of groups]. Each [group] has [number of items]. [Subject] [adds/removes] [number of items]. How many [items] are left/total?"
- Examples:
  * "Mia has 4 baskets. Each basket has 6 oranges. She eats 5 oranges. How many oranges are left?"
  * "There are 3 boxes with 7 crayons in each. 4 crayons are broken. How many good crayons are left?"
  * "Ali has 5 bags with 4 apples each. He gives away 8 apples. How many apples does he have left?"

NUMBERS TO USE:
- Multiplication factors: 2-9 (e.g., 3 × 4, 5 × 6, 7 × 3)
- Results of multiplication should be 10-45
- Subtraction/addition should be 5-15 from that result
- Keep answers under 50

Format as JSON array with NO extra text:
[
  {
    "q": "Word problem question here?",
    "a": "numerical answer",
    "hints": ["hint 1", "hint 2"],
    "topic": "math",
    "difficulty": "medium"
  }
]

Requirements:
- MUST follow the pattern: (groups × items) ± some = answer
- Use real-world scenarios (baskets, boxes, bags, toys, candies, etc.)
- Keep numbers small enough for 2nd graders
- Answers must be ONE number only (e.g., "19", "21", "17")
- Hints should guide toward recognizing multiplication first, then the second operation
- No division problems
- No fractions
- Make it relatable and fun for young kids

Generate ONLY the JSON array with word problems, nothing else.`;
    } else if (topic === 'reading') {
      prompt = `Generate exactly ${count} fun reading and literacy questions for 2nd grade (7-8 year olds).

TYPES OF QUESTIONS (mix these):
1. Rhyming words: "Which word rhymes with CAT?" with options like BAT, DOG, SUN, CAR
2. Word opposites: "Which word means OPPOSITE of BIG?" with options like SMALL, TALL, HOT, FAST
3. Missing letter: "WHAT LETTER IS MISSING: R_BBIT?" with options A, O, I, E
4. Word sorting: "Which word starts with 'TH'?" with options THAT, APPLE, HAPPY, DOG
5. Sight words: "Which word is read as 'see'?" with options SEE, SAY, SET, SIT

Format as JSON array with NO extra text:
[
  {
    "q": "Question here?",
    "a": "answer",
    "hints": ["hint 1", "hint 2"],
    "topic": "reading",
    "difficulty": "easy"
  }
]

Requirements:
- NO story comprehension (no story context provided to kids)
- Focus on phonics, rhymes, simple word skills
- Use words kids know and see daily
- Keep it fun and game-like
- Answers should be single words or single letters
- Make it engaging with emojis

Generate ONLY the JSON array, nothing else.`;
    } else {
      prompt = `Generate exactly ${count} fun and engaging quiz questions for elementary school children about ${topic} at ${difficulty} difficulty level.

Format your response as a valid JSON array with NO extra text before or after:
[
  {
    "q": "Question here?",
    "a": "short answer",
    "hints": ["hint 1", "hint 2"],
    "topic": "${topic}",
    "difficulty": "${difficulty}"
  }
]

Requirements:
- Each question should be interesting and fun
- Answers should be 1-3 words maximum
- Include 2 helpful hints for each question
- Use simple, friendly language with emojis
- Ensure questions are age-appropriate for 7-8 year olds
- Mix easy and medium difficulty within this set

Generate ONLY the JSON array, nothing else.`;
    }

    const response = await callOllama(prompt);
    
    // Extract JSON from response
    const jsonMatch = response.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      console.warn(`Ollama response doesn't contain valid JSON for topic: ${topic}`);
      return [];
    }

    const questions = JSON.parse(jsonMatch[0]);
    return Array.isArray(questions) ? questions : [];
  } catch (error) {
    console.error(`Error generating questions with Ollama for topic "${topic}":`, error.message);
    return [];
  }
}

/**
 * Generic Ollama API call helper
 */
function callOllama(prompt) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      model: OLLAMA_MODEL,
      prompt: prompt,
      stream: false
    });

    const options = {
      hostname: 'localhost',
      port: 11434,
      path: '/api/generate',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      },
      timeout: 30000 // 30 second timeout
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve(parsed.response || '');
        } catch {
          reject(new Error('Invalid JSON from Ollama'));
        }
      });
    });

    req.on('error', (error) => {
      reject(new Error(`Ollama request failed: ${error.message}`));
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Ollama request timeout'));
    });

    req.write(postData);
    req.end();
  });
}

// ============ QUESTION BANK ============

const QUESTIONS = {
  math: {
    easy: {
      addition: [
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
        { q: "2 × 1 = ?", a: 2 }, { q: "2 × 2 = ?", a: 4 }, { q: "2 × 3 = ?", a: 6 },
        { q: "3 × 2 = ?", a: 6 }, { q: "2 × 4 = ?", a: 8 }, { q: "4 × 2 = ?", a: 8 },
        { q: "2 × 5 = ?", a: 10 }, { q: "5 × 2 = ?", a: 10 }, { q: "3 × 3 = ?", a: 9 },
        { q: "3 × 1 = ?", a: 3 }, { q: "1 × 3 = ?", a: 3 }, { q: "4 × 1 = ?", a: 4 },
        { q: "1 × 4 = ?", a: 4 }, { q: "5 × 1 = ?", a: 5 }, { q: "1 × 5 = ?", a: 5 },
        { q: "2 × 2 = ?", a: 4 }
      ]
    },
    medium: {
      addition: [
        { q: "7 + 8 = ?", a: 15 }, { q: "9 + 6 = ?", a: 15 }, { q: "8 + 7 = ?", a: 15 },
        { q: "6 + 9 = ?", a: 15 }, { q: "7 + 9 = ?", a: 16 }, { q: "9 + 7 = ?", a: 16 },
        { q: "8 + 8 = ?", a: 16 }, { q: "6 + 10 = ?", a: 16 }, { q: "10 + 6 = ?", a: 16 },
        { q: "9 + 8 = ?", a: 17 }, { q: "8 + 9 = ?", a: 17 }, { q: "7 + 10 = ?", a: 17 },
        { q: "10 + 7 = ?", a: 17 }, { q: "9 + 9 = ?", a: 18 }, { q: "8 + 10 = ?", a: 18 },
        { q: "10 + 8 = ?", a: 18 }, { q: "9 + 10 = ?", a: 19 }, { q: "10 + 9 = ?", a: 19 },
        { q: "10 + 10 = ?", a: 20 }
      ],
      subtraction: [
        { q: "12 - 7 = ?", a: 5 }, { q: "13 - 8 = ?", a: 5 }, { q: "14 - 9 = ?", a: 5 },
        { q: "15 - 10 = ?", a: 5 }, { q: "11 - 6 = ?", a: 5 }, { q: "13 - 7 = ?", a: 6 },
        { q: "14 - 8 = ?", a: 6 }, { q: "15 - 9 = ?", a: 6 }, { q: "16 - 10 = ?", a: 6 },
        { q: "12 - 6 = ?", a: 6 }, { q: "13 - 6 = ?", a: 7 }, { q: "14 - 7 = ?", a: 7 },
        { q: "15 - 8 = ?", a: 7 }, { q: "16 - 9 = ?", a: 7 }, { q: "17 - 10 = ?", a: 7 },
        { q: "11 - 4 = ?", a: 7 }, { q: "12 - 5 = ?", a: 7 }, { q: "13 - 5 = ?", a: 8 },
        { q: "14 - 6 = ?", a: 8 }, { q: "15 - 7 = ?", a: 8 }, { q: "16 - 8 = ?", a: 8 },
        { q: "17 - 9 = ?", a: 8 }, { q: "18 - 10 = ?", a: 8 }
      ],
      multiplication: [
        { q: "6 × 2 = ?", a: 12 }, { q: "2 × 6 = ?", a: 12 }, { q: "7 × 2 = ?", a: 14 },
        { q: "2 × 7 = ?", a: 14 }, { q: "8 × 2 = ?", a: 16 }, { q: "2 × 8 = ?", a: 16 },
        { q: "9 × 2 = ?", a: 18 }, { q: "2 × 9 = ?", a: 18 }, { q: "10 × 2 = ?", a: 20 },
        { q: "2 × 10 = ?", a: 20 }, { q: "3 × 4 = ?", a: 12 }, { q: "4 × 3 = ?", a: 12 },
        { q: "3 × 5 = ?", a: 15 }, { q: "5 × 3 = ?", a: 15 }, { q: "3 × 6 = ?", a: 18 },
        { q: "6 × 3 = ?", a: 18 }, { q: "3 × 7 = ?", a: 21 }, { q: "7 × 3 = ?", a: 21 },
        { q: "3 × 8 = ?", a: 24 }, { q: "8 × 3 = ?", a: 24 }, { q: "3 × 9 = ?", a: 27 },
        { q: "9 × 3 = ?", a: 27 }, { q: "3 × 10 = ?", a: 30 }, { q: "10 × 3 = ?", a: 30 },
        { q: "4 × 4 = ?", a: 16 }, { q: "4 × 5 = ?", a: 20 }, { q: "5 × 4 = ?", a: 20 },
        { q: "4 × 6 = ?", a: 24 }, { q: "6 × 4 = ?", a: 24 }, { q: "4 × 7 = ?", a: 28 },
        { q: "7 × 4 = ?", a: 28 }, { q: "4 × 8 = ?", a: 32 }, { q: "8 × 4 = ?", a: 32 },
        { q: "4 × 9 = ?", a: 36 }, { q: "9 × 4 = ?", a: 36 }, { q: "4 × 10 = ?", a: 40 },
        { q: "10 × 4 = ?", a: 40 }, { q: "5 × 5 = ?", a: 25 }, { q: "5 × 6 = ?", a: 30 },
        { q: "6 × 5 = ?", a: 30 }, { q: "5 × 7 = ?", a: 35 }, { q: "7 × 5 = ?", a: 35 },
        { q: "5 × 8 = ?", a: 40 }, { q: "8 × 5 = ?", a: 40 }, { q: "5 × 9 = ?", a: 45 },
        { q: "9 × 5 = ?", a: 45 }, { q: "5 × 10 = ?", a: 50 }, { q: "10 × 5 = ?", a: 50 },
        { q: "6 × 6 = ?", a: 36 }, { q: "6 × 7 = ?", a: 42 }, { q: "7 × 6 = ?", a: 42 },
        { q: "6 × 8 = ?", a: 48 }, { q: "8 × 6 = ?", a: 48 }, { q: "6 × 9 = ?", a: 54 },
        { q: "9 × 6 = ?", a: 54 }, { q: "6 × 10 = ?", a: 60 }, { q: "10 × 6 = ?", a: 60 },
        { q: "7 × 7 = ?", a: 49 }, { q: "7 × 8 = ?", a: 56 }, { q: "8 × 7 = ?", a: 56 },
        { q: "7 × 9 = ?", a: 63 }, { q: "9 × 7 = ?", a: 63 }, { q: "7 × 10 = ?", a: 70 },
        { q: "10 × 7 = ?", a: 70 }, { q: "8 × 8 = ?", a: 64 }, { q: "8 × 9 = ?", a: 72 },
        { q: "9 × 8 = ?", a: 72 }, { q: "8 × 10 = ?", a: 80 }, { q: "10 × 8 = ?", a: 80 },
        { q: "9 × 9 = ?", a: 81 }, { q: "9 × 10 = ?", a: 90 }, { q: "10 × 9 = ?", a: 90 },
        { q: "10 × 10 = ?", a: 100 }
      ]
    },
    hard: {
      addition: [
        { q: "25 + 37 = ?", a: 62 }, { q: "48 + 29 = ?", a: 77 }, { q: "56 + 34 = ?", a: 90 },
        { q: "67 + 23 = ?", a: 90 }, { q: "39 + 41 = ?", a: 80 }, { q: "52 + 18 = ?", a: 70 },
        { q: "44 + 26 = ?", a: 70 }, { q: "31 + 49 = ?", a: 80 }, { q: "58 + 12 = ?", a: 70 },
        { q: "27 + 53 = ?", a: 80 }
      ],
      subtraction: [
        { q: "45 - 28 = ?", a: 17 }, { q: "67 - 39 = ?", a: 28 }, { q: "89 - 56 = ?", a: 33 },
        { q: "74 - 47 = ?", a: 27 }, { q: "92 - 68 = ?", a: 24 }, { q: "58 - 29 = ?", a: 29 },
        { q: "76 - 48 = ?", a: 28 }, { q: "83 - 55 = ?", a: 28 }, { q: "61 - 34 = ?", a: 27 },
        { q: "95 - 67 = ?", a: 28 }
      ],
      multiplication: [
        { q: "11 × 2 = ?", a: 22 }, { q: "2 × 11 = ?", a: 22 }, { q: "12 × 2 = ?", a: 24 },
        { q: "2 × 12 = ?", a: 24 }, { q: "11 × 3 = ?", a: 33 }, { q: "3 × 11 = ?", a: 33 },
        { q: "12 × 3 = ?", a: 36 }, { q: "3 × 12 = ?", a: 36 }, { q: "11 × 4 = ?", a: 44 },
        { q: "4 × 11 = ?", a: 44 }, { q: "12 × 4 = ?", a: 48 }, { q: "4 × 12 = ?", a: 48 },
        { q: "11 × 5 = ?", a: 55 }, { q: "5 × 11 = ?", a: 55 }, { q: "12 × 5 = ?", a: 60 },
        { q: "5 × 12 = ?", a: 60 }, { q: "11 × 6 = ?", a: 66 }, { q: "6 × 11 = ?", a: 66 },
        { q: "12 × 6 = ?", a: 72 }, { q: "6 × 12 = ?", a: 72 }, { q: "11 × 7 = ?", a: 77 },
        { q: "7 × 11 = ?", a: 77 }, { q: "12 × 7 = ?", a: 84 }, { q: "7 × 12 = ?", a: 84 },
        { q: "11 × 8 = ?", a: 88 }, { q: "8 × 11 = ?", a: 88 }, { q: "12 × 8 = ?", a: 96 },
        { q: "8 × 12 = ?", a: 96 }, { q: "11 × 9 = ?", a: 99 }, { q: "9 × 11 = ?", a: 99 },
        { q: "12 × 9 = ?", a: 108 }, { q: "9 × 12 = ?", a: 108 }, { q: "11 × 10 = ?", a: 110 },
        { q: "10 × 11 = ?", a: 110 }, { q: "12 × 10 = ?", a: 120 }, { q: "10 × 12 = ?", a: 120 },
        { q: "11 × 11 = ?", a: 121 }, { q: "12 × 11 = ?", a: 132 }, { q: "11 × 12 = ?", a: 132 },
        { q: "12 × 12 = ?", a: 144 }
      ],
      division: [
        { q: "10 ÷ 2 = ?", a: 5 }, { q: "12 ÷ 2 = ?", a: 6 }, { q: "14 ÷ 2 = ?", a: 7 },
        { q: "16 ÷ 2 = ?", a: 8 }, { q: "18 ÷ 2 = ?", a: 9 }, { q: "20 ÷ 2 = ?", a: 10 },
        { q: "15 ÷ 3 = ?", a: 5 }, { q: "18 ÷ 3 = ?", a: 6 }, { q: "21 ÷ 3 = ?", a: 7 },
        { q: "24 ÷ 3 = ?", a: 8 }, { q: "27 ÷ 3 = ?", a: 9 }, { q: "30 ÷ 3 = ?", a: 10 },
        { q: "20 ÷ 4 = ?", a: 5 }, { q: "24 ÷ 4 = ?", a: 6 }, { q: "28 ÷ 4 = ?", a: 7 },
        { q: "32 ÷ 4 = ?", a: 8 }, { q: "36 ÷ 4 = ?", a: 9 }, { q: "40 ÷ 4 = ?", a: 10 },
        { q: "25 ÷ 5 = ?", a: 5 }, { q: "30 ÷ 5 = ?", a: 6 }, { q: "35 ÷ 5 = ?", a: 7 },
        { q: "40 ÷ 5 = ?", a: 8 }, { q: "45 ÷ 5 = ?", a: 9 }, { q: "50 ÷ 5 = ?", a: 10 }
      ],
      wordProblems: [
        { q: "Shikha has 12 candies. She gives 5 to her friend. How many left?", a: 7 },
        { q: "There are 8 birds on a tree. 3 fly away. How many left?", a: 5 },
        { q: "Mom bought 10 apples. We ate 4. How many left?", a: 6 },
        { q: "Dad has 15 books. He gives 7 to the library. How many left?", a: 8 },
        { q: "Shikha drew 9 pictures. She colored 6. How many not colored?", a: 3 }
      ]
    }
  },
  animals: [
    { q: "What sound does a dog make?", a: "woof", hints: ["It says woof woof!", "Dogs say woof!"], difficulty: "easy" },
    { q: "What do cows give us?", a: "milk", hints: ["White drink from a farm animal", "Cows give us milk!"], difficulty: "easy" },
    { q: "Where does a fish live?", a: "water", hints: ["Something wet!", "Fish swim in water!"], difficulty: "easy" },
    { q: "What is a baby cat called?", a: "kitten", hints: ["It starts with K!", "A baby cat is a kitten!"], difficulty: "easy" },
    { q: "How many legs does a spider have?", a: "8", hints: ["Count them: 1, 2, 3... 8!", "Spiders have 8 legs!"], difficulty: "easy" },
    { q: "What animal says 'meow'?", a: "cat", hints: ["It's soft and furry!", "Cats say meow!"], difficulty: "easy" },
    { q: "What do rabbits love to eat?", a: "carrot", hints: ["Orange and crunchy!", "Bugs Bunny loves carrots!"], difficulty: "easy" },
    { q: "Where do penguins live?", a: "cold places", hints: ["Very cold, icy places", "Antarctica!"], difficulty: "easy" },
    { q: "What animal has a long trunk?", a: "elephant", hints: ["It's the biggest land animal!", "Elephants have trunks!"], difficulty: "easy" },
    { q: "What do butterflies come from?", a: "caterpillar", hints: ["They wiggle and crawl first!", "Caterpillars become butterflies!"], difficulty: "easy" },
    { q: "How many legs does a dog have?", a: "4", hints: ["Count: front two, back two!", "Dogs have 4 legs!"], difficulty: "easy" },
    { q: "What animal builds dams?", a: "beaver", hints: ["They love trees!", "Beavers build dams!"], difficulty: "easy" },
    { q: "What is a baby cow called?", a: "calf", hints: ["It starts with C!", "A baby cow is a calf!"], difficulty: "easy" },
    { q: "Where does a turtle hide?", a: "shell", hints: ["It carries its home!", "Turtles go inside their shell!"], difficulty: "easy" },
    { q: "What animal hops?", a: "frog", hints: ["They sit on lily pads!", "Frogs hop and jump!"], difficulty: "easy" },
    { q: "What do bees make?", a: "honey", hints: ["It's sweet and yellow!", "Bees make honey!"], difficulty: "easy" },
    { q: "What animal has stripes?", a: "zebra", hints: ["Black and white!", "Zebras have stripes!"], difficulty: "easy" },
    { q: "How many legs does a butterfly have?", a: "6", hints: ["Count them!", "Butterflies have 6 legs!"], difficulty: "easy" },
    { q: "What animal sleeps upside down?", a: "bat", hints: ["It's not a bird!", "Bats sleep hanging!"], difficulty: "easy" },
    { q: "What do snakes use to move?", a: "slither", hints: ["They slide!", "Snakes slither!"], difficulty: "easy" },
    { q: "What animal has a long neck?", a: "giraffe", hints: ["Tallest animal!", "Giraffes have long necks!"], difficulty: "medium" },
    { q: "What do kangaroos carry babies in?", a: "pouch", hints: ["Like a pocket!", "Kangaroo pouch!"], difficulty: "medium" },
    { q: "What animal changes color?", a: "chameleon", hints: ["Like a lizard!", "Chameleons change color!"], difficulty: "medium" },
    { q: "What animal has horns?", a: "rhino", hints: ["Big and tough!", "Rhinos have horns!"], difficulty: "medium" },
    { q: "What do dolphins do?", a: "swim", hints: ["Smart sea animal!", "Dolphins swim and jump!"], difficulty: "medium" },
    { q: "What animal has black and white fur?", a: "panda", hints: ["Eats bamboo!", "Pandas are cute!"], difficulty: "hard" },
    { q: "What animal lives in the Arctic?", a: "polar bear", hints: ["White bear!", "Polar bears live in cold!"], difficulty: "hard" },
    { q: "What animal has a pouch?", a: "kangaroo", hints: ["Hops high!", "Kangaroos have pouches!"], difficulty: "hard" },
    { q: "What animal is the king of the jungle?", a: "lion", hints: ["Roars loud!", "Lions are kings!"], difficulty: "hard" },
    { q: "What animal has spots?", a: "cheetah", hints: ["Fast runner!", "Cheetahs have spots!"], difficulty: "hard" }
  ],
  birds: [
    { q: "What bird says 'tweet tweet'?", a: "sparrow", hints: ["Small brown bird", "A little singing bird!"], difficulty: "easy" },
    { q: "What bird is black and white?", a: "penguin", hints: ["It cannot fly!", "Lives in cold places!"], difficulty: "easy" },
    { q: "What bird lays eggs?", a: "hen", hints: ["It clucks!", "Farm birds lay eggs!"], difficulty: "easy" },
    { q: "What bird has a long neck?", a: "flamingo", hints: ["Stands on one leg!", "Pink bird!"], difficulty: "easy" },
    { q: "What bird says 'caw caw'?", a: "crow", hints: ["Black bird", "Loud black bird!"], difficulty: "easy" },
    { q: "What bird can fly high?", a: "eagle", hints: ["King of birds!", "Eagles soar!"], difficulty: "easy" },
    { q: "What bird says 'quack quack'?", a: "duck", hints: ["Near ponds!", "Ducks say quack!"], difficulty: "easy" },
    { q: "What bird is yellow?", a: "canary", hints: ["Small yellow singer!", "Like a little sun!"], difficulty: "easy" },
    { q: "What bird has colorful feathers?", a: "parrot", hints: ["Very colorful!", "Copies sounds!"], difficulty: "easy" },
    { q: "What bird hunts at night?", a: "owl", hints: ["It says 'hoo hoo'!", "Owl is awake at night!"], difficulty: "easy" },
    { q: "What bird has a beautiful tail?", a: "peacock", hints: ["Colorful feathers!", "Like a rainbow!"], difficulty: "easy" },
    { q: "What bird builds nests?", a: "robin", hints: ["Red breast bird", "Robins build nests!"], difficulty: "easy" },
    { q: "What bird flies south in winter?", a: "goose", hints: ["They fly in a line!", "Birds migrate!"], difficulty: "easy" },
    { q: "What bird scratches in dirt?", a: "chicken", hints: ["Farm bird", "Chickens scratch!"], difficulty: "easy" },
    { q: "What bird is white and beautiful?", a: "swan", hints: ["Graceful!", "White as snow!"], difficulty: "easy" },
    { q: "What bird has a red beak?", a: "toucan", hints: ["Big beak!", "Toucans have colorful beaks!"], difficulty: "medium" },
    { q: "What bird migrates long distances?", a: "swallow", hints: ["Small and fast!", "Swallows fly far!"], difficulty: "medium" },
    { q: "What bird says 'cock-a-doodle-doo'?", a: "rooster", hints: ["Wakes us up!", "Roosters crow!"], difficulty: "medium" },
    { q: "What bird has blue feathers?", a: "blue jay", hints: ["Loud and blue!", "Blue jays are pretty!"], difficulty: "medium" },
    { q: "What bird dives for fish?", a: "osprey", hints: ["Fishes from air!", "Ospreys catch fish!"], difficulty: "hard" },
    { q: "What bird has a curved beak?", a: "hawk", hints: ["Sharp eyes!", "Hawks hunt!"], difficulty: "hard" },
    { q: "What bird lives in Antarctica?", a: "emperor penguin", hints: ["Big penguin!", "Emperor penguins!"], difficulty: "hard" },
    { q: "What bird can mimic sounds?", a: "lyrebird", hints: ["Amazing singer!", "Lyrebirds copy sounds!"], difficulty: "hard" },
    { q: "What bird has a long beak?", a: "heron", hints: ["Wades in water!", "Herons have long beaks!"], difficulty: "hard" }
  ],
  space: [
    { q: "What do we see at night that twinkles?", a: "star", hints: ["There are billions!", "Stars twinkle!"], difficulty: "easy" },
    { q: "What is the name of our planet?", a: "earth", hints: ["We live on it!", "Third from the Sun!"], difficulty: "easy" },
    { q: "What shape is the Moon?", a: "circle", hints: ["Round like a ball!", "Sometimes it's round!"], difficulty: "easy" },
    { q: "What do astronauts wear on their heads?", a: "helmet", hints: ["To breathe in space!", "Space helmet!"], difficulty: "easy" },
    { q: "What do we see during the day?", a: "sun", hints: ["Gives us light!", "Bright and warm!"], difficulty: "easy" },
    { q: "How many legs does an astronaut have?", a: "2", hints: ["Same as us!", "People have 2 legs!"], difficulty: "easy" },
    { q: "What do rockets fly in?", a: "space", hints: ["Big and dark!", "Stars are in space!"], difficulty: "easy" },
    { q: "What is the Sun?", a: "star", hints: ["Big ball of fire!", "A star!"], difficulty: "easy" },
    { q: "What do we call someone who goes to space?", a: "astronaut", hints: ["Like Neil Armstrong!", "Space explorer!"], difficulty: "easy" },
    { q: "What do planets go around?", a: "sun", hints: ["Hot and bright!", "Center of solar system!"], difficulty: "easy" },
    { q: "What is the biggest planet?", a: "jupiter", hints: ["Has a big red spot!", "Largest planet!"], difficulty: "easy" },
    { q: "What has craters on it?", a: "moon", hints: ["We see it at night!", "The Moon!"], difficulty: "easy" },
    { q: "How many planets in our solar system?", a: "8", hints: ["Count them!", "Eight planets!"], difficulty: "easy" },
    { q: "What is the closest planet to the Sun?", a: "mercury", hints: ["Very hot!", "First planet!"], difficulty: "easy" },
    { q: "What do we see that is round at night?", a: "moon", hints: ["Comes out at night!", "Our Moon!"], difficulty: "easy" },
    { q: "What planet is known for rings?", a: "saturn", hints: ["Beautiful rings!", "Saturn has rings!"], difficulty: "medium" },
    { q: "What is the red planet?", a: "mars", hints: ["Fourth planet!", "Mars is red!"], difficulty: "medium" },
    { q: "What do we call a group of stars?", a: "constellation", hints: ["Like pictures!", "Stars form shapes!"], difficulty: "medium" },
    { q: "What is the hottest planet?", a: "venus", hints: ["Very hot!", "Venus is hot!"], difficulty: "medium" },
    { q: "What do comets have?", a: "tail", hints: ["Long and bright!", "Comets have tails!"], difficulty: "hard" },
    { q: "What is the largest moon in our solar system?", a: "ganymede", hints: ["Jupiter's moon!", "Ganymede is big!"], difficulty: "hard" },
    { q: "What is the Kuiper Belt?", a: "icy objects", hints: ["Beyond Neptune!", "Cold and icy!"], difficulty: "hard" },
    { q: "What planet rotates backwards?", a: "venus", hints: ["Spins opposite!", "Venus rotates backwards!"], difficulty: "hard" },
    { q: "What is a black hole?", a: "collapsed star", hints: ["Very dense!", "Stars collapse!"], difficulty: "hard" }
  ],
  science: [
    { q: "What do plants need to grow?", a: "water", hints: ["Give plants this daily!", "Water helps plants grow!"], difficulty: "easy" },
    { q: "What is it when it's cloudy and rainy?", a: "cloudy", hints: ["Grey sky!", "Sometimes it's cloudy!"], difficulty: "easy" },
    { q: "What do we need to see?", a: "eyes", hints: ["Two of them!", "We see with eyes!"], difficulty: "easy" },
    { q: "What is one state of water?", a: "ice", hints: ["Cold and solid!", "Solid water is ice!"], difficulty: "easy" },
    { q: "What planet do we live on?", a: "earth", hints: ["Blue and green!", "Our home!"], difficulty: "easy" },
    { q: "What makes a rainbow?", a: "rain", hints: ["Colors after rain!", "Rainbow comes after rain!"], difficulty: "easy" },
    { q: "What do bees make from flowers?", a: "honey", hints: ["Sweet and yellow!", "Bees make honey!"], difficulty: "easy" },
    { q: "What are parts of a plant?", a: "roots", hints: ["Under the ground!", "Roots, stem, leaves!"], difficulty: "easy" },
    { q: "What do we use to hear?", a: "ears", hints: ["Two of them!", "We hear with ears!"], difficulty: "easy" },
    { q: "What is the weather when sun shines bright?", a: "sunny", hints: ["Hot and bright!", "Clear sunny day!"], difficulty: "easy" },
    { q: "Why do leaves fall in autumn?", a: "fall", hints: ["It's that season!", "Leaves fall off!"], difficulty: "easy" },
    { q: "What do caterpillars become?", a: "butterfly", hints: ["Beautiful wings!", "It transforms!"], difficulty: "easy" },
    { q: "What is it when it's super hot?", a: "hot", hints: ["Very warm!", "Summer is hot!"], difficulty: "easy" },
    { q: "What do we breathe with?", a: "lungs", hints: ["Inside our chest!", "We breathe with lungs!"], difficulty: "easy" },
    { q: "What does a seed grow into?", a: "plant", hints: ["With water and sun!", "A baby plant!"], difficulty: "easy" },
    { q: "What is evaporation?", a: "water to gas", hints: ["Liquid to vapor!", "Water evaporates!"], difficulty: "medium" },
    { q: "What do magnets attract?", a: "iron", hints: ["Metal objects!", "Magnets pull iron!"], difficulty: "medium" },
    { q: "What is photosynthesis?", a: "make food", hints: ["Plants make food!", "Using sun and water!"], difficulty: "medium" },
    { q: "What is the boiling point of water?", a: "100 degrees", hints: ["Hot temperature!", "Water boils at 100°C!"], difficulty: "medium" },
    { q: "What is the skeleton?", a: "bones", hints: ["Supports body!", "Bones make skeleton!"], difficulty: "hard" },
    { q: "What is the chemical symbol for water?", a: "h2o", hints: ["Two H and O!", "H2O!"], difficulty: "hard" },
    { q: "What is Newton's first law?", a: "inertia", hints: ["Objects stay still!", "Law of inertia!"], difficulty: "hard" },
    { q: "What is the pH of water?", a: "7", hints: ["Neutral!", "Water is neutral!"], difficulty: "hard" },
    { q: "What is the speed of light?", a: "300000 km/s", hints: ["Very fast!", "Light is fast!"], difficulty: "hard" }
  ],
  reading: [
    { q: "What letter does 'Apple' start with?", a: "A", hints: ["It's the first letter!", "A for Apple!"], difficulty: "easy" },
    { q: "What letter does 'Ball' start with?", a: "B", hints: ["It's the first letter!", "B for Ball!"], difficulty: "easy" },
    { q: "How many letters are in 'cat'?", a: "3", hints: ["Count: c-a-t!", "Three letters!"], difficulty: "easy" },
    { q: "What letter does 'Dog' start with?", a: "D", hints: ["It's the first letter!", "D for Dog!"], difficulty: "easy" },
    { q: "What letter does 'Elephant' start with?", a: "E", hints: ["Long word!", "E for Elephant!"], difficulty: "easy" },
    { q: "What is the opposite of 'big'?", a: "small", hints: ["Little, tiny!", "Small is the opposite!"], difficulty: "easy" },
    { q: "What letter does 'Fish' start with?", a: "F", hints: ["Swims in water!", "F for Fish!"], difficulty: "easy" },
    { q: "What letter does 'Goat' start with?", a: "G", hints: ["Farm animal!", "G for Goat!"], difficulty: "easy" },
    { q: "What is the opposite of 'up'?", a: "down", hints: ["The other way!", "Down is the opposite!"], difficulty: "easy" },
    { q: "How many letters in 'sun'?", a: "3", hints: ["Count: s-u-n!", "Three letters!"], difficulty: "easy" },
    { q: "What letter does 'Hat' start with?", a: "H", hints: ["Wear it on your head!", "H for Hat!"], difficulty: "easy" },
    { q: "What is the opposite of 'happy'?", a: "sad", hints: ["Not happy!", "Sad is the opposite!"], difficulty: "easy" },
    { q: "What letter does 'Ice' start with?", a: "I", hints: ["Cold stuff!", "I for Ice!"], difficulty: "easy" },
    { q: "How many letters in 'tree'?", a: "4", hints: ["Count: t-r-e-e!", "Four letters!"], difficulty: "easy" },
    { q: "What letter does 'Jump' start with?", a: "J", hints: ["Bounce high!", "J for Jump!"], difficulty: "easy" },
    { q: "What word rhymes with 'cat'?", a: "hat", hints: ["Sounds the same!", "Hat rhymes with cat!"], difficulty: "medium" },
    { q: "What is a synonym for 'happy'?", a: "joyful", hints: ["Means the same!", "Joyful means happy!"], difficulty: "medium" },
    { q: "How many syllables in 'elephant'?", a: "3", hints: ["El-e-phant!", "Three parts!"], difficulty: "medium" },
    { q: "What letter does 'Queen' start with?", a: "Q", hints: ["Silent U!", "Q for Queen!"], difficulty: "medium" },
    { q: "What is the plural of 'child'?", a: "children", hints: ["More than one!", "Children!"], difficulty: "hard" },
    { q: "What word means 'very big'?", a: "enormous", hints: ["Huge!", "Enormous means big!"], difficulty: "hard" },
    { q: "How many vowels in 'beautiful'?", a: "5", hints: ["A, e, i, o, u!", "Five vowels!"], difficulty: "hard" },
    { q: "What is an antonym for 'hot'?", a: "cold", hints: ["Opposite!", "Cold is opposite of hot!"], difficulty: "hard" },
    { q: "What word has 'ph' sound?", a: "phone", hints: ["Like F!", "Phone has ph!"], difficulty: "hard" }
  ],
  geography: [
    { q: "What do we call the water around land?", a: "ocean", hints: ["Very big water!", "The ocean!"] , difficulty: "easy"},
    { q: "What is the name of our country?", a: "india", hints: ["Where we live!", "India!"], difficulty: "easy" },
    { q: "What do trees grow from?", a: "seeds", hints: ["Under the ground!", "Seeds grow into trees!"], difficulty: "easy" },
    { q: "What is a very hot desert?", a: "thar", hints: ["In India!", "The Thar Desert!"], difficulty: "easy" },
    { q: "What do we call the place with sand and water?", a: "beach", hints: ["Where waves crash!", "Fun at the beach!"], difficulty: "easy" },
    { q: "What is the biggest ocean?", a: "pacific", hints: ["Very very big!", "Pacific Ocean!"], difficulty: "easy" },
    { q: "What do we breathe?", a: "air", hints: ["We can't see it!", "Air all around us!"], difficulty: "easy" },
    { q: "What continent has penguins?", a: "antarctica", hints: ["Very cold!", "Antarctica!"], difficulty: "easy" },
    { q: "What planet do we live on?", a: "earth", hints: ["Blue and green!", "Our home!"], difficulty: "easy" },
    { q: "What is a river of melted ice?", a: "stream", hints: ["Small flowing water!", "A stream!"], difficulty: "easy" },
    { q: "What do we call a forest full of trees?", a: "jungle", hints: ["Wild animals live here!", "Dense forest!"], difficulty: "easy" },
    { q: "What is the biggest continent?", a: "asia", hints: ["Largest land!", "Asia!"], difficulty: "easy" },
    { q: "What is snow made of?", a: "water", hints: ["Cold and white!", "Snow is frozen water!"], difficulty: "easy" },
    { q: "What do we call water that falls from clouds?", a: "rain", hints: ["Wet falling water!", "Rain falls from clouds!"], difficulty: "easy" },
    { q: "What is the hottest planet?", a: "mercury", hints: ["Closest to Sun!", "Mercury!"], difficulty: "easy" },
    { q: "What is the capital of India?", a: "delhi", hints: ["Big city!", "Delhi is capital!"], difficulty: "medium" },
    { q: "What is the longest river?", a: "nile", hints: ["In Africa!", "Nile is long!"], difficulty: "medium" },
    { q: "What is the highest mountain?", a: "everest", hints: ["Very tall!", "Mount Everest!"], difficulty: "medium" },
    { q: "What ocean is near India?", a: "indian", hints: ["Named after us!", "Indian Ocean!"], difficulty: "medium" },
    { q: "What is the smallest continent?", a: "australia", hints: ["Island continent!", "Australia!"], difficulty: "hard" },
    { q: "What is the deepest ocean?", a: "pacific", hints: ["Mariana Trench!", "Pacific is deep!"], difficulty: "hard" },
    { q: "What country has the most people?", a: "china", hints: ["Big population!", "China!"], difficulty: "hard" },
    { q: "What is the equator?", a: "imaginary line", hints: ["Around Earth!", "Equator divides Earth!"], difficulty: "hard" },
    { q: "What is a peninsula?", a: "land surrounded by water", hints: ["Three sides water!", "Peninsula!"], difficulty: "hard" }
  ]
};

// ============ UTILITIES ============

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ============ QUESTION GENERATION ============

function generateQuestions(settings = {}) {
  const { difficulty = 'easy', selectedTopics = ['math', 'animals', 'birds', 'space', 'science', 'reading', 'geography'], questionCount = 10 } = settings;
  
  const questions = [];
  
  // Math questions
  if (selectedTopics.includes('math')) {
    const mathDifficulty = QUESTIONS.math[difficulty] || QUESTIONS.math.easy;
    const mathTypes = Object.keys(mathDifficulty);
    const numMathPerType = Math.max(1, Math.floor((questionCount * 0.4) / mathTypes.length)); // 40% math
    
    for (const type of mathTypes) {
      const typeQuestions = shuffle(mathDifficulty[type]).slice(0, numMathPerType);
      questions.push(...typeQuestions.map(q => ({ ...q, topic: 'math', type })));
    }
  }
  
  // Other topics
  const otherTopics = selectedTopics.filter(t => t !== 'math');
  const numPerTopic = Math.max(1, Math.floor((questionCount * 0.6) / otherTopics.length)); // 60% other
  
  for (const topic of otherTopics) {
    if (QUESTIONS[topic]) {
      const topicQuestions = QUESTIONS[topic].filter(q => q.difficulty === difficulty);
      if (topicQuestions.length > 0) {
        const selected = shuffle(topicQuestions).slice(0, numPerTopic);
        questions.push(...selected.map(q => ({ ...q, topic })));
      }
    }
  }

  // Fill remaining slots if there are not enough questions due to topic or type counts
  const usedKeys = new Set(questions.map(q => `${q.topic}::${q.q}`));
  const remaining = questionCount - questions.length;
  if (remaining > 0) {
    const extraPool = [];
    for (const topic of selectedTopics) {
      if (topic === 'math') {
        const mathDifficulty = QUESTIONS.math[difficulty] || QUESTIONS.math.easy;
        for (const type of Object.keys(mathDifficulty)) {
          for (const q of mathDifficulty[type]) {
            const key = `math::${q.q}`;
            if (!usedKeys.has(key)) {
              extraPool.push({ ...q, topic: 'math', type });
            }
          }
        }
      } else if (QUESTIONS[topic]) {
        for (const q of QUESTIONS[topic].filter(item => item.difficulty === difficulty)) {
          const key = `${topic}::${q.q}`;
          if (!usedKeys.has(key)) {
            extraPool.push({ ...q, topic });
          }
        }
      }
    }

    const extraSelected = shuffle(extraPool).slice(0, remaining);
    questions.push(...extraSelected);
  }

  return shuffle(questions).slice(0, questionCount);
}

// Serve static files
function serveFile(res, filePath, contentType) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

// Parse PUT/POST body
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

// Create default progress
function getDefaultProgress() {
  return {
    childName: "Shikha",
    currentLevel: 1,
    totalStars: 0,
    dailyStreak: 0,
    lastPlayDate: null,
    history: [],
    settings: {
      difficulty: "easy",
      questionCount: 10,
      selectedTopics: ["math", "animals", "birds", "space", "science", "reading", "geography"]
    },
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

// Create default daily questions
function getDefaultDailyQuestions() {
  return { date: null, questions: [] };
}

const server = http.createServer(async (req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }
  
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = url.pathname;
  
  try {
    // GET / - Quiz UI
    if (req.method === 'GET' && (pathname === '/' || pathname === '/index.html')) {
      serveFile(res, path.join(__dirname, 'quiz-ui.html'), 'text/html');
      return;
    }
    
    // GET /progress.json
    if (req.method === 'GET' && pathname === '/progress.json') {
      if (fs.existsSync(PROGRESS_FILE)) {
        serveFile(res, PROGRESS_FILE, 'application/json');
      } else {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(getDefaultProgress()));
      }
      return;
    }
    
    // GET /questions.json - Serve the question bank
    if (req.method === 'GET' && pathname === '/questions.json') {
      const questionsFile = path.join(__dirname, 'questions.json');
      if (fs.existsSync(questionsFile)) {
        serveFile(res, questionsFile, 'application/json');
      } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Questions file not found' }));
      }
      return;
    }
    
    // GET /daily-questions.json
    if (req.method === 'GET' && pathname === '/daily-questions.json') {
      try {
        let settings = { difficulty: 'easy', questionCount: 10, selectedTopics: ['math', 'animals', 'birds', 'space', 'science', 'reading', 'geography'] };
        
        // Load settings from progress
        if (fs.existsSync(PROGRESS_FILE)) {
          const progress = JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf8'));
          if (progress.settings) {
            settings = progress.settings;
          }
        }
        
        // Generate questions based on settings
        const questions = generateQuestions(settings);
        
        const data = {
          date: new Date().toISOString().split('T')[0],
          questions: questions
        };
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(data));
      } catch (error) {
        console.error('Error generating questions:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Failed to generate questions' }));
      }
      return;
    }
    
    // PUT /progress.json
    if (req.method === 'PUT' && pathname === '/progress.json') {
      const body = await parseBody(req);
      fs.writeFileSync(PROGRESS_FILE, JSON.stringify(body, null, 2));
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true }));
      return;
    }
    
    // PUT /daily-questions.json
    if (req.method === 'PUT' && pathname === '/daily-questions.json') {
      const body = await parseBody(req);
      fs.writeFileSync(QUESTIONS_FILE, JSON.stringify(body, null, 2));
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true }));
      return;
    }

    // GET /api/generate-questions - Generate questions using Ollama
    if (req.method === 'GET' && pathname === '/api/generate-questions') {
      try {
        const url = new URL(req.url, `http://${req.headers.host}`);
        const topic = url.searchParams.get('topic') || 'math';
        const difficulty = url.searchParams.get('difficulty') || 'easy';
        const count = parseInt(url.searchParams.get('count') || '2');

        console.log(`🤖 Generating questions via Ollama for topic: ${topic}, difficulty: ${difficulty}`);
        
        const ollamaQuestions = await generateQuestionsWithOllama(topic, difficulty, count);
        
        if (ollamaQuestions.length === 0) {
          console.warn(`⚠️  Ollama generation failed for ${topic}, returning empty array`);
        } else {
          console.log(`✅ Generated ${ollamaQuestions.length} questions via Ollama`);
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: true,
          source: ollamaQuestions.length > 0 ? 'ollama' : 'failed',
          questions: ollamaQuestions,
          generatedAt: new Date().toISOString()
        }));
      } catch (error) {
        console.error('Error in /api/generate-questions:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ 
          success: false, 
          error: error.message,
          message: 'Failed to generate questions. Make sure Ollama is running on port 11434.'
        }));
      }
      return;
    }

    // GET /api/ollama-status - Check if Ollama is running
    if (req.method === 'GET' && pathname === '/api/ollama-status') {
      try {
        const response = await callOllama('test');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ 
          ollamaAvailable: true, 
          model: OLLAMA_MODEL,
          message: 'Ollama is running and responding'
        }));
      } catch (error) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ 
          ollamaAvailable: false,
          model: OLLAMA_MODEL,
          error: error.message,
          message: 'Ollama is not available. Make sure it\'s running on port 11434'
        }));
      }
      return;
    }
    
    // 404
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
    
  } catch (error) {
    console.error('Server error:', error);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: error.message }));
  }
});

server.listen(PORT, () => {
  console.log(`
🌟 Shikha's Learning Buddy - Quiz UI Server 🌟

Server running at: http://localhost:${PORT}

Open this URL in your browser to start the quiz!

Press Ctrl+C to stop the server.
  `);
});
