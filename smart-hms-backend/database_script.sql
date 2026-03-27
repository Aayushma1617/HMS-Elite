-- ================================================================
--  Smart Hostel Management System — Database Setup Script
--  Run this ONCE in MySQL Workbench before starting the backend
-- ================================================================

CREATE DATABASE IF NOT EXISTS smart_hostel;
USE smart_hostel;

SET FOREIGN_KEY_CHECKS = 0;

-- ── ADMINS ──────────────────────────────────────────────────────
DROP TABLE IF EXISTS complaints;
DROP TABLE IF EXISTS notices;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS residents;
DROP TABLE IF EXISTS rooms;
DROP TABLE IF EXISTS admins;

CREATE TABLE IF NOT EXISTS admins (
  id         INT PRIMARY KEY AUTO_INCREMENT,
  name       VARCHAR(100) NOT NULL,
  email      VARCHAR(100) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  role       ENUM('admin','staff') DEFAULT 'admin',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── ROOMS ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS rooms (
  id            INT PRIMARY KEY AUTO_INCREMENT,
  room_number   VARCHAR(20) NOT NULL UNIQUE,
  room_type     ENUM('single','double','triple','dormitory') NOT NULL,
  floor         INT DEFAULT 1,
  capacity      INT DEFAULT 1,
  monthly_rent  DECIMAL(10,2) DEFAULT 0.00,
  amenities     TEXT,
  status        ENUM('available','occupied','maintenance') DEFAULT 'available',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── RESIDENTS ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS residents (
  id                 INT PRIMARY KEY AUTO_INCREMENT,
  name               VARCHAR(100) NOT NULL,
  email              VARCHAR(100) NOT NULL,
  phone              VARCHAR(20) NOT NULL,
  room_id            INT,
  check_in_date      DATE,
  check_out_date     DATE,
  emergency_contact  VARCHAR(100),
  address            TEXT,
  password           VARCHAR(255),
  photo              VARCHAR(255),
  id_proof           VARCHAR(255),
  status             ENUM('active','checked_out','suspended') DEFAULT 'active',
  role               ENUM('resident','visitor') DEFAULT 'resident',
  created_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE SET NULL
);

-- ── PAYMENTS ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS payments (
  id              INT PRIMARY KEY AUTO_INCREMENT,
  resident_id     INT NOT NULL,
  amount          DECIMAL(10,2) NOT NULL,
  payment_type    ENUM('rent','deposit','utility','fine','other') DEFAULT 'rent',
  payment_method  ENUM('cash','bank_transfer','online','cheque','esewa','khalti') DEFAULT 'cash',
  payment_date    DATETIME,
  due_date        DATE,
  description     TEXT,
  status          ENUM('pending','paid','overdue','cancelled') DEFAULT 'pending',
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE CASCADE
);

-- ── COMPLAINTS ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS complaints (
  id              INT PRIMARY KEY AUTO_INCREMENT,
  resident_id     INT NOT NULL,
  category        ENUM('maintenance','noise','cleanliness','security','food','other') DEFAULT 'other',
  subject         VARCHAR(200) NOT NULL,
  description     TEXT NOT NULL,
  status          ENUM('open','in_progress','resolved','closed') DEFAULT 'open',
  admin_response  TEXT,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE CASCADE
);

-- ── NOTICES ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notices (
  id          INT PRIMARY KEY AUTO_INCREMENT,
  admin_id    INT,
  title       VARCHAR(200) NOT NULL,
  content     TEXT NOT NULL,
  priority    ENUM('low','normal','high','urgent') DEFAULT 'normal',
  expiry_date DATE,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE SET NULL
);

-- ── SEED: Default admin (password: admin123) ─────────────────────
INSERT IGNORE INTO admins (name, email, password, role)
VALUES ('Admin', 'admin@hostel.com',
  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');

-- ── SEED: Sample rooms ───────────────────────────────────────────
INSERT IGNORE INTO rooms (room_number, room_type, floor, capacity, monthly_rent, amenities) VALUES
('101', 'single',    1, 1, 5000.00, 'AC, Attached Bathroom, WiFi'),
('102', 'double',    1, 2, 4000.00, 'Fan, Shared Bathroom, WiFi'),
('103', 'triple',    1, 3, 3000.00, 'Fan, Shared Bathroom'),
('201', 'single',    2, 1, 5500.00, 'AC, Attached Bathroom, WiFi, Balcony'),
('202', 'double',    2, 2, 4500.00, 'AC, Shared Bathroom, WiFi'),
('203', 'dormitory', 2, 6, 2000.00, 'Fan, Shared Bathroom');

-- ── Verify ───────────────────────────────────────────────────────
SHOW TABLES;
SELECT 'Database setup complete!' AS status;

SET FOREIGN_KEY_CHECKS = 1;
