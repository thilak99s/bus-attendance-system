/**
 * System Diagnostic Report
 * Checks what's installed and what's needed
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.clear();
console.log('═══════════════════════════════════════════');
console.log('🔍 BUS ATTENDANCE SYSTEM - DIAGNOSTIC REPORT');
console.log('═══════════════════════════════════════════\n');

// Check 1: Node.js
console.log('1️⃣  NODE.JS');
try {
  const nodeVersion = execSync('node --version').toString().trim();
  console.log(`   ✅ Installed: ${nodeVersion}\n`);
} catch {
  console.log('   ❌ Not found\n');
}

// Check 2: NPM
console.log('2️⃣  NPM');
try {
  const npmVersion = execSync('npm --version').toString().trim();
  console.log(`   ✅ Installed: v${npmVersion}\n`);
} catch {
  console.log('   ❌ Not found\n');
}

// Check 3: Project folders
console.log('3️⃣  PROJECT STRUCTURE');
const folders = [
  'backend',
  'mobile_app',
  'admin_dashboard',
  'database',
  'docs'
];

folders.forEach(folder => {
  const folderPath = path.join(__dirname, '..', folder);
  if (fs.existsSync(folderPath)) {
    console.log(`   ✅ ${folder}/`);
  } else {
    console.log(`   ❌ ${folder}/ (missing)`);
  }
});
console.log('');

// Check 4: Backend setup
console.log('4️⃣  BACKEND');
const backendPath = path.join(__dirname, '..', 'backend', 'node_modules');
if (fs.existsSync(backendPath)) {
  console.log('   ✅ Dependencies installed\n');
} else {
  console.log('   ⚠️  Dependencies NOT installed');
  console.log('   → Run: cd backend && npm install\n');
}

// Check 5: Backend running
console.log('5️⃣  BACKEND SERVER (PORT 5000)');
try {
  const http = require('http');
  const req = http.request('http://localhost:5000/api/health', (res) => {
    if (res.statusCode === 200) {
      console.log('   ✅ Running\n');
    } else {
      console.log('   ⚠️  Responding but not healthy\n');
    }
  });
  req.on('error', () => {
    console.log('   ❌ Not running');
    console.log('   → Run: cd backend && npm run dev\n');
  });
  req.end();
} catch {
  console.log('   ❌ Not running\n');
}

// Check 6: MySQL/Database
console.log('6️⃣  MYSQL DATABASE');
console.log('   Checking common locations...\n');

const mysqlPaths = [
  'C:\\xampp\\mysql\\bin\\mysql.exe',
  'C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin\\mysql.exe',
  'C:\\Program Files (x86)\\MySQL\\MySQL Server 5.7\\bin\\mysql.exe'
];

let mysqlFound = false;
mysqlPaths.forEach(mysqlPath => {
  if (fs.existsSync(mysqlPath)) {
    console.log(`   ✅ Found: ${mysqlPath}\n`);
    mysqlFound = true;
  }
});

if (!mysqlFound) {
  console.log('   ❌ MySQL not found in standard locations');
  console.log('   💡 Next step: Install XAMPP or MySQL\n');
}
//provide me qr for the busses where each
// Check 7: .env file
console.log('7️⃣  BACKEND CONFIGURATION (.env)');
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  const dbPass = envContent.match(/DB_PASSWORD=(.*)/) ?  envContent.match(/DB_PASSWORD=(.*)/)[1] : '';
  
  console.log('   ✅ .env file exists');
  console.log(`   DB_PASSWORD: ${dbPass ? '***' : '(empty)'}\n`);
} else {
  console.log('   ❌ .env not found');
  console.log('   → Copy: cp .env.example .env\n');
}

// Check 8: Admin Dashboard
console.log('8️⃣  ADMIN DASHBOARD');
const dashboardPath = path.join(__dirname, '..', 'admin_dashboard', 'node_modules');
if (fs.existsSync(dashboardPath)) {
  console.log('   ✅ Dependencies installed\n');
} else {
  console.log('   ⚠️  Dependencies NOT installed\n');
}

// Summary
console.log('═══════════════════════════════════════════');
console.log('📋 ACTION ITEMS   ');
console.log('═══════════════════════════════════════════\n');

console.log('If MySQL is NOT found, follow these steps:\n');
console.log('OPTION A: Install XAMPP (Easiest)');
console.log('  1. Download: https://www.apachefriends.org/');
console.log('  2. Install to: C:\\xampp');
console.log('  3. Run: C:\\xampp\\xampp-control.exe');
console.log('  4. Click "Start" next to MySQL\n');

console.log('OPTION B: Use Alternative Database (No MySQL needed)');
console.log('  Tell me and I\'ll set up SQLite instead\n');

console.log('═══════════════════════════════════════════\n');
