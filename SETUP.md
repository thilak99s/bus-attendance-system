# Setup Guide

## Quick Start (Windows)

### 1. MySQL Database Setup

```bash
# Install MySQL if not present
# Launch MySQL
mysql -u root -p

# Create database and tables
Source database/schema.sql
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
copy .env.example .env

# Edit .env with your database details
notepad .env

# Start server
npm run dev
```

**Expected Output:**
```
🚀 Server running on port 5000
```

### 3. Mobile App Setup

```bash
cd mobile_app

# Get Flutter packages
flutter pub get

# Run on emulator or device
flutter run
```

**Requirements:**
- Android Emulator or Physical iPhone/iPad
- Flutter SDK 3.0+

### 4. Admin Dashboard Setup

```bash
cd admin_dashboard

# Install dependencies
npm install

# Start React app
npm start
```

**Opens automatically at http://localhost:3000**

## Environment Configuration

### Backend .env File

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=bus_attendance

JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d

PORT=5000
NODE_ENV=development

QR_SECRET=your_qr_encryption_key
```

## API Testing with Postman

### 1. Register Security Staff
```
POST http://localhost:5000/api/auth/register

Body (JSON):
{
  "username": "security01",
  "password": "password123",
  "email": "security01@college.edu",
  "gate_id": "GATE1",
  "role": "STAFF"
}
```

### 2. Login
```
POST http://localhost:5000/api/auth/login

Body (JSON):
{
  "username": "security01",
  "password": "password123"
}

Response:
{
  "success": true,
  "token": "jwt_token_here",
  "user": {...}
}
```

(Use the token in Authorization: Bearer header for subsequent requests)

### 3. Create Bus
```
POST http://localhost:5000/api/bus

Headers:
Authorization: Bearer {token}
Content-Type: application/json

Body (JSON):
{
  "bus_number": "BUS006",
  "driver_name": "John Doe",
  "route": "Route F - New Route"
}
```

### 4. Generate QR Code
```
POST http://localhost:5000/api/bus/generate-qr

Headers:
Authorization: Bearer {token}
Content-Type: application/json

Body (JSON):
{
  "bus_id": "1"
}
```

### 5. Record Scan (Entry/Exit)
```
POST http://localhost:5000/api/logs/scan

Headers:
Authorization: Bearer {token}
Content-Type: application/json

Body (JSON):
{
  "bus_id": "1",
  "security_id": "1",
  "gate_id": "GATE1"
}
```

First scan → ENTRY recorded
Second scan → EXIT recorded
Third scan → Rejection with error

### 6. Get All Buses
```
GET http://localhost:5000/api/bus

Headers:
Authorization: Bearer {token}
```

### 7. Get Logs by Date
```
GET http://localhost:5000/api/logs/date?date=2024-03-02

Headers:
Authorization: Bearer {token}
```

## Troubleshooting

### MySQL Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:3306
```
**Solution:** 
- Check MySQL is running
- Verify database credentials in .env
- Ensure database exists

### Port Already in Use
```
Error: EADDRINUSE: address already in use :::5000
```
**Solution:**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID {PID} /F

# Or change port in .env
PORT=5001
```

### Flutter Build Error
```
Solution: flutter clean
         flutter pub get
         flutter run -v
```

### React Port 3000 Error
```bash
# Change port
npm start -- --port 3001

# Or kill process using port 3000
lsof -i :3000
kill -9 {PID}
```

## Verification Checklist

- [ ] MySQL database created with all tables
- [ ] Backend running on port 5000
- [ ] Mobile app installed on emulator/device
- [ ] Admin dashboard running on port 3000
- [ ] JWT token working correctly
- [ ] Can record entry/exit scans
- [ ] Dashboard shows real-time updates

## Default Test Data

After running schema.sql, you have:

**Buses:**
- BUS001, BUS002, BUS003, BUS004, BUS005

**Gates:**
- Main Gate, North Gate, South Gate

**To create security staff:**
Use the register endpoint above.

## Next Steps

1. Generate QR codes for all buses (each QR will be random and unique per bus, and visible in the admin dashboard).
2. Test QR scanning with mobile app
3. Verify logs in admin dashboard
4. Set up additional security staff accounts
5. Configure gate locations and timings

---

**Note:** Keep backend and dashboard running while using the mobile app for real-time updates.
