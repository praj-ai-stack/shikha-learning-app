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
  
  return shuffle(questions).slice(0, questionCount);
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
