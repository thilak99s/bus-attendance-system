/**
 * File-Based JSON Database Setup
 * Perfect for development - no server needed!
 */

const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'database.json');

const INITIAL_DATA = {
  buses: [
    { bus_id: 1, bus_number: 'BUS001', driver_name: 'Rajesh Kumar', route: 'Route A - Main Campus', qr_code: null, status: 'ACTIVE', created_at: new Date().toISOString() },
    { bus_id: 2, bus_number: 'BUS002', driver_name: 'Priya Singh', route: 'Route B - North Campus', qr_code: null, status: 'ACTIVE', created_at: new Date().toISOString() },
    { bus_id: 3, bus_number: 'BUS003', driver_name: 'Arjun Patel', route: 'Route C - South Campus', qr_code: null, status: 'ACTIVE', created_at: new Date().toISOString() },
    { bus_id: 4, bus_number: 'BUS004', driver_name: 'Divya Menon', route: 'Route D - East Gate', qr_code: null, status: 'ACTIVE', created_at: new Date().toISOString() },
    { bus_id: 5, bus_number: 'BUS005', driver_name: 'Vikram Sharma', route: 'Route E - West Gate', qr_code: null, status: 'ACTIVE', created_at: new Date().toISOString() }
  ],
  security_staff: [
    { security_id: 1, username: 'security', password: '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', email: 'security@test.com', gate_id: 'GATE1', role: 'ADMIN', is_active: true, created_at: new Date().toISOString() }
  ],
  gates: [
    { gate_id: 1, gate_name: 'Main Gate', location: 'Main Entrance', is_active: true, created_at: new Date().toISOString() },
    { gate_id: 2, gate_name: 'North Gate', location: 'North Entrance', is_active: true, created_at: new Date().toISOString() },
    { gate_id: 3, gate_name: 'South Gate', location: 'South Entrance', is_active: true, created_at: new Date().toISOString() }
  ]
};

async function setupDatabase() {
  console.clear();
  console.log('═══════════════════════════════════════════');
  console.log('📁 FILE-BASED DATABASE SETUP');
  console.log('═══════════════════════════════════════════\n');

  try {
    if (fs.existsSync(DB_FILE)) {
      console.log(`✅ Database file already exists`);
      const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      
      console.log('\n📊 Existing Data:');
      console.log(`   • Buses: ${data.buses.length}`);
      console.log(`   • Security Staff: ${data.security_staff.length}`);
      console.log(`   • Bus Logs: ${data.bus_logs.length}`);
      console.log(`   • Gates: ${data.gates.length}`);
      
    } else {
      console.log(`🔄 Creating database file at: ${DB_FILE}`);
      fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DATA, null, 2));
      
      console.log('\n📊 Initialized With:');
      console.log(`   ✓ Buses: ${INITIAL_DATA.buses.length}`);
      console.log(`   ✓ Security Staff: ${INITIAL_DATA.security_staff.length}`);
      console.log(`   ✓ Bus Logs: ${INITIAL_DATA.bus_logs.length}`);
      console.log(`   ✓ Gates: ${INITIAL_DATA.gates.length}`);
    }

    console.log('\n✅ Database Setup Complete!\n');
    console.log('🚀 To start the server:');
    console.log('   npm run dev\n');
    console.log('📡 Features Available:');
    console.log('   ✓ Authentication (Login/Register)');
    console.log('   ✓ Bus Management (Create, View, Generate QR)');
    console.log('   ✓ Entry/Exit Logging');
    console.log('   ✓ Admin Dashboard');
    console.log('   ✓ Mobile App (Flutter)');
    console.log('\n═══════════════════════════════════════════\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

setupDatabase();
