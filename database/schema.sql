-- ═══════════════════════════════════════════════════════════════════════════
-- BNMIT SmartPark — MySQL Schema (Normalized to 3NF)
-- Fixed version — no DELIMITER statements (compatible with mysql CLI import)
-- ═══════════════════════════════════════════════════════════════════════════

DROP DATABASE IF EXISTS bnmit_smartpark;
CREATE DATABASE bnmit_smartpark CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bnmit_smartpark;

-- TABLE 1: departments
CREATE TABLE departments (
    dept_id        INT AUTO_INCREMENT PRIMARY KEY,
    dept_code      VARCHAR(10) NOT NULL UNIQUE,
    dept_name      VARCHAR(100) NOT NULL,
    hod_name       VARCHAR(100),
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- TABLE 2: roles
CREATE TABLE roles (
    role_id        INT AUTO_INCREMENT PRIMARY KEY,
    role_name      VARCHAR(20) NOT NULL UNIQUE,
    permissions    VARCHAR(255),
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- TABLE 3: users
CREATE TABLE users (
    user_id          INT AUTO_INCREMENT PRIMARY KEY,
    firebase_uid     VARCHAR(128) UNIQUE,
    email            VARCHAR(150) NOT NULL UNIQUE,
    full_name        VARCHAR(100) NOT NULL,
    phone            VARCHAR(15),
    role_id          INT NOT NULL,
    dept_id          INT,
    usn              VARCHAR(20),
    employee_id      VARCHAR(20),
    is_verified      BOOLEAN DEFAULT FALSE,
    is_active        BOOLEAN DEFAULT TRUE,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(role_id) ON DELETE RESTRICT,
    FOREIGN KEY (dept_id) REFERENCES departments(dept_id) ON DELETE SET NULL,
    INDEX idx_email (email),
    INDEX idx_firebase_uid (firebase_uid)
) ENGINE=InnoDB;

-- TABLE 4: vehicles
CREATE TABLE vehicles (
    vehicle_id       INT AUTO_INCREMENT PRIMARY KEY,
    plate_number     VARCHAR(15) NOT NULL UNIQUE,
    owner_user_id    INT,
    vehicle_type     ENUM('two_wheeler','four_wheeler','ev') NOT NULL,
    make_model       VARCHAR(100),
    color            VARCHAR(30),
    is_permit_valid  BOOLEAN DEFAULT TRUE,
    registered_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_user_id) REFERENCES users(user_id) ON DELETE SET NULL,
    INDEX idx_plate (plate_number)
) ENGINE=InnoDB;

-- TABLE 5: parking_zones
CREATE TABLE parking_zones (
    zone_id          INT AUTO_INCREMENT PRIMARY KEY,
    zone_code        VARCHAR(20) NOT NULL UNIQUE,
    zone_name        VARCHAR(50) NOT NULL,
    zone_type        ENUM('student','faculty','visitor','restricted') NOT NULL,
    total_capacity   INT NOT NULL DEFAULT 0,
    current_occupied INT NOT NULL DEFAULT 0,
    is_active        BOOLEAN DEFAULT TRUE,
    CHECK (current_occupied >= 0),
    CHECK (current_occupied <= total_capacity)
) ENGINE=InnoDB;

-- TABLE 6: report_reasons
CREATE TABLE report_reasons (
    reason_id        INT AUTO_INCREMENT PRIMARY KEY,
    reason_code      VARCHAR(30) NOT NULL UNIQUE,
    reason_label     VARCHAR(100) NOT NULL,
    severity         ENUM('low','medium','high','critical') NOT NULL DEFAULT 'medium',
    description      TEXT
) ENGINE=InnoDB;

-- TABLE 7: reports
CREATE TABLE reports (
    report_id           INT AUTO_INCREMENT PRIMARY KEY,
    firestore_id        VARCHAR(50) UNIQUE,
    reported_vehicle_id INT,
    reported_plate      VARCHAR(15) NOT NULL,
    reporter_user_id    INT NOT NULL,
    reason_id           INT NOT NULL,
    zone_id             INT NOT NULL,
    note                VARCHAR(255),
    photo_url           VARCHAR(500),
    status              ENUM('pending','in_progress','resolved','false_report') NOT NULL DEFAULT 'pending',
    reported_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at         TIMESTAMP NULL,
    resolved_by_user_id INT,
    FOREIGN KEY (reported_vehicle_id) REFERENCES vehicles(vehicle_id) ON DELETE SET NULL,
    FOREIGN KEY (reporter_user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (reason_id) REFERENCES report_reasons(reason_id) ON DELETE RESTRICT,
    FOREIGN KEY (zone_id) REFERENCES parking_zones(zone_id) ON DELETE RESTRICT,
    FOREIGN KEY (resolved_by_user_id) REFERENCES users(user_id) ON DELETE SET NULL,
    INDEX idx_status (status),
    INDEX idx_reported_at (reported_at),
    INDEX idx_firestore_id (firestore_id)
) ENGINE=InnoDB;

-- TABLE 8: parking_announcements
CREATE TABLE parking_announcements (
    announcement_id   INT AUTO_INCREMENT PRIMARY KEY,
    title             VARCHAR(100) NOT NULL,
    message           VARCHAR(500) NOT NULL,
    status_type       ENUM('OPEN','FULL','LIMITED','CLOSED','EVENT') NOT NULL,
    posted_by_user_id INT NOT NULL,
    posted_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    valid_until       TIMESTAMP NULL,
    is_active         BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (posted_by_user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB;

-- TABLE 9: slot_logs
CREATE TABLE slot_logs (
    log_id            INT AUTO_INCREMENT PRIMARY KEY,
    zone_id           INT NOT NULL,
    action            ENUM('vehicle_in','vehicle_out') NOT NULL,
    logged_by_user_id INT NOT NULL,
    logged_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (zone_id) REFERENCES parking_zones(zone_id) ON DELETE CASCADE,
    FOREIGN KEY (logged_by_user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_logged_at (logged_at)
) ENGINE=InnoDB;

-- ═══════════════════════════════════════════════════════════════════════════
-- VIEWS
-- ═══════════════════════════════════════════════════════════════════════════

CREATE VIEW vw_reports_full AS
SELECT
    r.report_id,
    r.firestore_id,
    r.reported_plate,
    r.note,
    r.status,
    r.reported_at,
    r.resolved_at,
    rr.reason_label,
    rr.severity,
    pz.zone_code,
    pz.zone_name,
    u_reporter.email AS reporter_email,
    u_reporter.full_name AS reporter_name,
    d.dept_name AS reporter_dept,
    u_resolver.full_name AS resolved_by
FROM reports r
JOIN report_reasons rr ON r.reason_id = rr.reason_id
JOIN parking_zones pz ON r.zone_id = pz.zone_id
JOIN users u_reporter ON r.reporter_user_id = u_reporter.user_id
LEFT JOIN departments d ON u_reporter.dept_id = d.dept_id
LEFT JOIN users u_resolver ON r.resolved_by_user_id = u_resolver.user_id;

CREATE VIEW vw_zone_stats AS
SELECT
    pz.zone_code,
    pz.zone_name,
    pz.total_capacity,
    pz.current_occupied,
    (pz.total_capacity - pz.current_occupied) AS available_slots,
    ROUND((pz.current_occupied / pz.total_capacity) * 100, 1) AS occupancy_percent,
    COUNT(r.report_id) AS total_reports
FROM parking_zones pz
LEFT JOIN reports r ON pz.zone_id = r.zone_id
GROUP BY pz.zone_id, pz.zone_code, pz.zone_name, pz.total_capacity, pz.current_occupied;

CREATE VIEW vw_daily_report_summary AS
SELECT
    DATE(reported_at) AS report_date,
    COUNT(*) AS total_reports,
    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
    SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) AS resolved,
    SUM(CASE WHEN status = 'false_report' THEN 1 ELSE 0 END) AS false_reports
FROM reports
GROUP BY DATE(reported_at)
ORDER BY report_date DESC;
