# 🚍 College Bus Entry-Exit Attendance System

A comprehensive QR-based bus attendance tracking system with Flutter mobile app, Node.js backend, MySQL database, and React admin dashboard.

## 📋 Project Structure

```
bus_attendance_system/
├── backend/                 # Node.js + Express API
│   ├── src/
│   │   ├── controllers/    # Business logic
│   │   ├── routes/         # API endpoints
│   │   ├── models/         # Database models
│   │   ├── middleware/     # Authentication, validation
│   │   ├── config/         # Database configuration
│   │   └── index.js        # Main server file
│   ├── package.json        # Dependencies
│   └── .env.example        # Environment variables template
│
├── mobile_app/             # Flutter QR Scanner App
│   ├── lib/
│   │   ├── screens/        # UI screens (Login, Scanner, Home)
│   │   ├── services/       # API service
│   │   ├── models/         # Data models
│   │   ├── widgets/        # Reusable components
│   │   └── main.dart       # App entry point
│   ├── pubspec.yaml        # Flutter dependencies
│   ├── android/            # Android native code
│   └── ios/                # iOS native code
│
├── admin_dashboard/        # React Web Dashboard
│   ├── src/
│   │   ├── pages/          # Dashboard pages
│   │   ├── components/     # React components
│   │   ├── services/       # API calls
│   │   ├── App.js          # Main app component
│   │   └── index.js        # App entry point
│   ├── public/             # Static files
│   └── package.json        # Dependencies
│
├── database/
│   ├── schema.sql          # Complete database schema
│   └── setup.sql           # Initial data setup
│
└── docs/                   # Documentation

```

## 🛠️ Tech Stack

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MySQL
- **Authentication:** JWT + bcrypt
- **QR Code:** qrcode library

### Mobile App
- **Framework:** Flutter
- **QR Scanning:** mobile_scanner
- **HTTP Client:** http
- **State Management:** Provider

### Admin Dashboard
- **Framework:** React 18
- **HTTP Client:** Axios
- **Routing:** React Router v6
- **Charts:** Recharts
- **Styling:** CSS3

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v14+)
- Flutter SDK (v3.0+)
- MySQL (v5.7+)
- Git

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database credentials
npm run dev
```

Backend runs on `http://localhost:5000`

### 2. Database Setup

```bash
mysql -u root -p
source database/schema.sql
```

### 3. Mobile App Setup

```bash
cd mobile_app
flutter pub get
flutter run
```

### 4. Admin Dashboard Setup

```bash
cd admin_dashboard
npm install
npm start
```

Dashboard runs on `http://localhost:3000`

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register security staff
- `POST /api/auth/login` - Login

### Buses
- `GET /api/bus` - Get all buses
- `POST /api/bus` - Create new bus
- `GET /api/bus/:bus_id` - Get bus details
- `POST /api/bus/generate-qr` - Generate a **randomized** QR code per bus (includes unique token). The admin dashboard now shows the generated QR image next to each bus and allows regeneration.


### Logs
- `POST /api/logs/scan` - Record entry/exit scan
- `GET /api/logs` - Get all logs
- `GET /api/logs/date?date=YYYY-MM-DD` - Get logs by date
- `GET /api/logs/bus/:bus_id` - Get logs for specific bus

## 🔄 How It Works

### Entry/Exit Logic

1. **First Scan:** QR code scanned at gate
   - System checks if bus entry exists for today
   - If NO: Records as **ENTRY** with timestamp
   - If YES: Checks if exit exists
   - If NO exit: Records as **EXIT** with timestamp

2. **Error Handling:**
   - If both entry and exit exist: Rejects duplicate scan
   - Validates bus existence before recording

### Database Relationships

```
Buses (1) ----< (Many) Bus_Logs
Security_Staff (1) ----< (Many) Bus_Logs
Gates (1) ----< (Many) Bus_Logs
```

## 🔐 Security Features

- JWT token-based authentication
- Password hashing with bcrypt
- Date-based access control
- Security staff role management
- QR code validation

## 📊 Features

### Mobile App
✅ QR code scanning for bus entry/exit
✅ Real-time feedback (entry/exit confirmation)
✅ Attendance logs viewing
✅ Security staff login
✅ Offline capability

### Admin Dashboard
✅ Real-time dashboard with statistics
✅ Bus management (add, view, generate QR)
✅ Attendance logs with date filtering
✅ Recent activity feed
✅ Duration calculation
✅ Export functionality (planned)

### Backend
✅ RESTful API design
✅ MySQL database with proper indexing
✅ Entry/exit logic automation
✅ Token-based authentication
✅ Error handling & validation

## 🎯 Future Enhancements

1. **SMS Notifications** - Alert delays or issues
2. **GPS Integration** - Validate scans at gate location
3. **Analytics Dashboard** - Route performance, delays
4. **Export Reports** - Excel/PDF attendance reports
5. **WebSockets** - Real-time updates on dashboard
6. **Student Tracking** - Individual student attendance
7. **Payment Integration** - Fine for bus delays
8. **Mobile Responsive Dashboard** - Mobile-friendly admin panel

## 📝 Database Schema Highlights

### Buses Table
- auto-generated QR code storage
- status tracking (ACTIVE/INACTIVE/MAINTENANCE)
- timestamps for audit trail

### Bus_Logs Table
- automatic duration calculation using GENERATED ALWAYS AS
- entry_time and exit_time tracking
- status enum (ENTRY/EXIT/PENDING)
- date-based indexing for quick queries

### Security_Staff Table
- role-based access control
- encrypted passwords
- gate assignment

## 🧪 Testing Tips

### Test with Postman
```
POST /api/auth/login
{
  "username": "security01",
  "password": "password123"
}

POST /api/logs/scan
{
  "bus_id": "BUS001",
  "security_id": "SEC01",
  "gate_id": "GATE1"
}
```

### Test Mobile App
1. Register security staff via Postman
2. Login with credentials in Flutter app
3. Scan QR codes (use QR generator online for testing)
4. View logs in real-time on dashboard

## 📞 Support

For issues, create a GitHub issue or contact the development team.

## 📄 License

This project is for educational purpose.

---

**Created for:** College Bus Management System
**Status:** Active Development
**Last Updated:** March 2, 2026
