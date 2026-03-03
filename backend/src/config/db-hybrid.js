/**
 * Hybrid Database Module
 * Tries MySQL first, falls back to JSON file-based database
 */

const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Try to load MySQL
let useMySQL = false;
let pool = null;

try {
  const mysql = require('mysql2/promise');
  
  const DB_HOST = process.env.DB_HOST || 'localhost';
  const DB_PORT = process.env.DB_PORT || 3306;
  const DB_USER = process.env.DB_USER || 'root';
  const DB_PASSWORD = process.env.DB_PASSWORD || '';
  const DB_NAME = process.env.DB_NAME || 'bus_attendance';

  // Test connection without throwing error
  mysql.createConnection({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME
  }).then(connection => {
    useMySQL = true;
    connection.end();
  }).catch(() => {
    useMySQL = false;
  });

} catch (err) {
  useMySQL = false;
}

// JSON Database Handler
class JSONDatabase {
  constructor() {
    this.dbFile = path.join(__dirname, 'database.json');
    this.data = this.load();
  }

  load() {
    if (fs.existsSync(this.dbFile)) {
      return JSON.parse(fs.readFileSync(this.dbFile, 'utf8'));
    }
    return {
      buses: [],
      security_staff: [],
      bus_logs: [],
      gates: []
    };
  }

  save() {
    fs.writeFileSync(this.dbFile, JSON.stringify(this.data, null, 2));
  }

  getConnection() {
    return this;
  }

  endConnection() {
    return Promise.resolve();
  }
}

// Export appropriate database
module.exports = {
  isMySQL: useMySQL,
  json: new JSONDatabase(),
  init: async function() {
    console.log(`\n📊 Using: ${useMySQL ? 'MySQL' : 'JSON File Database'}`);
    if (!useMySQL) {
      console.log(`📁 Database file: database.json`);
    }
    console.log('');
  }
};
