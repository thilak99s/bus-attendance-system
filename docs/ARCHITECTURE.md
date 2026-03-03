# Application Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────┐
│                 Security Mobile App                      │
│                     (Flutter)                            │
│  ┌──────────────────────────────────────────────────┐   │
│  │ • Login Screen (Security Staff)                  │   │
│  │ • QR Scanner Screen                              │   │
│  │ • Attendance Logs Screen                         │   │
│  │ • Real-time feedback (Entry/Exit)                │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────┬───────────────────────────────────────────┘
              │ HTTP/REST  
              │ JSON + JWT
              ▼
┌─────────────────────────────────────────────────────────┐
│              Backend API Server                          │
│            (Node.js + Express.js)                       │
│  ┌──────────────────────────────────────────────────┐   │
│  │ Authentication Middleware (JWT Verification)    │   │
│  ├──────────────────────────────────────────────────┤   │
│  │ Routes:                                          │   │
│  │  ├─ /api/auth (login, register)                 │   │
│  │  ├─ /api/bus (CRUD operations)                  │   │
│  │  └─ /api/logs (scan recording)                  │   │
│  ├──────────────────────────────────────────────────┤   │
│  │ Controllers:                                     │   │
│  │  ├─ Auth Controller                             │   │
│  │  ├─ Bus Controller                              │   │
│  │  └─ Log Controller                              │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────┬───────────────────────────────────────────┘
              │ MySQL Connection
              │ SQL Queries
              ▼
┌─────────────────────────────────────────────────────────┐
│                  MySQL Database                          │
│  ┌──────────────────────────────────────────────────┐   │
│  │ Tables:                                          │   │
│  │  ├─ buses (5,000+ records)                       │   │
│  │  ├─ security_staff (100+ staff)                  │   │
│  │  ├─ bus_logs (1M+ logs/year)                     │   │
│  │  └─ gates (10-20 gates)                          │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘

                    (Separate Connection)

┌─────────────────────────────────────────────────────────┐
│              Admin Web Dashboard                         │
│                  (React.js)                             │
│  ┌──────────────────────────────────────────────────┐   │
│  │ Dashboard Page:                                  │   │
│  │  • Statistics (Total Buses, Active Today)        │   │
│  │  • Recent Activity Feed                          │   │
│  │  • Real-time Updates (30s interval)              │   │
│  ├──────────────────────────────────────────────────┤   │
│  │ Bus Management Page:                             │   │
│  │  • View All Buses                                │   │
│  │  • Add New Bus                                   │   │
│  │  • Generate QR Codes                             │   │
│  ├──────────────────────────────────────────────────┤   │
│  │ Logs Page:                                       │   │
│  │  • Filter by Date                                │   │
│  │  • Calculate Duration                            │   │
│  │  • Export Reports (future)                       │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

## Data Flow Diagram

### Entry-Exit Flow

```
┌─────────────────┐
│   Bus Arrives   │
│    At Gate      │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────┐
│  Security Scans QR Code     │
│   Using Flutter App         │
└────────┬────────────────────┘
         │
         ▼
┌──────────────────────────┐
│  App Sends POST Request  │
│  /api/logs/scan          │
│  (bus_id, security_id)   │
└────────┬─────────────────┘
         │
         ▼
┌────────────────────────────────┐
│  Backend Logic:                │
│  ├─ Check Entry Exists?        │
│  │  ├─ NO  → Record ENTRY ✅   │
│  │  ├─ YES → Check Exit?       │
│  │  │       ├─ NO  → Record    │
│  │  │       │       EXIT ✅    │
│  │  │       └─ YES → REJECT ❌ │
└────────┬───────────────────────┘
         │
         ▼
┌─────────────────────────┐
│  Update Database        │
│  (bus_logs table)       │
└────────┬────────────────┘
         │
         ▼
┌──────────────────────────┐
│  Return Response to App  │
│  (Success/Error + Time)  │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│  Mobile Shows Response   │
│  "Entry/Exit Recorded"   │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│  Dashboard Updates       │
│  (Real-time Refresh)     │
└──────────────────────────┘
```

## Authentication Flow

```
┌─────────────────────────┐
│  Security Staff Login   │
│  (Flutter App)          │
└────────┬────────────────┘
         │
         ▼
┌──────────────────────────────┐
│  POST /api/auth/login        │
│  username + password         │
└────────┬─────────────────────┘
         │
         ▼
┌──────────────────────────────┐
│  Backend:                    │
│  ├─ Hash password            │
│  ├─ Compare with DB          │
│  ├─ Generate JWT token       │
│  └─ Return token + user info │
└────────┬─────────────────────┘
         │
         ▼
┌──────────────────────────────┐
│  Mobile App:                 │
│  ├─ Store token locally      │
│  ├─ Add to future requests   │
│  └─ Redirect to Scanner      │
└────────┬─────────────────────┘
         │
         ▼
┌──────────────────────────────┐
│  Protected Routes:           │
│  Authorization: Bearer token │
└──────────────────────────────┘
```

## Database Schema

```
buses
├─ bus_id (PK)
├─ bus_number (UNIQUE)
├─ driver_name
├─ route
├─ qr_code (LONGTEXT)
├─ status (ENUM)
└─ timestamps

security_staff
├─ security_id (PK)
├─ username (UNIQUE)
├─ password (hashed)
├─ email (UNIQUE)
├─ gate_id (FK)
├─ role (ENUM)
└─ timestamps

bus_logs (High Volume)
├─ log_id (PK)
├─ bus_id (FK) ──┐
├─ security_id (FK) ──┐
├─ gate_id (FK)    │
├─ entry_time      ├─ INDEXES for fast queries
├─ exit_time       ├─ Performance
├─ status (ENUM)   ├─ Filtering
├─ duration_minutes├─ (GENERATED ALWAYS)
└─ timestamps ─────┘

gates
├─ gate_id (PK)
├─ gate_name
├─ location
└─ is_active
```

## Deployment Architecture (Future)

```
┌─────────────────────────────────────────┐
│     AWS / Azure Cloud                   │
│  ┌───────────────────────────────────┐  │
│  │  Load Balancer (ALB/TrafficMgr)   │  │
│  └──────────────┬──────────────────┘  │
│                 │ Routes traffic      │
│         ┌───────┴───────┐             │
│         ▼               ▼             │
│    ┌────────┐      ┌────────┐         │
│    │Backend │      │Backend │ EC2    │
│    │Server 1│      │Server 2│ Auto   │
│    └────┬───┘      └────┬───┘ Scaling│
│         │               │            │
│         └───────┬───────┘             │
│                 ▼                     │
│        ┌─────────────────┐            │
│        │  RDS MySQL      │            │
│        │  (Multi-AZ)     │            │
│        └─────────────────┘            │
│                                       │
│        ┌─────────────────┐            │
│        │  CloudFront CDN │            │
│        │  (React App)    │            │
│        └─────────────────┘            │
│                                       │
│        ┌─────────────────┐            │
│        │  S3 QR Storage  │            │
│        │  (Backup)       │            │
│        └─────────────────┘            │
└─────────────────────────────────────────┘
```

## API Communication Protocol

```
Request:
─────────────────────────────────────
POST /api/logs/scan
Host: api.busattendance.com
Authorization: Bearer eyJhbGciOiJIUzI1NiI...
Content-Type: application/json
Content-Length: 85

{"bus_id":"1","security_id":"1","gate_id":"GATE1"}
─────────────────────────────────────

Response:
─────────────────────────────────────
HTTP/1.1 200 OK
Content-Type: application/json
Date: Fri, 02 Mar 2024 08:30:00 GMT

{
  "success": true,
  "action": "ENTRY",
  "timestamp": "2024-03-02T08:30:00Z",
  "message": "Bus entry recorded successfully"
}
─────────────────────────────────────
```

## Technology Stack Summary

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Client (Mobile) | Flutter | Cross-platform scanning |
| Client (Web) | React + Axios | Admin dashboard |
| API | Express.js | REST endpoints |
| Authentication | JWT + bcrypt | Security & session |
| Database | MySQL | Data persistence |
| QR Generation | qrcode | QR code creation |
| Deployment | Docker (future) | Containerization |

---

**Last Updated:** March 2, 2026
**Status:** Development Phase
