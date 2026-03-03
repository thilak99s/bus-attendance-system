const express = require('express');
const cors = require('cors');
require('dotenv').config();
const busRoutes = require('./routes/busRoutes');
const authRoutes = require('./routes/authRoutes');
const logRoutes = require('./routes/logRoutes');
const pool = require('./config/database');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Routes
app.use('/api/bus', busRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/logs', logRoutes);

// Initialize database schema if necessary
const fs = require('fs');
const path = require('path');
async function initDatabase() {
  try {
    const sqlPath = path.join(__dirname, '../../database/schema.sql');
    if (!fs.existsSync(sqlPath)) {
      console.warn('⚠️ schema.sql not found, skipping initialization');
      return;
    }

    const sql = fs.readFileSync(sqlPath, 'utf8');

    // attempt to get connection, skip if credentials missing
    let connection;
    try {
      connection = await pool.getConnection();
    } catch (connErr) {
      console.warn('⚠️ Could not connect to database, check .env settings:', connErr.message);
      return;
    }

    // split statements by semicolon and execute
    const statements = sql
      .split(/;\s*\n/)
      .map(s => s.trim())
      .filter(s => s.length > 0);

    for (const stmt of statements) {
      await connection.query(stmt);
    }
    connection.release();
    console.log('✅ Database schema initialized or verified');
  } catch (err) {
    console.error('Error initializing database schema:', err);
  }
}

// call initDatabase before starting server
initDatabase();

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date() });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
