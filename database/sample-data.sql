-- ═══════════════════════════════════════════════════════════════════════════
-- BNMIT SmartPark — Sample Data
-- Run AFTER schema.sql
-- Command: mysql -u root -p bnmit_smartpark < sample-data.sql
-- ═══════════════════════════════════════════════════════════════════════════

USE bnmit_smartpark;

-- ───────────────────────────────────────────────────────────────────────────
-- Departments (BNMIT actual departments)
-- ───────────────────────────────────────────────────────────────────────────
INSERT INTO departments (dept_code, dept_name, hod_name) VALUES
('CSE',  'Computer Science & Engineering',   'Dr. Sahana Devi K J'),
('ECE',  'Electronics & Communication',      'Dr. P A Vijaya'),
('ISE',  'Information Science & Engineering','Dr. Thippeswamy M N'),
('ME',   'Mechanical Engineering',           'Dr. Tilak C K'),
('CIVIL','Civil Engineering',                'Dr. Yogesh Kumar B G'),
('EEE',  'Electrical & Electronics',         'Dr. Suresh D S'),
('MBA',  'Master of Business Administration','Dr. Padmaja Y'),
('MCA',  'Master of Computer Applications',  'Dr. Anitha A');

-- ───────────────────────────────────────────────────────────────────────────
-- Roles
-- ───────────────────────────────────────────────────────────────────────────
INSERT INTO roles (role_name, permissions) VALUES
('student',  'report_create,report_view_own'),
('staff',    'report_create,report_view_own,announcement_view'),
('security', 'report_create,report_view_all,report_resolve,announcement_create,slot_update'),
('admin',    'full_access');

-- ───────────────────────────────────────────────────────────────────────────
-- Users
-- ───────────────────────────────────────────────────────────────────────────
INSERT INTO users (firebase_uid, email, full_name, phone, role_id, dept_id, usn, is_verified) VALUES
('fb_uid_001', 'yadhunandan@bnmit.in',    'Yadhunandan M',    '9876543210', 1, 1, '1BG21CS045', TRUE),
('fb_uid_002', 'priyanka.s@bnmit.in',     'Priyanka S',       '9876543211', 1, 1, '1BG21CS067', TRUE),
('fb_uid_003', 'rahul.k@bnmit.in',        'Rahul K',          '9876543212', 1, 2, '1BG21EC012', TRUE),
('fb_uid_004', 'ananya.p@bnmit.in',       'Ananya P',         '9876543213', 1, 3, '1BG21IS034', TRUE),
('fb_uid_005', 'kiran.b@bnmit.in',        'Kiran B',          '9876543214', 1, 4, '1BG21ME089', TRUE);

INSERT INTO users (firebase_uid, email, full_name, phone, role_id, dept_id, employee_id, is_verified) VALUES
('fb_uid_101', 'prof.sahana@bnmit.in',    'Dr. Sahana Devi',  '9988776655', 2, 1, 'EMP001', TRUE),
('fb_uid_102', 'prof.pavijaya@bnmit.in',  'Dr. P A Vijaya',   '9988776656', 2, 2, 'EMP002', TRUE);

INSERT INTO users (firebase_uid, email, full_name, phone, role_id, is_verified) VALUES
('fb_uid_201', 'security.main@bnmit.in',  'Ramesh Kumar (Security)', '9123456789', 3, TRUE),
('fb_uid_202', 'security.gate2@bnmit.in', 'Suresh G (Security)',     '9123456790', 3, TRUE),
('fb_uid_301', 'admin@bnmit.in',          'BNMIT Admin',             '9123456700', 4, TRUE);

-- ───────────────────────────────────────────────────────────────────────────
-- Parking Zones
-- ───────────────────────────────────────────────────────────────────────────
INSERT INTO parking_zones (zone_code, zone_name, zone_type, total_capacity, current_occupied) VALUES
('BLK_A',   'Block A Parking',          'student',     120, 87),
('BLK_B',   'Block B Parking',          'student',     80,  62),
('BLK_C',   'Block C Parking',          'student',     60,  41),
('FAC_LOT', 'Faculty Parking',          'faculty',     40,  28),
('VIS_LOT', 'Visitor Parking',          'visitor',     25,  8),
('MAIN_GT', 'Main Gate Area',           'restricted',  10,  3);

-- ───────────────────────────────────────────────────────────────────────────
-- Report Reasons
-- ───────────────────────────────────────────────────────────────────────────
INSERT INTO report_reasons (reason_code, reason_label, severity, description) VALUES
('blocking_exit',  'Blocking Exit',  'critical', 'Vehicle is blocking a gate or emergency exit'),
('wrong_zone',     'Wrong Zone',     'medium',   'Parked in faculty/visitor only area'),
('no_permit',      'No Permit',      'medium',   'Outsider vehicle without valid pass'),
('double_parked',  'Double Parked',  'high',     'Parked alongside another car, blocking it'),
('emergency',      'Emergency',      'critical', 'Urgent situation requiring immediate action'),
('fire_hydrant',   'Near Fire Hydrant', 'critical', 'Parked too close to fire safety equipment'),
('disabled_spot',  'In Disabled Spot',  'high', 'Occupying reserved accessible parking');

-- ───────────────────────────────────────────────────────────────────────────
-- Vehicles
-- ───────────────────────────────────────────────────────────────────────────
INSERT INTO vehicles (plate_number, owner_user_id, vehicle_type, make_model, color, is_permit_valid) VALUES
('KA05MN1234', 1, 'two_wheeler', 'Honda Activa 6G',  'Black',  TRUE),
('KA05AB5678', 2, 'four_wheeler', 'Maruti Swift',    'Red',    TRUE),
('KA05XY9012', 3, 'two_wheeler', 'Bajaj Pulsar 150', 'Blue',   TRUE),
('KA05PQ3456', 4, 'four_wheeler', 'Hyundai i20',     'White',  TRUE),
('KA05RS7890', 5, 'two_wheeler', 'TVS Jupiter',      'Grey',   TRUE),
('KA05FAC001', 6, 'four_wheeler', 'Toyota Innova',   'Silver', TRUE),
('KA05FAC002', 7, 'four_wheeler', 'Honda City',      'White',  TRUE),
('KA01UNKWN1', NULL, 'four_wheeler', 'Unknown',       'Black',  FALSE),
('KA02UNKWN2', NULL, 'two_wheeler',  'Unknown',       'Red',    FALSE);

-- ───────────────────────────────────────────────────────────────────────────
-- Sample Reports
-- ───────────────────────────────────────────────────────────────────────────
INSERT INTO reports (firestore_id, reported_plate, reporter_user_id, reason_id, zone_id, note, status, reported_at, resolved_at, resolved_by_user_id) VALUES
('fs_rpt_001', 'KA01UNKWN1', 1, 1, 1, 'White SUV blocking main exit gate', 'resolved', '2026-05-15 09:23:00', '2026-05-15 09:51:00', 8),
('fs_rpt_002', 'KA02UNKWN2', 2, 4, 2, 'Bike parked next to my car, can\'t move', 'resolved', '2026-05-15 11:42:00', '2026-05-15 12:15:00', 8),
('fs_rpt_003', 'KA01UNKWN1', 3, 2, 4, 'Outsider parked in faculty zone', 'pending', '2026-05-17 14:18:00', NULL, NULL),
('fs_rpt_004', 'KA02UNKWN2', 4, 1, 6, 'Vehicle abandoned near main gate', 'pending', '2026-05-18 10:05:00', NULL, NULL),
('fs_rpt_005', 'KA01UNKWN1', 5, 5, 1, 'Emergency - student needs to leave urgently', 'resolved', '2026-05-18 16:30:00', '2026-05-18 16:42:00', 9);

-- ───────────────────────────────────────────────────────────────────────────
-- Sample Announcements
-- ───────────────────────────────────────────────────────────────────────────
INSERT INTO parking_announcements (title, message, status_type, posted_by_user_id, valid_until, is_active) VALUES
('Parking Available', 'All zones have open slots. Park as usual.', 'OPEN', 8, NULL, TRUE);

INSERT INTO parking_announcements (title, message, status_type, posted_by_user_id, posted_at, valid_until, is_active) VALUES
('Block A Maintenance', 'Block A will be closed for resurfacing on May 25.', 'LIMITED', 8, '2026-05-18 09:00:00', '2026-05-25 18:00:00', TRUE);

-- ───────────────────────────────────────────────────────────────────────────
-- Sample Slot Logs (last 24 hours)
-- ───────────────────────────────────────────────────────────────────────────
INSERT INTO slot_logs (zone_id, action, logged_by_user_id, logged_at) VALUES
(1, 'vehicle_in',  8, '2026-05-18 08:15:00'),
(1, 'vehicle_in',  8, '2026-05-18 08:32:00'),
(1, 'vehicle_in',  8, '2026-05-18 08:47:00'),
(2, 'vehicle_in',  8, '2026-05-18 08:50:00'),
(1, 'vehicle_out', 8, '2026-05-18 17:20:00'),
(1, 'vehicle_out', 8, '2026-05-18 17:35:00'),
(2, 'vehicle_out', 8, '2026-05-18 17:45:00');

-- ═══════════════════════════════════════════════════════════════════════════
-- Verification queries (uncomment to test)
-- ═══════════════════════════════════════════════════════════════════════════
-- SELECT * FROM vw_reports_full;
-- SELECT * FROM vw_zone_stats;
-- SELECT * FROM vw_daily_report_summary;
