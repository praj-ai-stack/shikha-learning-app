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
    
    // GET /daily-questions.json
    if (req.method === 'GET' && pathname === '/daily-questions.json') {
      if (fs.existsSync(QUESTIONS_FILE)) {
        serveFile(res, QUESTIONS_FILE, 'application/json');
      } else {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(getDefaultDailyQuestions()));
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
