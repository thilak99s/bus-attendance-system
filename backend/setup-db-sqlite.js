/**
 * SQLite Database Setup (No MySQL Server Required)
 * This creates a local SQLite database instantly
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'bus_attendance.db');

// SQL Schema for SQLite
const SCHEMA = `
-- Buses Table
CREATE TABLE IF NOT EXISTS buses (
  bus_id INTEGER PRIMARY KEY AUTOINCREMENT,
  bus_number TEXT UNIQUE NOT NULL,
  driver_name TEXT NOT NULL,
  route TEXT NOT NULL,
  qr_code LONGTEXT,
  status TEXT DEFAULT 'ACTIVE',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Security Staff Table
CREATE TABLE IF NOT EXISTS security_staff (
  security_id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  gate_id TEXT,
  role TEXT DEFAULT 'STAFF',
  is_active BOOLEAN DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Bus Logs Table
CREATE TABLE IF NOT EXISTS bus_logs (
  log_id INTEGER PRIMARY KEY AUTOINCREMENT,
  bus_id INTEGER NOT NULL,
  security_id INTEGER,
  gate_id TEXT,
  entry_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  exit_time DATETIME,
  status TEXT DEFAULT 'ENTRY',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (bus_id) REFERENCES buses(bus_id),
  FOREIGN KEY (security_id) REFERENCES security_staff(security_id)
);

-- Gates Table
CREATE TABLE IF NOT EXISTS gates (
  gate_id INTEGER PRIMARY KEY AUTOINCREMENT,
  gate_name TEXT NOT NULL,
  location TEXT,
  is_active BOOLEAN DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Insert Sample Buses
INSERT OR IGNORE INTO buses (bus_number, driver_name, route) VALUES
('BUS001', 'Rajesh Kumar', 'Route A - Main Campus'),
('BUS002', 'Priya Singh', 'Route B - North Campus'),
('BUS003', 'Arjun Patel', 'Route C - South Campus'),
('BUS004', 'Divya Menon', 'Route D - East Gate'),
('BUS005', 'Vikram Sharma', 'Route E - West Gate');

-- Insert Sample Gates
INSERT OR IGNORE INTO gates (gate_name, location) VALUES
('Main Gate', 'Main Entrance'),
('North Gate', 'North Entrance'),
('South Gate', 'South Entrance');

-- Insert Sample Security Staff
INSERT OR IGNORE INTO security_staff (username, password, email, gate_id, role) VALUES
('security01', '\$2b\$10\$dummy', 'security01@college.edu', 'GATE1', 'STAFF'),
('security02', '\$2b\$10\$dummy', 'security02@college.edu', 'GATE2', 'STAFF'),
('admin01', '\$2b\$10\$dummy', 'admin@college.edu', null, 'ADMIN');
`;

function setupDatabase() {
  // Check if database already exists
  const dbExists = fs.existsSync(DB_PATH);

  const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
      console.error('❌ Error opening database:', err.message);
      process.exit(1);
    }

    console.log(`✅ SQLite Database: ${DB_PATH}`);

    if (dbExists) {
      console.log('✅ Database already exists');
      verifyData(db);
    } else {
      console.log('🔄 Creating schema...');
      
      // Split schema into individual statements
      const statements = SCHEMA
        .split(';')
        .map(stmt => stmt.trim())
        .filter(stmt => stmt.length > 0);

      let completed = 0;

      statements.forEach((statement, index) => {
        db.run(statement, (err) => {
          if (err) {
            console.error(`❌ Error in statement ${index + 1}:`, err.message);
          }
          completed++;
          
          if (completed === statements.length) {
            console.log('✅ Schema created successfully');
            verifyData(db);
          }
        });
      });
    }
  });
}

function verifyData(db) {
  console.log('\n📊 Database Contents:\n');

  const queries = [
    { name: 'Buses', sql: 'SELECT COUNT(*) as count FROM buses' },
    { name: 'Security Staff', sql: 'SELECT COUNT(*) as count FROM security_staff' },
    { name: 'Bus Logs', sql: 'SELECT COUNT(*) as count FROM bus_logs' },
    { name: 'Gates', sql: 'SELECT COUNT(*) as count FROM gates' }
  ];

  let completed = 0;

  queries.forEach(query => {
    db.get(query.sql, (err, row) => {
      if (err) {
        console.error(`❌ ${query.name}:`, err.message);
      } else {
        console.log(`   ✓ ${query.name}: ${row.count}`);
      }

      completed++;
      if (completed === queries.length) {
        console.log('\n✅ SQLite Database Setup Complete!\n');
        console.log('✨ To use this database:');
        console.log('   1. Change backend to SQLite (see instructions)');
        console.log('   2. OR continue with MySQL if you install it\n');
        db.close();
      }
    });
  });
}

setupDatabase();
