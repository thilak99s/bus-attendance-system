/**
 * Database Setup Script
 * Run this to initialize the database with schema
 * Usage: node setup-db.js
 */

const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = process.env.DB_PORT || 3306;
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'bus_attendance';

async function setupDatabase() {
  let connection;
  
  try {
    console.log('🔄 Connecting to MySQL server...');
    
    // Connect without specifying database first
    connection = await mysql.createConnection({
      host: DB_HOST,
      port: DB_PORT,
      user: DB_USER,
      password: DB_PASSWORD,
      multipleStatements: true
    });
    
    console.log('✅ Connected to MySQL server');
    
    // Create database if it doesn't exist
    console.log(`🔄 Creating database "${DB_NAME}" if not exists...`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``);
    console.log(`✅ Database "${DB_NAME}" ready`);
    
    // Switch to the database
    await connection.changeUser({ database: DB_NAME });
    console.log(`🔄 Switched to database "${DB_NAME}"`);
    
    // Read schema file
    const schemaPath = path.join(__dirname, '../database/schema.sql');
    if (!fs.existsSync(schemaPath)) {
      throw new Error(`Schema file not found at ${schemaPath}`);
    }
    
    const schema = fs.readFileSync(schemaPath, 'utf8');
    console.log('🔄 Executing database schema...');
    
    // Execute schema
    await connection.query(schema);
    console.log('✅ Database schema executed successfully');
    
    // Verify tables
    const [tables] = await connection.query(
      "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ?",
      [DB_NAME]
    );
    
    console.log('\n📊 Created tables:');
    tables.forEach(table => {
      console.log(`   • ${table.TABLE_NAME}`);
    });
    
    // Check sample data
    const [busCount] = await connection.query('SELECT COUNT(*) as count FROM buses');
    const [logCount] = await connection.query('SELECT COUNT(*) as count FROM bus_logs');
    const [staffCount] = await connection.query('SELECT COUNT(*) as count FROM security_staff');
    
    console.log('\n📈 Data loaded:');
    console.log(`   • Buses: ${busCount[0].count}`);
    console.log(`   • Bus Logs: ${logCount[0].count}`);
    console.log(`   • Security Staff: ${staffCount[0].count}`);
    
    console.log('\n✅ Database setup complete!');
    
  } catch (error) {
    console.error('\n❌ Error setting up database:');
    console.error(error.message);
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('\n💡 Fix: Check your .env file credentials:');
      console.error(`   DB_USER=${DB_USER}`);
      console.error(`   DB_PASSWORD=${DB_PASSWORD || '(empty)'}`);
      console.error(`   DB_HOST=${DB_HOST}`);
    }
    
    if (error.code === 'PROTOCOL_CONNECTION_LOST') {
      console.error('\n💡 Fix: MySQL server is not running. Start MySQL first.');
    }
    
    process.exit(1);
    
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔌 Connection closed');
    }
  }
}

// Run setup
setupDatabase();
