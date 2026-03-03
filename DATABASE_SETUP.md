# 🚀 Database Connection Setup Guide

## Problem
The SQL schema file (`database/schema.sql`) is not attached/connected to MySQL because:
- MySQL credentials haven't been configured OR
- MySQL server is not running OR
- MySQL CLI is not in your system PATH

---

## Solution 1: Using Node Setup Script (Recommended)

### Step 1: Get Your MySQL Credentials
You need:
- **Username** (usually `root`)
- **Password** (the one you set during MySQL installation)
- **Host** (usually `localhost`)
- **Port** (usually `3306`)

### Step 2: Update `.env` File

Open `backend/.env` and fill in your credentials:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_actual_mysql_password_here
DB_NAME=bus_attendance
```

**Example:**
```env
DB_PASSWORD=mySecurePassword123
```

### Step 3: Run Setup Script

```powershell
cd "c:\Users\thila\Desktop\bus attendence system\backend"
node setup-db.js
```

You should see output like:
```
✅ Connected to MySQL server
✅ Database "bus_attendance" ready
✅ Database schema executed successfully
📊 Created tables:
   • buses
   • security_staff
   • bus_logs
   • gates
✅ Database setup complete!
```

---

## Solution 2: MySQL Workbench (GUI Alternative)

1. **Open MySQL Workbench**
2. Create a new connection with your credentials
3. Open file: `database/schema.sql`
4. Click **Execute** button

---

## Solution 3: phpMyAdmin (If Available)

1. Go to `http://localhost/phpmyadmin`
2. Login with your MySQL credentials
3. Click **Import** tab
4. Upload `database/schema.sql`
5. Click **Go**

---

## Solution 4: Manual - Find MySQL Installation

### For XAMPP:
```powershell
"C:\xampp\mysql\bin\mysql" -u root -p
```

### For WAMP:
```powershell
"C:\wamp64\bin\mysql\mysql8.0.1\bin\mysql" -u root -p
```

Then in MySQL prompt:
```sql
CREATE DATABASE bus_attendance;
USE bus_attendance;
SOURCE C:/Users/thila/Desktop/bus attendence system/database/schema.sql;
```

---

## Troubleshooting

### "Access denied for user 'root'"
- Check your password in `.env`
- Make sure you didn't add quotes around the password

### "Can't connect to MySQL server"
- MySQL is not running
- **Windows**: Start MySQL from Services (Win+R → services.msc)
- **XAMPP**: Click "Start" next to MySQL

### "Unknown database"
- Run the script – it creates the database automatically

---

## Verify Connection

Once setup is complete, test the API:

```powershell
curl http://localhost:5000/api/bus
```

You should get JSON response (may show empty if not logged in yet).

---

## Next Steps
the project that we are running has been executed with the function and workflow but the qr must be random and should be vary for each and different bus and must be visible 
1. ✅ Update `.env` with your MySQL password
2. ✅ Run `node setup-db.js`
3. ✅ Start backend: `npm run dev`
4. ✅ Start dashboard: `npm start` (in admin_dashboard folder)
5. ✅ Test the app

---

**Need more help?** Provide your MySQL setup details (XAMPP/WAMP/Standalone) and I'll give specific instructions.
