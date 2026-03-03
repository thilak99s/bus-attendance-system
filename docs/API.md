# API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
All protected endpoints require JWT token in header:
```
Authorization: Bearer {token}
```

---

## 1. Authentication API

### Register Security Staff
```http
POST /auth/register
Content-Type: application/json

{
  "username": "security01",
  "password": "password123",
  "email": "security01@college.edu",
  "gate_id": "GATE1",
  "role": "STAFF"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Security staff registered successfully"
}
```

### Login
```http
POST /auth/login
Content-Type: application/json

{
  "username": "security01",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "security_id": 1,
    "username": "security01",
    "email": "security01@college.edu",
    "role": "STAFF",
    "gate_id": "GATE1"
  }
}
```

---

## 2. Bus API

### Get All Buses
```http
GET /bus
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "bus_id": 1,
      "bus_number": "BUS001",
      "driver_name": "Rajesh Kumar",
      "route": "Route A - Main Campus",
      "qr_code": "data:image/png;base64,...",
      "status": "ACTIVE",
      "created_at": "2024-03-01T10:00:00Z",
      "updated_at": "2024-03-01T10:00:00Z"
    }
  ]
}
```

### Get Bus by ID
```http
GET /bus/:bus_id
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "bus_id": 1,
    "bus_number": "BUS001",
    "driver_name": "Rajesh Kumar",
    "route": "Route A - Main Campus",
    "qr_code": "data:image/png;base64,...",
    "status": "ACTIVE",
    "created_at": "2024-03-01T10:00:00Z",
    "updated_at": "2024-03-01T10:00:00Z"
  }
}
```

### Create Bus
```http
POST /bus
Authorization: Bearer {token}
Content-Type: application/json

{
  "bus_number": "BUS006",
  "driver_name": "John Doe",
  "route": "Route F - New Route"
}
```

**Response (201):**
```json
{
  "success": true,
  "bus_id": 6,
  "message": "Bus created successfully"
}
```

### Generate QR Code
```http
POST /bus/generate-qr
Authorization: Bearer {token}
Content-Type: application/json

{
  "bus_id": "1"
}
```

**Response (200):**
```json
{
  "success": true,
  "bus_id": 1,
  "qr_code": "data:image/png;base64,...",
  "message": "QR code generated successfully"
}
```

---

## 3. Logs API

### Record Scan (Entry/Exit)
```http
POST /logs/scan
Authorization: Bearer {token}
Content-Type: application/json

{
  "bus_id": "1",
  "security_id": "1",
  "gate_id": "GATE1"
}
```

**Response (200) - First Scan (ENTRY):**
```json
{
  "success": true,
  "bus_id": 1,
  "action": "ENTRY",
  "timestamp": "2024-03-02T08:30:00Z",
  "message": "Bus entry recorded successfully"
}
```

**Response (200) - Second Scan (EXIT):**
```json
{
  "success": true,
  "bus_id": 1,
  "action": "EXIT",
  "timestamp": "2024-03-02T17:30:00Z",
  "message": "Bus exit recorded successfully"
}
```

**Response (400) - Duplicate Scan:**
```json
{
  "success": false,
  "message": "Bus already checked in and out today",
  "action": "REJECTED"
}
```

### Get All Logs
```http
GET /logs
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "success": true,
  "count": 50,
  "data": [
    {
      "log_id": 1,
      "bus_id": 1,
      "security_id": 1,
      "gate_id": "GATE1",
      "entry_time": "2024-03-02T08:30:00Z",
      "exit_time": "2024-03-02T17:30:00Z",
      "status": "EXIT",
      "duration_minutes": 540,
      "bus_number": "BUS001",
      "driver_name": "Rajesh Kumar",
      "created_at": "2024-03-02T08:30:00Z",
      "updated_at": "2024-03-02T17:30:00Z"
    }
  ]
}
```

### Get Logs by Date
```http
GET /logs/date?date=2024-03-02
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "success": true,
  "date": "2024-03-02",
  "count": 10,
  "data": [...]
}
```

### Get Logs by Bus ID
```http
GET /logs/bus/:bus_id
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "success": true,
  "bus_id": 1,
  "count": 30,
  "data": [...]
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "message": "Bus ID and Security ID are required"
}
```

### 401 Unauthorized
```json
{
  "message": "Invalid credentials"
}
```

### 404 Not Found
```json
{
  "message": "Bus not found"
}
```

### 500 Server Error
```json
{
  "message": "Error recording scan",
  "error": "Error details"
}
```

---

## Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 404 | Not Found |
| 500 | Server Error |

---

## Entry/Exit Logic

### First Scan (NEW ENTRY)
- Check: Is there an entry for this bus today?
- Result: **NO** → Record as **ENTRY**
- Status: 200 ✅

### Second Scan (EXIT)
- Check: Does this bus have an entry today but no exit?
- Result: **YES** → Record as **EXIT**
- Status: 200 ✅

### Third Scan (DUPLICATE)
- Check: Does this bus have both entry and exit today?
- Result: **YES** → **REJECT** (Already checked in/out)
- Status: 400 ❌

---

## Rate Limiting
Currently no rate limiting. Future versions will implement:
- 100 requests per minute per IP
- 10 requests per second per user

---

## API Version
Current: **v1**
Base URL: `/api/v1` (for future versioning)

---

**Last Updated:** March 2, 2026
