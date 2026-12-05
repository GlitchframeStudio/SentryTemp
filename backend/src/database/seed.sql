-- =====================================================
-- SentryTemp Enterprise - Seed Data
-- Realistic test data for development and testing
-- =====================================================

-- Clear existing data
TRUNCATE TABLE security_events, data_breaches, network_devices, network_events, 
             assets, asset_maintenance, dlp_policies, dlp_violations, 
             audit_logs, firewall_rules, user_sessions, users CASCADE;

-- Reset sequences
ALTER SEQUENCE users_id_seq RESTART WITH 1;
ALTER SEQUENCE security_events_id_seq RESTART WITH 1;
ALTER SEQUENCE data_breaches_id_seq RESTART WITH 1;
ALTER SEQUENCE network_devices_id_seq RESTART WITH 1;
ALTER SEQUENCE network_events_id_seq RESTART WITH 1;
ALTER SEQUENCE assets_id_seq RESTART WITH 1;
ALTER SEQUENCE asset_maintenance_id_seq RESTART WITH 1;
ALTER SEQUENCE dlp_policies_id_seq RESTART WITH 1;
ALTER SEQUENCE dlp_violations_id_seq RESTART WITH 1;
ALTER SEQUENCE audit_logs_id_seq RESTART WITH 1;

-- =====================================================
-- USERS (password is 'password123' hashed with bcrypt)
-- =====================================================

INSERT INTO users (username, email, password_hash, full_name, role, department, status, last_login, created_at) VALUES
-- Admin users
('admin', 'admin@SentryTemp.io', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5ajGZ8p/8VQD6', 'System Administrator', 'admin', 'IT Security', 'active', NOW() - INTERVAL '2 hours', NOW() - INTERVAL '180 days'),
('john.doe', 'john.doe@SentryTemp.io', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5ajGZ8p/8VQD6', 'John Doe', 'admin', 'IT Security', 'active', NOW() - INTERVAL '1 day', NOW() - INTERVAL '150 days'),

-- Analyst users
('sarah.smith', 'sarah.smith@SentryTemp.io', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5ajGZ8p/8VQD6', 'Sarah Smith', 'analyst', 'Security Operations', 'active', NOW() - INTERVAL '3 hours', NOW() - INTERVAL '120 days'),
('mike.johnson', 'mike.johnson@SentryTemp.io', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5ajGZ8p/8VQD6', 'Mike Johnson', 'analyst', 'Network Security', 'active', NOW() - INTERVAL '5 hours', NOW() - INTERVAL '90 days'),
('emily.chen', 'emily.chen@SentryTemp.io', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5ajGZ8p/8VQD6', 'Emily Chen', 'analyst', 'Threat Intelligence', 'active', NOW() - INTERVAL '12 hours', NOW() - INTERVAL '75 days'),

-- Regular users
('alex.martinez', 'alex.martinez@SentryTemp.io', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5ajGZ8p/8VQD6', 'Alex Martinez', 'user', 'Engineering', 'active', NOW() - INTERVAL '1 day', NOW() - INTERVAL '60 days'),
('lisa.brown', 'lisa.brown@SentryTemp.io', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5ajGZ8p/8VQD6', 'Lisa Brown', 'user', 'Finance', 'active', NOW() - INTERVAL '2 days', NOW() - INTERVAL '45 days'),
('david.lee', 'david.lee@SentryTemp.io', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5ajGZ8p/8VQD6', 'David Lee', 'user', 'Human Resources', 'active', NOW() - INTERVAL '3 days', NOW() - INTERVAL '30 days'),

-- Auditor
('jane.wilson', 'jane.wilson@SentryTemp.io', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5ajGZ8p/8VQD6', 'Jane Wilson', 'auditor', 'Compliance', 'active', NOW() - INTERVAL '6 hours', NOW() - INTERVAL '100 days'),

-- Inactive/Locked users for testing
('test.inactive', 'inactive@SentryTemp.io', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5ajGZ8p/8VQD6', 'Inactive User', 'user', 'Testing', 'inactive', NOW() - INTERVAL '60 days', NOW() - INTERVAL '200 days'),
('test.locked', 'locked@SentryTemp.io', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5ajGZ8p/8VQD6', 'Locked User', 'user', 'Testing', 'locked', NOW() - INTERVAL '30 days', NOW() - INTERVAL '150 days');

-- =====================================================
-- SECURITY EVENTS
-- =====================================================

INSERT INTO security_events (event_type, severity, source, destination, description, details, status, assigned_to, created_at) VALUES
-- Critical events
('ransomware_detected', 'critical', '192.168.1.105', '10.0.0.50', 'Ransomware activity detected on file server', '{"files_affected": 1234, "encryption_type": "AES-256", "ransom_note": "YOUR_FILES_ENCRYPTED.txt"}', 'investigating', 3, NOW() - INTERVAL '2 hours'),
('data_exfiltration', 'critical', '172.16.0.88', '203.0.113.45', 'Large data transfer to external IP detected', '{"bytes_transferred": 5368709120, "duration_minutes": 45, "protocol": "HTTPS"}', 'open', 3, NOW() - INTERVAL '30 minutes'),
('privilege_escalation', 'critical', '192.168.1.67', 'DC01', 'Unauthorized privilege escalation attempt on domain controller', '{"account": "user_alex", "target_privilege": "Domain Admin", "method": "kerberoasting"}', 'open', 2, NOW() - INTERVAL '1 hour'),

-- High severity events
('brute_force_attack', 'high', '198.51.100.44', '192.168.1.10', 'Multiple failed SSH login attempts detected', '{"attempts": 156, "target_account": "root", "duration_minutes": 10}', 'resolved', 3, NOW() - INTERVAL '5 hours'),
('malware_detected', 'high', '192.168.1.92', NULL, 'Trojan malware detected and quarantined', '{"malware_type": "Trojan.GenericKD.123456", "file_path": "C:\\\\Users\\\\Downloads\\\\invoice.exe"}', 'resolved', 4, NOW() - INTERVAL '12 hours'),
('sql_injection_attempt', 'high', '203.0.113.78', '192.168.1.50', 'SQL injection attempt on web application', '{"target_url": "/api/users", "payload": "1\\' OR \\'1\\'=\\'1", "blocked": true}', 'resolved', 5, NOW() - INTERVAL '1 day'),
('unauthorized_access', 'high', '192.168.1.156', '10.0.0.25', 'Unauthorized access attempt to restricted network segment', '{"source_mac": "00:1B:44:11:3A:B7", "target_vlan": "VLAN100_Restricted"}', 'investigating', 3, NOW() - INTERVAL '3 hours'),

-- Medium severity events  
('suspicious_network_scan', 'medium', '192.168.1.78', '192.168.1.0/24', 'Port scanning activity detected', '{"ports_scanned": 65535, "scan_type": "SYN", "duration_seconds": 120}', 'resolved', 4, NOW() - INTERVAL '2 days'),
('phishing_email_detected', 'medium', 'external', 'lisa.brown@SentryTemp.io', 'Phishing email quarantined', '{"subject": "Urgent: Verify Your Account", "sender": "support@fak3-bank.com"}', 'resolved', 5, NOW() - INTERVAL '1 day'),
('unusual_outbound_traffic', 'medium', '192.168.1.99', '198.51.100.89', 'Unusual outbound traffic pattern detected', '{"bytes_per_second": 1048576, "duration_minutes": 30}', 'false_positive', 4, NOW() - INTERVAL '3 days'),

-- Low severity events
('failed_login_attempt', 'low', '192.168.1.120', 'auth-server', 'Failed login attempt', '{"username": "admin", "attempts": 3}', 'resolved', NULL, NOW() - INTERVAL '4 days'),
('policy_violation', 'low', '192.168.1.34', 'proxy', 'User accessed blocked website', '{"url": "social-media-site.com", "category": "social_networking"}', 'resolved', NULL, NOW() - INTERVAL '5 days'),
('weak_password_detected', 'low', NULL, NULL, 'Weak password detected during security audit', '{"account": "user_david", "strength_score": 2}', 'resolved', NULL, NOW() - INTERVAL '6 days'),

-- Informational events
('system_update', 'info', 'update-server', 'all-systems', 'Security patches applied successfully', '{"patches_applied": 15, "systems_updated": 45}', 'resolved', NULL, NOW() - INTERVAL '7 days'),
('backup_completed', 'info', 'backup-server', 'storage', 'Automated backup completed', '{"backup_size_gb": 250, "duration_minutes": 120}', 'resolved', NULL, NOW() - INTERVAL '8 days');

-- =====================================================
-- DATA BREACHES
-- =====================================================

INSERT INTO data_breaches (organization, breach_date, discovered_date, affected_records, data_types, severity, description, source, status, created_at) VALUES
('TechCorp Industries', '2024-09-15', '2024-09-20', 2500000, ARRAY['email', 'password_hash', 'name', 'phone'], 'critical', 'Database breach exposing customer credentials', 'Dark web monitoring', 'mitigated', NOW() - INTERVAL '45 days'),
('Global Finance Co', '2024-10-01', '2024-10-05', 850000, ARRAY['ssn', 'credit_card', 'address', 'dob'], 'critical', 'Financial data breach via SQL injection', 'Internal audit', 'investigating', NOW() - INTERVAL '30 days'),
('Healthcare Plus', '2024-08-20', '2024-09-10', 1200000, ARRAY['medical_records', 'ssn', 'insurance'], 'critical', 'Ransomware attack compromising patient data', 'Ransom demand', 'resolved', NOW() - INTERVAL '60 days'),
('Retail Chain XYZ', '2024-10-10', '2024-10-12', 500000, ARRAY['email', 'purchase_history', 'address'], 'high', 'E-commerce platform breach', 'Security researcher report', 'mitigated', NOW() - INTERVAL '20 days'),
('University System', '2024-09-25', '2024-09-28', 150000, ARRAY['email', 'student_id', 'grades'], 'high', 'Misconfigured cloud storage bucket', 'Automated scan', 'resolved', NOW() - INTERVAL '35 days'),
('Social Platform', '2024-10-18', '2024-10-20', 3500000, ARRAY['email', 'username', 'profile_data'], 'medium', 'API vulnerability exposing user profiles', 'Bug bounty program', 'active', NOW() - INTERVAL '12 days'),
('Gaming Company', '2024-07-30', '2024-08-15', 4200000, ARRAY['email', 'username', 'password_hash'], 'medium', 'Third-party vendor breach', 'Vendor notification', 'resolved', NOW() - INTERVAL '90 days'),
('Government Agency', '2024-10-22', '2024-10-23', 75000, ARRAY['email', 'employee_id', 'clearance_level'], 'high', 'Insider threat - unauthorized data access', 'Internal investigation', 'investigating', NOW() - INTERVAL '8 days');

-- =====================================================
-- NETWORK DEVICES
-- =====================================================

INSERT INTO network_devices (device_name, device_type, ip_address, mac_address, location, status, firmware_version, vendor, model, ports_open, vulnerabilities, last_seen, created_at) VALUES
-- Core infrastructure
('CORE-ROUTER-01', 'router', '10.0.0.1', '00:1A:2B:3C:4D:01', 'Data Center - Rack A1', 'active', '15.7.2', 'Cisco', 'ASR 1001-X', 4, 0, NOW() - INTERVAL '5 minutes', NOW() - INTERVAL '365 days'),
('CORE-SWITCH-01', 'switch', '10.0.0.2', '00:1A:2B:3C:4D:02', 'Data Center - Rack A2', 'active', '16.12.5', 'Cisco', 'Catalyst 9300', 48, 1, NOW() - INTERVAL '3 minutes', NOW() - INTERVAL '365 days'),
('CORE-SWITCH-02', 'switch', '10.0.0.3', '00:1A:2B:3C:4D:03', 'Data Center - Rack A3', 'active', '16.12.5', 'Cisco', 'Catalyst 9300', 48, 1, NOW() - INTERVAL '4 minutes', NOW() - INTERVAL '365 days'),
('FIREWALL-01', 'firewall', '10.0.0.10', '00:1A:2B:3C:4D:10', 'Data Center - Perimeter', 'active', '9.18.1', 'Palo Alto', 'PA-5220', 8, 0, NOW() - INTERVAL '2 minutes', NOW() - INTERVAL '300 days'),
('FIREWALL-02', 'firewall', '10.0.0.11', '00:1A:2B:3C:4D:11', 'Data Center - Perimeter', 'active', '9.18.1', 'Palo Alto', 'PA-5220', 8, 0, NOW() - INTERVAL '2 minutes', NOW() - INTERVAL '300 days'),

-- Servers
('WEB-SERVER-01', 'server', '192.168.1.50', '00:1A:2B:3C:4D:50', 'Data Center - Rack B1', 'active', 'Ubuntu 22.04', 'Dell', 'PowerEdge R740', 3, 2, NOW() - INTERVAL '1 minute', NOW() - INTERVAL '180 days'),
('APP-SERVER-01', 'server', '192.168.1.51', '00:1A:2B:3C:4D:51', 'Data Center - Rack B2', 'active', 'RHEL 8.6', 'HP', 'ProLiant DL380', 5, 1, NOW() - INTERVAL '1 minute', NOW() - INTERVAL '180 days'),
('DB-SERVER-01', 'server', '192.168.1.52', '00:1A:2B:3C:4D:52', 'Data Center - Rack B3', 'active', 'Ubuntu 22.04', 'Dell', 'PowerEdge R740', 2, 0, NOW() - INTERVAL '1 minute', NOW() - INTERVAL '180 days'),
('FILE-SERVER-01', 'server', '192.168.1.53', '00:1A:2B:3C:4D:53', 'Data Center - Rack B4', 'active', 'Windows Server 2022', 'Dell', 'PowerEdge R740', 4, 3, NOW() - INTERVAL '30 minutes', NOW() - INTERVAL '200 days'),

-- Access points
('AP-OFFICE-01', 'access_point', '192.168.2.10', '00:1A:2B:3C:4D:A1', 'Office - Floor 1', 'active', '8.10.162.0', 'Ubiquiti', 'UniFi AP AC Pro', 0, 0, NOW() - INTERVAL '10 minutes', NOW() - INTERVAL '150 days'),
('AP-OFFICE-02', 'access_point', '192.168.2.11', '00:1A:2B:3C:4D:A2', 'Office - Floor 2', 'active', '8.10.162.0', 'Ubiquiti', 'UniFi AP AC Pro', 0, 0, NOW() - INTERVAL '8 minutes', NOW() - INTERVAL '150 days'),
('AP-OFFICE-03', 'access_point', '192.168.2.12', '00:1A:2B:3C:4D:A3', 'Office - Floor 3', 'active', '8.10.162.0', 'Ubiquiti', 'UniFi AP AC Pro', 0, 0, NOW() - INTERVAL '7 minutes', NOW() - INTERVAL '150 days'),

-- Workstations
('WS-ENG-001', 'workstation', '192.168.3.10', '00:1A:2B:3C:4D:W1', 'Engineering - Desk 10', 'active', 'Windows 11 22H2', 'Dell', 'Precision 5570', 0, 1, NOW() - INTERVAL '2 hours', NOW() - INTERVAL '90 days'),
('WS-ENG-002', 'workstation', '192.168.3.11', '00:1A:2B:3C:4D:W2', 'Engineering - Desk 11', 'active', 'macOS 14.0', 'Apple', 'MacBook Pro M3', 0, 0, NOW() - INTERVAL '1 hour', NOW() - INTERVAL '90 days'),
('WS-HR-001', 'workstation', '192.168.3.20', '00:1A:2B:3C:4D:W3', 'HR - Desk 01', 'active', 'Windows 11 22H2', 'HP', 'EliteBook 850', 0, 2, NOW() - INTERVAL '3 hours', NOW() - INTERVAL '120 days'),
('WS-FIN-001', 'workstation', '192.168.3.30', '00:1A:2B:3C:4D:W4', 'Finance - Desk 05', 'active', 'Windows 11 22H2', 'Lenovo', 'ThinkPad X1', 0, 1, NOW() - INTERVAL '4 hours', NOW() - INTERVAL '100 days'),

-- IoT devices
('PRINTER-01', 'printer', '192.168.4.10', '00:1A:2B:3C:4D:P1', 'Office - Print Room', 'active', '2.14.5', 'HP', 'LaserJet Enterprise', 2, 5, NOW() - INTERVAL '1 day', NOW() - INTERVAL '200 days'),
('CAMERA-LOBBY', 'camera', '192.168.5.10', '00:1A:2B:3C:4D:C1', 'Building - Lobby', 'active', '5.7.3', 'Hikvision', 'DS-2CD2385', 1, 8, NOW() - INTERVAL '5 minutes', NOW() - INTERVAL '250 days'),
('CAMERA-PARKING', 'camera', '192.168.5.11', '00:1A:2B:3C:4D:C2', 'Building - Parking', 'active', '5.7.3', 'Hikvision', 'DS-2CD2385', 1, 8, NOW() - INTERVAL '6 minutes', NOW() - INTERVAL '250 days'),

-- Maintenance/Quarantined devices
('OLD-SERVER-03', 'server', '192.168.1.99', '00:1A:2B:3C:4D:99', 'Data Center - Storage', 'maintenance', 'Ubuntu 18.04', 'HP', 'ProLiant DL360', 0, 15, NOW() - INTERVAL '7 days', NOW() - INTERVAL '500 days'),
('SUSPECT-PC-01', 'workstation', '192.168.3.199', '00:1A:2B:3C:4D:S1', 'IT Lab - Quarantine', 'quarantined', 'Windows 10', 'Generic', 'Unknown', 0, 25, NOW() - INTERVAL '3 days', NOW() - INTERVAL '10 days');

-- =====================================================
-- NETWORK EVENTS
-- =====================================================

INSERT INTO network_events (device_id, event_type, severity, source_ip, destination_ip, port, protocol, description, bandwidth_used, packet_count, created_at) VALUES
(1, 'high_traffic', 'medium', '10.0.0.1', '192.168.1.50', 443, 'HTTPS', 'High traffic volume detected', 10485760000, 1500000, NOW() - INTERVAL '1 hour'),
(4, 'blocked_connection', 'high', '203.0.113.45', '192.168.1.50', 22, 'SSH', 'Blocked SSH connection from untrusted IP', 0, 15, NOW() - INTERVAL '2 hours'),
(6, 'port_scan', 'medium', '192.168.3.10', '192.168.1.0/24', NULL, 'TCP', 'Port scanning detected', 102400, 65535, NOW() - INTERVAL '3 hours'),
(10, 'bandwidth_spike', 'low', '192.168.1.53', '10.0.0.100', 445, 'SMB', 'Unusual bandwidth spike', 52428800000, 50000, NOW() - INTERVAL '5 hours'),
(11, 'connection_established', 'info', '192.168.2.10', '8.8.8.8', 53, 'DNS', 'DNS query', 512, 1, NOW() - INTERVAL '10 minutes'),
(15, 'failed_authentication', 'medium', '192.168.3.10', '192.168.1.52', 5432, 'PostgreSQL', 'Multiple failed database login attempts', 2048, 25, NOW() - INTERVAL '1 day'),
(18, 'malware_communication', 'critical', '192.168.3.20', '198.51.100.123', 8080, 'HTTP', 'Suspected malware C2 communication', 1048576, 150, NOW() - INTERVAL '6 hours'),
(20, 'ddos_attempt', 'critical', 'multiple', '192.168.1.50', 80, 'HTTP', 'Distributed denial of service attempt', 104857600000, 5000000, NOW() - INTERVAL '12 hours');

-- =====================================================
-- ASSETS
-- =====================================================

INSERT INTO assets (asset_name, asset_type, asset_tag, serial_number, location, department, assigned_to, status, purchase_date, warranty_expiry, last_maintenance, value, notes, created_at) VALUES
-- IT Equipment
('Dell PowerEdge R740 #1', 'Server', 'SRV-001', 'DPR740-2023-001', 'Data Center Rack B1', 'IT', NULL, 'active', '2023-01-15', '2026-01-15', '2024-09-01', 8500.00, 'Primary web server', NOW() - INTERVAL '180 days'),
('Dell PowerEdge R740 #2', 'Server', 'SRV-002', 'DPR740-2023-002', 'Data Center Rack B3', 'IT', NULL, 'active', '2023-01-15', '2026-01-15', '2024-09-01', 8500.00, 'Database server', NOW() - INTERVAL '180 days'),
('Cisco ASR 1001-X Router', 'Network Equipment', 'NET-001', 'CASR1001X-2022-001', 'Data Center Rack A1', 'IT', NULL, 'active', '2022-06-01', '2025-06-01', '2024-08-15', 15000.00, 'Core network router', NOW() - INTERVAL '365 days'),
('Palo Alto PA-5220', 'Security Equipment', 'SEC-001', 'PA5220-2023-001', 'Data Center Perimeter', 'IT Security', NULL, 'active', '2023-03-10', '2026-03-10', '2024-10-01', 45000.00, 'Next-gen firewall', NOW() - INTERVAL '300 days'),

-- Workstations
('Dell Precision 5570', 'Laptop', 'LAP-001', 'DP5570-2024-001', 'Engineering Desk 10', 'Engineering', 'Alex Martinez', 'active', '2024-01-20', '2027-01-20', NULL, 2800.00, 'Engineering workstation', NOW() - INTERVAL '90 days'),
('MacBook Pro M3', 'Laptop', 'LAP-002', 'MBP-2024-001', 'Engineering Desk 11', 'Engineering', 'Sarah Smith', 'active', '2024-02-01', '2027-02-01', NULL, 3200.00, 'Development machine', NOW() - INTERVAL '90 days'),
('HP EliteBook 850', 'Laptop', 'LAP-003', 'HPE850-2023-001', 'HR Desk 01', 'Human Resources', 'David Lee', 'active', '2023-11-15', '2026-11-15', '2024-06-01', 1800.00, 'HR staff laptop', NOW() - INTERVAL '120 days'),
('Lenovo ThinkPad X1', 'Laptop', 'LAP-004', 'LTX1-2024-001', 'Finance Desk 05', 'Finance', 'Lisa Brown', 'active', '2024-03-01', '2027-03-01', NULL, 2100.00, 'Finance workstation', NOW() - INTERVAL '100 days'),

-- Office Equipment
('HP LaserJet Enterprise', 'Printer', 'PRT-001', 'HPLJE-2022-001', 'Office Print Room', 'Administration', NULL, 'active', '2022-08-01', '2025-08-01', '2024-07-15', 3500.00, 'Main office printer', NOW() - INTERVAL '200 days'),
('Cisco IP Phone 8861', 'Phone System', 'PHN-001', 'CIP8861-2023-001', 'Office Floor 1', 'IT', NULL, 'active', '2023-05-10', '2026-05-10', NULL, 450.00, 'VoIP phone system', NOW() - INTERVAL '150 days'),
('APC Smart-UPS 3000', 'UPS', 'UPS-001', 'APC3000-2023-001', 'Data Center', 'IT', NULL, 'active', '2023-02-15', '2026-02-15', '2024-09-20', 1800.00, 'Backup power supply', NOW() - INTERVAL '280 days'),

-- Security Equipment
('Hikvision DS-2CD2385', 'Security Camera', 'CAM-001', 'HIK2385-2023-001', 'Building Lobby', 'Security', NULL, 'active', '2023-04-01', '2026-04-01', '2024-08-01', 350.00, 'Lobby security camera', NOW() - INTERVAL '250 days'),
('HID ProxPro Reader', 'Access Control', 'ACS-001', 'HID-2023-001', 'Main Entrance', 'Security', NULL, 'active', '2023-03-20', '2028-03-20', NULL, 280.00, 'Card access reader', NOW() - INTERVAL '260 days'),

-- Retired/Maintenance
('Old HP ProLiant DL360', 'Server', 'SRV-099', 'HPD360-2018-001', 'Storage Room', 'IT', NULL, 'retired', '2018-05-01', '2021-05-01', '2021-03-01', 5000.00, 'Retired server - pending disposal', NOW() - INTERVAL '500 days'),
('Faulty Network Switch', 'Network Equipment', 'NET-099', 'SWITCH-2020-099', 'IT Lab', 'IT', NULL, 'maintenance', '2020-06-15', '2023-06-15', '2024-10-15', 800.00, 'Under repair - port failure', NOW() - INTERVAL '400 days');

-- =====================================================
-- ASSET MAINTENANCE
-- =====================================================

INSERT INTO asset_maintenance (asset_id, maintenance_type, description, performed_by, cost, scheduled_date, completed_date, status, notes, created_at) VALUES
(1, 'Preventive', 'Firmware update and hardware inspection', 'John Doe', 150.00, '2024-09-01', '2024-09-01', 'completed', 'All systems nominal', NOW() - INTERVAL '60 days'),
(2, 'Preventive', 'Database optimization and backup verification', 'Sarah Smith', 120.00, '2024-09-01', '2024-09-01', 'completed', 'Performance improved', NOW() - INTERVAL '60 days'),
(3, 'Corrective', 'Replace failed network card', 'Mike Johnson', 280.00, '2024-08-15', '2024-08-15', 'completed', 'Card replaced, system operational', NOW() - INTERVAL '75 days'),
(4, 'Preventive', 'Security policy update and log review', 'Emily Chen', 200.00, '2024-10-01', '2024-10-01', 'completed', 'No issues found', NOW() - INTERVAL '30 days'),
(7, 'Corrective', 'Battery replacement', 'John Doe', 85.00, '2024-06-01', '2024-06-02', 'completed', 'Battery replaced successfully', NOW() - INTERVAL '120 days'),
(9, 'Preventive', 'Toner replacement and cleaning', 'IT Support', 120.00, '2024-07-15', '2024-07-15', 'completed', 'Routine maintenance', NOW() - INTERVAL '90 days'),
(11, 'Preventive', 'UPS battery test and calibration', 'Mike Johnson', 95.00, '2024-09-20', '2024-09-20', 'completed', 'Batteries at 98% capacity', NOW() - INTERVAL '40 days'),
(12, 'Corrective', 'Camera lens cleaning and firmware update', 'Security Team', 50.00, '2024-08-01', '2024-08-01', 'completed', 'Image quality restored', NOW() - INTERVAL '80 days'),
(14, 'Inspection', 'End-of-life assessment', 'John Doe', 0.00, '2021-03-01', '2021-03-01', 'completed', 'Recommended for disposal', NOW() - INTERVAL '500 days'),
(15, 'Corrective', 'Diagnose port failure', 'Mike Johnson', 180.00, '2024-10-15', NULL, 'scheduled', 'Awaiting replacement parts', NOW() - INTERVAL '15 days');

-- =====================================================
-- DLP POLICIES
-- =====================================================

INSERT INTO dlp_policies (policy_name, description, policy_type, data_categories, severity, enforcement_action, status, monitored_locations, excluded_users, trigger_count, last_triggered, created_by, created_at) VALUES
('PII Protection Policy', 'Prevent unauthorized sharing of personally identifiable information', 'content_inspection', ARRAY['ssn', 'credit_card', 'passport'], 'critical', 'block', 'active', ARRAY['email', 'usb', 'cloud'], ARRAY['admin@SentryTemp.io'], 156, NOW() - INTERVAL '2 hours', 1, NOW() - INTERVAL '200 days'),
('Financial Data Protection', 'Monitor and control access to financial records', 'content_inspection', ARRAY['financial_records', 'bank_account', 'tax_documents'], 'critical', 'block', 'active', ARRAY['email', 'ftp', 'cloud'], ARRAY[], 89, NOW() - INTERVAL '1 day', 1, NOW() - INTERVAL '180 days'),
('HIPAA Compliance Policy', 'Ensure compliance with HIPAA regulations for health data', 'content_inspection', ARRAY['medical_records', 'health_insurance'], 'critical', 'block', 'active', ARRAY['email', 'usb', 'print'], ARRAY[], 45, NOW() - INTERVAL '3 hours', 1, NOW() - INTERVAL '150 days'),
('Intellectual Property Policy', 'Protect company trade secrets and IP', 'keyword_matching', ARRAY['source_code', 'patents', 'designs'], 'high', 'alert', 'active', ARRAY['email', 'cloud', 'usb'], ARRAY['john.doe@SentryTemp.io'], 234, NOW() - INTERVAL '5 hours', 2, NOW() - INTERVAL '120 days'),
('Customer Data Policy', 'Monitor customer information handling', 'content_inspection', ARRAY['customer_list', 'contact_info'], 'high', 'alert', 'active', ARRAY['email', 'cloud'], ARRAY[], 78, NOW() - INTERVAL '12 hours', 3, NOW() - INTERVAL '100 days'),
('Confidential Documents Policy', 'Control distribution of confidential documents', 'file_type', ARRAY['confidential_files'], 'medium', 'quarantine', 'active', ARRAY['email', 'usb'], ARRAY[], 23, NOW() - INTERVAL '2 days', 3, NOW() - INTERVAL '90 days'),
('Password Protection Policy', 'Detect and prevent password sharing', 'keyword_matching', ARRAY['credentials'], 'medium', 'alert', 'active', ARRAY['email', 'chat'], ARRAY[], 12, NOW() - INTERVAL '4 days', 4, NOW() - INTERVAL '60 days'),
('Encryption Policy', 'Ensure sensitive data is encrypted', 'encryption_check', ARRAY['all_categories'], 'high', 'block', 'active', ARRAY['usb', 'cloud'], ARRAY[], 67, NOW() - INTERVAL '1 day', 5, NOW() - INTERVAL '75 days'),
('External Email Monitor', 'Monitor emails to external domains', 'recipient_check', ARRAY['all_categories'], 'low', 'log', 'active', ARRAY['email'], ARRAY[], 1456, NOW() - INTERVAL '30 minutes', 2, NOW() - INTERVAL '200 days'),
('Test Policy - Inactive', 'Testing policy - currently disabled', 'content_inspection', ARRAY['test_data'], 'low', 'log', 'inactive', ARRAY['email'], ARRAY[], 0, NULL, 1, NOW() - INTERVAL '30 days');

-- =====================================================
-- DLP VIOLATIONS
-- =====================================================

INSERT INTO dlp_violations (policy_id, user_id, violation_type, severity, file_name, file_size, file_hash, destination, action_taken, detection_method, detection_confidence, status, notes, investigated_by, detected_at, resolved_at) VALUES
-- Critical violations
(1, 7, 'unauthorized_transfer', 'critical', 'customer_database.xlsx', 2458624, 'a1b2c3d4e5f6...', 'personal-email@gmail.com', 'blocked', 'content_inspection', 98, 'resolved', 'User attempted to email customer PII to personal account. Employee counseled on data handling policies.', 3, NOW() - INTERVAL '2 hours', NOW() - INTERVAL '1 hour'),
(2, 8, 'policy_violation', 'critical', 'Q3_Financial_Report.pdf', 1245678, 'b2c3d4e5f6g7...', 'USB Drive E:\\', 'blocked', 'device_control', 95, 'investigating', 'Financial report copied to unauthorized USB device. Under investigation.', 3, NOW() - INTERVAL '5 hours', NULL),
(3, 7, 'data_leak', 'critical', 'Patient_Records_2024.csv', 8756432, 'c3d4e5f6g7h8...', 'cloud-storage.example.com', 'blocked', 'url_filtering', 99, 'open', 'Attempted upload of protected health information to unauthorized cloud service.', NULL, NOW() - INTERVAL '30 minutes', NULL),

-- High severity violations
(4, 6, 'suspicious_activity', 'high', 'source_code_v2.zip', 15728640, 'd4e5f6g7h8i9...', 'competitor-email@example.com', 'alerted', 'keyword_matching', 85, 'resolved', 'False positive - legitimate code sharing with partner company. Verified with manager.', 4, NOW() - INTERVAL '12 hours', NOW() - INTERVAL '10 hours'),
(5, 8, 'unauthorized_access', 'high', 'customer_contacts.vcf', 524288, 'e5f6g7h8i9j0...', 'cloud-sync-app', 'alerted', 'app_monitoring', 78, 'resolved', 'Unauthorized sync to personal cloud account. User reminded of policies.', 5, NOW() - INTERVAL '1 day', NOW() - INTERVAL '20 hours'),
(8, 6, 'encryption_violation', 'high', 'confidential_project.docx', 1048576, 'f6g7h8i9j0k1...', 'USB Drive F:\\', 'blocked', 'encryption_check', 92, 'investigating', 'Unencrypted confidential document on removable media.', 4, NOW() - INTERVAL '6 hours', NULL),

-- Medium severity violations
(6, 11, 'policy_violation', 'medium', 'internal_memo.pdf', 204800, 'g7h8i9j0k1l2...', 'external-printer', 'quarantined', 'print_monitoring', 72, 'resolved', 'Confidential document printed to unsecured printer. Document recovered.', 5, NOW() - INTERVAL '2 days', NOW() - INTERVAL '1 day'),
(7, 6, 'credential_exposure', 'medium', 'passwords.txt', 4096, 'h8i9j0k1l2m3...', 'team-chat@example.com', 'alerted', 'content_analysis', 88, 'resolved', 'Accidental paste of password in team chat. Passwords rotated.', 3, NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),

-- Low severity / informational
(9, 7, 'external_communication', 'low', 'meeting_notes.docx', 102400, 'i9j0k1l2m3n4...', 'client@external.com', 'logged', 'recipient_analysis', 65, 'closed', 'Routine external communication - no sensitive data detected.', NULL, NOW() - INTERVAL '4 days', NOW() - INTERVAL '4 days'),
(9, 8, 'external_communication', 'low', 'project_update.pptx', 3145728, 'j0k1l2m3n4o5...', 'partner@company.com', 'logged', 'recipient_analysis', 60, 'closed', 'Business communication with approved partner.', NULL, NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days');

-- =====================================================
-- AUDIT LOGS
-- =====================================================

INSERT INTO audit_logs (user_id, action, resource_type, resource_id, details, ip_address, user_agent, status, created_at) VALUES
-- Authentication events
(1, 'login', 'user', '1', '{"method": "password", "success": true}', '192.168.1.100', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'success', NOW() - INTERVAL '2 hours'),
(2, 'login', 'user', '2', '{"method": "password", "success": true}', '192.168.1.101', 'Mozilla/5.0 (Macintosh; Intel Mac OS X)', 'success', NOW() - INTERVAL '1 day'),
(NULL, 'login_failed', 'user', NULL, '{"email": "wrong@example.com", "reason": "invalid_credentials"}', '203.0.113.45', 'curl/7.68.0', 'failure', NOW() - INTERVAL '3 hours'),
(3, 'logout', 'user', '3', '{"session_duration_minutes": 240}', '192.168.1.102', 'Mozilla/5.0 (X11; Linux x86_64)', 'success', NOW() - INTERVAL '5 hours'),

-- User management
(1, 'user_created', 'user', '11', '{"username": "test.inactive", "role": "user"}', '192.168.1.100', 'Mozilla/5.0 (Windows NT 10.0)', 'success', NOW() - INTERVAL '200 days'),
(1, 'user_updated', 'user', '8', '{"changes": {"role": "user", "department": "Human Resources"}}', '192.168.1.100', 'Mozilla/5.0 (Windows NT 10.0)', 'success', NOW() - INTERVAL '10 days'),
(2, 'user_deleted', 'user', '99', '{"username": "old.account", "reason": "terminated"}', '192.168.1.101', 'Mozilla/5.0 (Macintosh)', 'success', NOW() - INTERVAL '30 days'),
(1, 'password_changed', 'user', '7', '{"user": "alex.martinez", "forced": false}', '192.168.1.100', 'Mozilla/5.0 (Windows NT 10.0)', 'success', NOW() - INTERVAL '15 days'),

-- Security events
(3, 'security_event_created', 'security_event', '1', '{"type": "ransomware_detected", "severity": "critical"}', '192.168.1.102', 'Mozilla/5.0 (X11; Linux)', 'success', NOW() - INTERVAL '2 hours'),
(3, 'security_event_updated', 'security_event', '4', '{"status": "resolved", "resolution": "false_positive"}', '192.168.1.102', 'Mozilla/5.0 (X11; Linux)', 'success', NOW() - INTERVAL '5 hours'),
(4, 'threat_investigation', 'security_event', '2', '{"action": "assigned", "analyst": "mike.johnson"}', '192.168.1.103', 'Mozilla/5.0 (Windows NT)', 'success', NOW() - INTERVAL '30 minutes'),

-- Asset management
(2, 'asset_created', 'asset', '1', '{"asset_name": "Dell PowerEdge R740 #1", "value": 8500}', '192.168.1.101', 'Mozilla/5.0 (Macintosh)', 'success', NOW() - INTERVAL '180 days'),
(4, 'asset_updated', 'asset', '5', '{"changes": {"status": "maintenance", "notes": "Battery replacement scheduled"}}', '192.168.1.103', 'Mozilla/5.0 (Windows NT)', 'success', NOW() - INTERVAL '60 days'),
(2, 'maintenance_scheduled', 'asset_maintenance', '1', '{"asset": "SRV-001", "type": "Preventive", "date": "2024-09-01"}', '192.168.1.101', 'Mozilla/5.0 (Macintosh)', 'success', NOW() - INTERVAL '61 days'),

-- DLP events
(1, 'dlp_policy_created', 'dlp_policy', '1', '{"policy_name": "PII Protection Policy", "enforcement": "block"}', '192.168.1.100', 'Mozilla/5.0 (Windows NT)', 'success', NOW() - INTERVAL '200 days'),
(3, 'dlp_violation_detected', 'dlp_violation', '1', '{"policy": "PII Protection Policy", "severity": "critical", "action": "blocked"}', '192.168.1.102', 'System', 'success', NOW() - INTERVAL '2 hours'),
(5, 'dlp_violation_resolved', 'dlp_violation', '4', '{"resolution": "false_positive", "notes": "Legitimate business communication"}', '192.168.1.104', 'Mozilla/5.0 (Windows NT)', 'success', NOW() - INTERVAL '10 hours'),

-- Network events
(4, 'network_device_added', 'network_device', '1', '{"device_name": "CORE-ROUTER-01", "ip": "10.0.0.1"}', '192.168.1.103', 'Mozilla/5.0 (Windows NT)', 'success', NOW() - INTERVAL '365 days'),
(4, 'network_alert', 'network_event', '7', '{"type": "malware_communication", "severity": "critical"}', '192.168.1.103', 'System', 'success', NOW() - INTERVAL '6 hours'),

-- System events
(1, 'system_settings_updated', 'system_settings', '1', '{"setting": "session_timeout", "value": "30"}', '192.168.1.100', 'Mozilla/5.0 (Windows NT)', 'success', NOW() - INTERVAL '45 days'),
(1, 'backup_completed', 'system', NULL, '{"size_gb": 250, "duration_minutes": 120, "status": "success"}', '10.0.0.1', 'Backup Service', 'success', NOW() - INTERVAL '8 days'),
(NULL, 'backup_failed', 'system', NULL, '{"error": "Network timeout", "attempted_size_gb": 250}', '10.0.0.1', 'Backup Service', 'failure', NOW() - INTERVAL '15 days');

-- =====================================================
-- FIREWALL RULES
-- =====================================================

INSERT INTO firewall_rules (rule_name, description, source, destination, port, protocol, action, priority, enabled, hit_count, last_hit, created_by, created_at) VALUES
('Allow Web Traffic', 'Allow HTTP/HTTPS traffic', 'any', '192.168.1.50', '80,443', 'TCP', 'allow', 100, true, 1250000, NOW() - INTERVAL '5 minutes', 1, NOW() - INTERVAL '365 days'),
('Allow SSH Admin', 'SSH access for admins', '192.168.1.0/24', '10.0.0.0/24', '22', 'TCP', 'allow', 200, true, 4500, NOW() - INTERVAL '1 hour', 1, NOW() - INTERVAL '365 days'),
('Block Suspicious IPs', 'Block known malicious IPs', '203.0.113.0/24', 'any', 'any', 'any', 'deny', 50, true, 15678, NOW() - INTERVAL '30 minutes', 2, NOW() - INTERVAL '180 days'),
('Allow Database Access', 'Internal database connections', '192.168.1.0/24', '192.168.1.52', '5432', 'TCP', 'allow', 150, true, 890000, NOW() - INTERVAL '2 minutes', 1, NOW() - INTERVAL '180 days'),
('Allow DNS', 'DNS queries', 'any', '8.8.8.8,8.8.4.4', '53', 'UDP', 'allow', 100, true, 2500000, NOW() - INTERVAL '1 minute', 1, NOW() - INTERVAL '365 days'),
('Block Telnet', 'Block insecure Telnet protocol', 'any', 'any', '23', 'TCP', 'deny', 75, true, 234, NOW() - INTERVAL '2 days', 2, NOW() - INTERVAL '365 days'),
('Allow VPN', 'VPN connections', 'any', '10.0.0.10', '1194', 'UDP', 'allow', 120, true, 67000, NOW() - INTERVAL '10 minutes', 1, NOW() - INTERVAL '300 days'),
('Allow Email', 'SMTP/IMAP/POP3 traffic', 'any', 'mail-server', '25,587,993,995', 'TCP', 'allow', 110, true, 450000, NOW() - INTERVAL '3 minutes', 1, NOW() - INTERVAL '365 days'),
('Block Outbound Tor', 'Block Tor network access', '192.168.0.0/16', 'tor-nodes', 'any', 'any', 'deny', 60, true, 89, NOW() - INTERVAL '5 days', 3, NOW() - INTERVAL '200 days'),
('Rate Limit Web', 'Rate limiting for web traffic', 'any', '192.168.1.50', '80,443', 'TCP', 'rate_limit', 105, true, 5600, NOW() - INTERVAL '1 hour', 2, NOW() - INTERVAL '150 days'),
('Test Rule - Disabled', 'Testing rule', 'any', 'any', '9999', 'TCP', 'allow', 999, false, 0, NULL, 1, NOW() - INTERVAL '30 days');

-- =====================================================
-- SYSTEM SETTINGS
-- =====================================================

INSERT INTO system_settings (id, settings_json, updated_by) VALUES
(1, '{
  "theme": {"mode": "dark", "primaryColor": "emerald"},
  "accessibility": {"reduceMotion": false, "highContrast": false, "fontSize": "medium"},
  "system": {"orgName": "SentryTemp Enterprise", "supportEmail": "support@sentrytemp.studio", "timezone": "UTC", "dateFormat": "YYYY-MM-DD", "logRetentionDays": 90, "debugMode": false, "maintenanceMode": false, "autoBackup": true, "backupFrequency": "daily"},
  "notifications": {"email": {"security": true, "marketing": false, "updates": true, "summaries": "daily"}, "push": {"security": true, "mentions": true, "comments": false}, "sms": {"security": true}},
  "securityPolicies": {"twoFactorEnforced": true, "passwordComplexity": "high", "sessionTimeout": 30, "ipAllowlist": []}
}', 1);

-- =====================================================
-- SUMMARY
-- =====================================================

-- Users: 11 (2 admin, 3 analyst, 4 user, 1 auditor, 1 inactive, 1 locked)
-- Security Events: 15 (3 critical, 4 high, 3 medium, 3 low, 2 info)
-- Data Breaches: 8 (various severities and statuses)
-- Network Devices: 23 (routers, switches, servers, workstations, IoT, etc.)
-- Network Events: 8 (various types and severities)
-- Assets: 15 (servers, laptops, office equipment, security equipment)
-- Asset Maintenance: 10 (completed, scheduled, various types)
-- DLP Policies: 10 (9 active, 1 inactive)
-- DLP Violations: 10 (critical to low severity)
-- Audit Logs: 22 (authentication, user management, security, assets, DLP, network, system)
-- Firewall Rules: 10 (9 enabled, 1 disabled)

-- Test Credentials:
-- Email: admin@SentryTemp.io | Password: password123
-- Email: john.doe@SentryTemp.io | Password: password123
-- Email: sarah.smith@SentryTemp.io | Password: password123
-- Email: mike.johnson@SentryTemp.io | Password: password123

SELECT 'Seed data inserted successfully!' AS status;


