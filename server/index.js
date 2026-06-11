const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, '../data/leaflog.db');
const JWT_SECRET = process.env.JWT_SECRET || 'plant-secret-key';

// Ensure data directory exists
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new Database(DB_PATH);

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    is_premium INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS plants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    species TEXT,
    room TEXT,
    watering_frequency INTEGER, -- in days
    fertilizing_frequency INTEGER, -- in days
    repotting_frequency INTEGER, -- in days
    light_requirements TEXT,
    photo_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id)
  );

  CREATE TABLE IF NOT EXISTS care_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    plant_id INTEGER NOT NULL,
    action TEXT NOT NULL, -- watering, fertilizing, repotting
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (plant_id) REFERENCES plants (id)
  );
`);

app.use(cors());
app.use(express.json());

// Middleware for auth
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Auth Routes
app.post('/api/register', async (req, res) => {
  const { email, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const stmt = db.prepare('INSERT INTO users (email, password) VALUES (?, ?)');
    const result = stmt.run(email, hashedPassword);
    const token = jwt.sign({ id: result.lastInsertRowid, email }, JWT_SECRET);
    res.json({ token, user: { id: result.lastInsertRowid, email, is_premium: 0 } });
  } catch (err) {
    res.status(400).json({ error: 'Email already exists' });
  }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = jwt.sign({ id: user.id, email }, JWT_SECRET);
  res.json({ token, user: { id: user.id, email, is_premium: user.is_premium } });
});

// Plant Routes
app.get('/api/plants', authenticateToken, (req, res) => {
  const plants = db.prepare('SELECT * FROM plants WHERE user_id = ?').all(req.user.id);
  
  // For each plant, get last care dates
  const plantsWithStatus = plants.map(plant => {
    const lastWatering = db.prepare("SELECT timestamp FROM care_logs WHERE plant_id = ? AND action = 'watering' ORDER BY timestamp DESC LIMIT 1").get(plant.id);
    const lastFertilizing = db.prepare("SELECT timestamp FROM care_logs WHERE plant_id = ? AND action = 'fertilizing' ORDER BY timestamp DESC LIMIT 1").get(plant.id);
    const lastRepotting = db.prepare("SELECT timestamp FROM care_logs WHERE plant_id = ? AND action = 'repotting' ORDER BY timestamp DESC LIMIT 1").get(plant.id);
    
    return {
      ...plant,
      last_watering: lastWatering?.timestamp,
      last_fertilizing: lastFertilizing?.timestamp,
      last_repotting: lastRepotting?.timestamp
    };
  });
  
  res.json(plantsWithStatus);
});

app.post('/api/plants', authenticateToken, (req, res) => {
  const { name, species, room, watering_frequency, fertilizing_frequency, repotting_frequency, light_requirements, photo_url } = req.body;
  
  // Check free tier limit
  const user = db.prepare('SELECT is_premium FROM users WHERE id = ?').get(req.user.id);
  if (!user.is_premium) {
    const count = db.prepare('SELECT COUNT(*) as count FROM plants WHERE user_id = ?').get(req.user.id);
    if (count.count >= 5) {
      return res.status(403).json({ error: 'Free tier limit reached (max 5 plants)' });
    }
  }

  const stmt = db.prepare(`
    INSERT INTO plants (user_id, name, species, room, watering_frequency, fertilizing_frequency, repotting_frequency, light_requirements, photo_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    req.user.id, name, species, room, watering_frequency, fertilizing_frequency, repotting_frequency, light_requirements, photo_url
  );
  res.json({ id: result.lastInsertRowid });
});

app.get('/api/plants/:id', authenticateToken, (req, res) => {
  const plant = db.prepare('SELECT * FROM plants WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!plant) return res.status(404).send();
  
  const logs = db.prepare('SELECT * FROM care_logs WHERE plant_id = ? ORDER BY timestamp DESC').all(plant.id);
  res.json({ ...plant, logs });
});

app.put('/api/plants/:id', authenticateToken, (req, res) => {
  const { name, species, room, watering_frequency, fertilizing_frequency, repotting_frequency, light_requirements, photo_url } = req.body;
  const stmt = db.prepare(`
    UPDATE plants SET name = ?, species = ?, room = ?, watering_frequency = ?, fertilizing_frequency = ?, repotting_frequency = ?, light_requirements = ?, photo_url = ?
    WHERE id = ? AND user_id = ?
  `);
  stmt.run(name, species, room, watering_frequency, fertilizing_frequency, repotting_frequency, light_requirements, photo_url, req.params.id, req.user.id);
  res.json({ success: true });
});

app.delete('/api/plants/:id', authenticateToken, (req, res) => {
  db.prepare('DELETE FROM plants WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  db.prepare('DELETE FROM care_logs WHERE plant_id = ?').run(req.params.id);
  res.json({ success: true });
});

// Care Log Routes
app.post('/api/plants/:id/log', authenticateToken, (req, res) => {
  const { action } = req.body;
  const plant = db.prepare('SELECT id FROM plants WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!plant) return res.status(404).send();

  const stmt = db.prepare('INSERT INTO care_logs (plant_id, action) VALUES (?, ?)');
  stmt.run(req.params.id, action);
  res.json({ success: true });
});

// Serve frontend in production
app.use(express.static(path.join(__dirname, '../frontend/dist')));

// Catch-all for SPA
app.use((req, res) => {
  if (req.path.startsWith('/api')) return res.status(404).send();
  res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server listening on port ${PORT}`);
});
