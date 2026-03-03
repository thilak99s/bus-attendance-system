# ⚡ Manual MySQL Installation & Setup

Your system doesn't have MySQL running. Follow these steps to install and connect:

---

## Option 1: Quick Setup with XAMPP (Easiest)

### Step 1: Download & Install XAMPP
- Download from: https://www.apachefriends.org/download.html
- Choose **XAMPP for Windows**
- Install to `C:\xampp`

### Step 2: Start MySQL
1. Open XAMPP Control Panel: `C:\xampp\xampp-control.exe`
2. Click **Start** next to MySQL

You should see:
```
[Apache] [MySQL] [FileZilla] [Mercury]
  ✓       ✓        ✗         ✗
```

### Step 3: Run Database Setup
```powershell
cd "c:\Users\thila\Desktop\bus attendence system\backend"
node setup-db-auto.js
```

---

## Option 2: Manual SQL Import with XAMPP PhpMyAdmin

### Step 1: Open PhpMyAdmin
1. Start XAMPP (MySQL running)
2. Go to: http://localhost/phpmyadmin
3. Login (usually no password needed)

### Step 2: Import Schema
1. Click **New** (left sidebar)
2. Database name: `bus_attendance`
3. Collation: `utf8mb4_unicode_ci`
4. Click **Create**
5. Click **Import** tab at top
6. Choose file: `C:\Users\thila\Desktop\bus attendence system\database\schema.sql`
7. Click **Go** button

---

## Option 3: Command Line (If You Already Have MySQL)

### Step 1: Update .env File
Open `backend\.env` and enter your credentials:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=bus_attendance
```

### Step 2: Run Setup
```powershell
cd "c:\Users\thila\Desktop\bus attendence system\backend"
node setup-db-auto.js
```

---

## Option 4: Direct MySQL Commands

If MySQL is installed and running:

```bash
# Connect to MySQL
mysql -u root -p

# In MySQL prompt, paste:
CREATE DATABASE bus_attendance;
USE bus_attendance;
SOURCE C:/Users/thila/Desktop/bus attendence system/database/schema.sql;

# Verify
SHOW TABLES;
SELECT COUNT(*) FROM buses;
```

---

## Verify Setup is Complete

Once tables are created, run test:

```powershell
cd "c:\Users\thila\Desktop\bus attendence system\backend"
node setup-db-auto.js
```

✅ Success should show:
```
✅ Connected using: XAMPP/WAMP (no password)
✅ Database created/verified
✅ Schema executed successfully
📊 Database Tables Created:
   ✓ buses
   ✓ security_staff
   ✓ bus_logs
   ✓ gates
```

---

## Next Steps After MySQL is Ready

```powershell
# Start backend
cd backend
npm run dev

# In another terminal, start dashboard
cd admin_dashboard
npm install
npm start

# Test API
curl http://localhost:5000/api/health
```

---

## Stuck?

**If XAMPP won't start MySQL:**
- Port 3306 might be in use: `netstat -ano | findstr :3306`
- Try changing port in `backend\.env`: `DB_PORT=3307`

**If password error in PhpMyAdmin:**
- XAMPP default = no password
- Leave password blank in .env

**If it's still not working:**
- Provide the error message and I'll troubleshoot further

---
