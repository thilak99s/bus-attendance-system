-- Bus Attendance System Database Schema
-- MySQL Database

CREATE DATABASE IF NOT EXISTS bus_attendance;
USE bus_attendance;

-- Buses Table
CREATE TABLE buses (
  bus_id INT PRIMARY KEY AUTO_INCREMENT,
  bus_number VARCHAR(50) UNIQUE NOT NULL,
  driver_name VARCHAR(100) NOT NULL,
  route VARCHAR(200) NOT NULL,
  qr_code LONGTEXT,
  status ENUM('ACTIVE', 'INACTIVE', 'MAINTENANCE') DEFAULT 'ACTIVE',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_bus_number (bus_number),
  INDEX idx_status (status)
);

-- Security Staff Table
CREATE TABLE security_staff (
  security_id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  gate_id VARCHAR(50),
  role ENUM('STAFF', 'MANAGER', 'ADMIN') DEFAULT 'STAFF',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_username (username),
  INDEX idx_role (role)
);

-- Bus Logs Table
CREATE TABLE bus_logs (
  log_id INT PRIMARY KEY AUTO_INCREMENT,
  bus_id INT NOT NULL,
  security_id INT NULL,
  gate_id VARCHAR(50),
  entry_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  exit_time TIMESTAMP NULL,
  status ENUM('ENTRY', 'EXIT', 'PENDING') DEFAULT 'ENTRY',
  duration_minutes INT GENERATED ALWAYS AS (
    CASE 
      WHEN exit_time IS NOT NULL THEN TIMESTAMPDIFF(MINUTE, entry_time, exit_time)
      ELSE NULL
    END
  ) STORED,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (bus_id) REFERENCES buses(bus_id) ON DELETE CASCADE,
  FOREIGN KEY (security_id) REFERENCES security_staff(security_id) ON DELETE SET NULL,
  INDEX idx_bus_id (bus_id),
  INDEX idx_entry_time (entry_time),
  INDEX idx_exit_time (exit_time),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at)
);

-- Gates Table (Optional)
CREATE TABLE gates (
  gate_id INT PRIMARY KEY AUTO_INCREMENT,
  gate_name VARCHAR(100) NOT NULL,
  location VARCHAR(200),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_gate_name (gate_name)
);

-- Sample Data
INSERT INTO buses (bus_number, driver_name, route) VALUES
('BUS001', 'Rajesh Kumar', 'Route A - Main Campus'),
('BUS002', 'Priya Singh', 'Route B - North Campus'),
('BUS003', 'Arjun Patel', 'Route C - South Campus'),
('BUS004', 'Divya Menon', 'Route D - East Gate'),
('BUS005', 'Vikram Sharma', 'Route E - West Gate');

INSERT INTO gates (gate_name, location) VALUES
('Main Gate', 'Main Entrance'),
('North Gate', 'North Entrance'),
('South Gate', 'South Entrance');
