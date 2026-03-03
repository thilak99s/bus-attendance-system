# 🚀 Quick Start Guide

## 5-Minute Setup

### Step 1: Clone/Extract Project
```bash
cd c:\Users\thila\Desktop\bus attendence system
ls -la
```

### Step 2: Setup Database (2 min)
```bash
# Start MySQL
mysql -u root -p

# Run in MySQL terminal
source database/schema.sql;
exit;
```

### Step 3: Start Backend (1 min)
```bash
cd backend
npm install
cp .env.example .env
# Edit .env if needed
npm run dev
# Should see: 🚀 Server running on port 5000
```

### Step 4: Start Admin Dashboard (1 min)
```bash
cd admin_dashboard
npm install
npm start
# Opens http://localhost:3000 automatically
```

### Step 5: Setup Mobile App (1 min)
```bash
cd mobile_app
flutter pub get
flutter run
# Opens on Android Emulator or iOS Simulator
```

---

## 🧪 First Test

### Register a Security Staff (in Postman)
```
POST http://localhost:5000/api/auth/register

{
  "username": "security01",
  "password": "password123",
  "email": "security@test.edu",
  "gate_id": "GATE1",
  "role": "STAFF"
}
```

### Login via Flutter App
- Username: `security01`
- Password: `password123`
- → Go to Scanner screen

### Test Entry/Exit
1. Generate QR for BUS001 (Admin Dashboard → Buses → Generate QR)
2. Scan QR using Flutter app → See "Entry Recorded"
3. Scan same QR again → See "Exit Recorded"
4. Check Admin Dashboard for logs

---

## 📂 File Structure Quick Reference

```
bus_attendance_system/
├── README.md              ← Project overview
├── SETUP.md              ← Detailed setup
├── .gitignore            ← Git ignore rules
│
├── backend/              ← Node.js API
│   ├── package.json
│   ├── .env.example
│   └── src/index.js
│
├── mobile_app/           ← Flutter App
│   ├── pubspec.yaml
│   └── lib/main.dart
│
├── admin_dashboard/      ← React Dashboard
│   ├── package.json
│   └── src/App.js
│
├── database/             ← MySQL Schema
│   └── schema.sql
│
└── docs/                 ← Documentation
    ├── API.md
    └── ARCHITECTURE.md
```

---

## 🔑 Default Credentials

**Security Staff:** (Create via API)
- Admin credentials none yet (create first staff)

**Database:**
- Host: `localhost`
- User: `root`
- Password: (your MySQL password)
- Database: `bus_attendance`

**Buses (Pre-loaded):**
- BUS001, BUS002, BUS003, BUS004, BUS005

---

## 🧰 Tech Stack Check

Verify you have:
- ✅ Node.js 14+ → `node --version`
- ✅ npm 6+ → `npm --version`
- ✅ MySQL 5.7+ → `mysql --version`
- ✅ Flutter 3.0+ → `flutter --version`
- ✅ Git → `git --version`

---

## 🚨 Common Issues & Fixes

| Error | Fix |
|-------|-----|
| MySQL Connection Error | Ensure MySQL is running: `mysql -u root -p` |
| Port 5000 in use | `netstat -ano \| findstr :5000` then `taskkill /PID {id} /F` |
| Port 3000 in use | Use different port: `npm start -- --port 3001` |
| Flutter build fail | `flutter clean && flutter pub get && flutter run -v` |
| JWT Token error | Check `.env` has `JWT_SECRET` |

---

## 📊 Performance Monitor

Once everything is running:

1. **Backend** → http://localhost:5000/api/health
2. **Dashboard** → http://localhost:3000/dashboard
3. **Mobile** → Check logs in dashboard

---

## ✅ Verification Checklist

- [ ] MySQL database created
- [ ] Backend server running (port 5000)
- [ ] React dashboard running (port 3000)
- [ ] Flutter app installed on device/emulator
- [ ] Can register security staff via API
- [ ] Can login in Flutter app
- [ ] Can scan QR codes
- [ ] Entry/exit logs appear in dashboard
- [ ] Real-time updates working

---

## 🎓 Next Steps

1. **Customize** - Modify routes, buses, gates
2. **Deploy** - Follow deployment guides in docs/
3. **Integrate** - Add SMS, GPS, or student tracking
4. **Test** - Load test with 100+ concurrent users
5. **Present** - Prepare demo for college viva

---

## 📞 Need Help?

1. Check [README.md](./README.md) for feature overview
2. Check [SETUP.md](./SETUP.md) for detailed setup
3. Check [docs/API.md](./docs/API.md) for API endpoints
4. Check [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) for system design

---

**Status:** 🟢 Production Ready (Minimal setup)
**Last Updated:** March 2, 2026

---

### Pro Tips 💡

- Use Postman for API testing
- Keep all 3 terminals open (Backend, Dashboard, Mobile)
- Check browser console for frontend errors
- Check backend logs for API errors
- Database is persistent (survives restarts)
- QR codes in database are base64 encoded images

Good luck! 🚍✨
