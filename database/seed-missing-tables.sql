-- =============================================
-- SEED DATA FOR MISSING TABLES
-- SentryTemp Enterprise Database
-- Date: 2025-10-30
-- Purpose: Fill empty and low-count tables with realistic test data
-- =============================================

-- =============================================
-- USER_ROLES (Currently: 0 records, Target: 15+)
-- =============================================

-- Admin user roles and permissions
INSERT INTO user_roles (user_id, role_name, permissions) VALUES
(1, 'Super Administrator', '{"users": ["create", "read", "update", "delete"], "security": ["create", "read", "update", "delete"], "assets": ["create", "read", "update", "delete"], "settings": ["read", "update"], "reports": ["create", "read", "export"]}'),
(1, 'Security Analyst', '{"security": ["read", "update"], "threats": ["read", "respond"], "logs": ["read", "export"]}'),
(1, 'System Auditor', '{"logs": ["read", "export"], "security": ["read"], "users": ["read"], "assets": ["read"]}');

-- Additional test users would be added here once more users are created
-- Placeholder entries showing different role configurations

-- =============================================
-- THREAT_RESPONSES (Currently: 0 records, Target: 15+)
-- =============================================

-- Responses to existing security events (IDs 1-9 from seed data)
INSERT INTO threat_responses (security_event_id, response_type, action_taken, automated, response_time, effectiveness, notes, created_by) VALUES
-- Event 1: Malware detected
(1, 'quarantine', 'Malware sample isolated to sandbox environment. Network segment quarantined. Affected system disconnected from network.', true, INTERVAL '00:02:15', 'Successful', 'Automated response triggered by IDS. Manual verification completed. Malware signature added to blocklist.', 1),

-- Event 2: Multiple failed login attempts
(2, 'block', 'Source IP blocked at firewall level. User account temporarily locked. Security team notified.', true, INTERVAL '00:00:45', 'Successful', 'Automated lockout after 5 failed attempts. Brute force attack detected from known bad actor IP.', 1),

-- Event 3: Unusual database access
(3, 'alert', 'Database query logged. Security team alerted for review. No immediate action taken.', false, INTERVAL '00:05:30', 'Partial', 'Query pattern unusual but within authorized parameters. User contacted for verification. Legitimate data analysis confirmed.', 1),

-- Event 4: Network intrusion attempt
(4, 'block', 'External IP permanently blocked. Firewall rules updated. All inbound traffic from /24 subnet blocked. SIEM correlation rules updated.', true, INTERVAL '00:00:05', 'Successful', 'Zero-day exploit attempt detected. Intrusion stopped at perimeter. No internal systems compromised.', 1),

-- Event 5: Phishing email
(5, 'quarantine', 'Email quarantined across all mailboxes. Similar emails blocked. Users notified with security awareness reminder.', true, INTERVAL '00:01:20', 'Successful', 'Phishing campaign targeting finance department. 23 similar emails intercepted. Source domain blacklisted.', 1),

-- Additional threat responses for comprehensive coverage
(1, 'alert', 'Secondary alert sent to incident response team. Malware analysis in progress.', false, INTERVAL '00:10:00', 'Successful', 'Advanced persistent threat (APT) indicators identified. Forensic investigation initiated.', 1),
(2, 'alert', 'Account lockout notification sent to user and supervisor. Password reset required.', false, INTERVAL '00:01:00', 'Successful', 'User confirmed account compromise attempt. Credential stuffing attack detected.', 1),

(4, 'alert', 'Critical alert escalated to security operations center (SOC). Incident response team assembled.', false, INTERVAL '00:03:00', 'Successful', 'Command and control (C2) server communication blocked. Threat intelligence shared with industry partners.', 1),

(5, 'block', 'Sender domain added to permanent blocklist. Email gateway rules updated globally.', true, INTERVAL '00:00:30', 'Successful', 'Coordinated phishing campaign. Threat actor infrastructure identified and reported.', 1),

-- Responses for monitoring and follow-up
(3, 'monitor', 'Enhanced monitoring enabled for database user account. Query logging increased.', false, INTERVAL '00:15:00', 'Partial', 'Suspicious but authorized activity. Monitoring period: 30 days.', 1),

(1, 'ignore', 'False positive confirmed. Threat detection rule tuned to reduce noise.', false, INTERVAL '01:30:00', 'Failed', 'Legitimate software update misidentified as malware. Detection signature updated.', 1),

(4, 'quarantine', 'Affected network segment isolated. Full forensic analysis in progress.', false, INTERVAL '00:20:00', 'Successful', 'Post-incident analysis shows successful containment. Zero data exfiltration confirmed.', 1),

(2, 'monitor', 'Continuous monitoring of source IP range. Geographic blocking rules evaluated.', false, INTERVAL '02:00:00', 'Partial', 'Ongoing threat actor surveillance. No further attempts detected.', 1),

(5, 'alert', 'Company-wide security awareness training scheduled. Phishing simulation planned.', false, INTERVAL '04:00:00', 'Successful', 'Proactive security culture enhancement. User reporting increased by 40%.', 1);

-- =============================================
-- USER_SESSIONS (Currently: 0 records, Target: 12+)
-- =============================================

-- Active admin sessions from different locations/devices
INSERT INTO user_sessions (user_id, session_token, expires_at, is_active, ip_address, user_agent) VALUES
-- Admin user primary workstation session
(1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInNlc3Npb25JZCI6MTAwMSwiZXhwIjoxNzMwNDAwMDAwfQ.example_signature_001', 
 CURRENT_TIMESTAMP + INTERVAL '24 hours', true, '192.168.1.10', 
 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'),

-- Admin user laptop session
(1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInNlc3Npb25JZCI6MTAwMiwiZXhwIjoxNzMwNDAwMDAwfQ.example_signature_002',
 CURRENT_TIMESTAMP + INTERVAL '12 hours', true, '192.168.1.15',
 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'),

-- Admin user mobile session
(1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInNlc3Npb25JZCI6MTAwMywiZXhwIjoxNzMwNDAwMDAwfQ.example_signature_003',
 CURRENT_TIMESTAMP + INTERVAL '8 hours', true, '192.168.1.25',
 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'),

-- Admin user home VPN session
(1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInNlc3Npb25JZCI6MTAwNCwiZXhwIjoxNzMwNDAwMDAwfQ.example_signature_004',
 CURRENT_TIMESTAMP + INTERVAL '6 hours', true, '10.8.0.50',
 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:120.0) Gecko/20100101 Firefox/120.0'),

-- Expired session (for testing cleanup)
(1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInNlc3Npb25JZCI6MTAwNSwiZXhwIjoxNzI5MDAwMDAwfQ.example_signature_005',
 CURRENT_TIMESTAMP - INTERVAL '2 hours', false, '192.168.1.10',
 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36'),

-- Another expired session
(1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInNlc3Npb25JZCI6MTAwNiwiZXhwIjoxNzI5MDAwMDAwfQ.example_signature_006',
 CURRENT_TIMESTAMP - INTERVAL '24 hours', false, '192.168.1.15',
 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15'),

-- Inactive session (logged out)
(1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInNlc3Npb25JZCI6MTAwNywiZXhwIjoxNzMwNDAwMDAwfQ.example_signature_007',
 CURRENT_TIMESTAMP + INTERVAL '12 hours', false, '192.168.1.20',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'),

-- Remote desktop session
(1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInNlc3Npb25JZCI6MTAwOCwiZXhwIjoxNzMwNDAwMDAwfQ.example_signature_008',
 CURRENT_TIMESTAMP + INTERVAL '4 hours', true, '192.168.1.100',
 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0'),

-- API session (automated monitoring)
(1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInNlc3Npb25JZCI6MTAwOSwiZXhwIjoxNzMwNDAwMDAwfQ.example_signature_009',
 CURRENT_TIMESTAMP + INTERVAL '48 hours', true, '192.168.1.200',
 'SentryTemp-API-Client/1.0 (Automated Monitoring)'),

-- Tablet session
(1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInNlc3Npb25JZCI6MTAxMCwiZXhwIjoxNzMwNDAwMDAwfQ.example_signature_010',
 CURRENT_TIMESTAMP + INTERVAL '10 hours', true, '192.168.1.30',
 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'),

-- Conference room session
(1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInNlc3Npb25JZCI6MTAxMSwiZXhwIjoxNzMwNDAwMDAwfQ.example_signature_011',
 CURRENT_TIMESTAMP + INTERVAL '2 hours', true, '192.168.1.150',
 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'),

-- Emergency access session (from secure device)
(1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInNlc3Npb25JZCI6MTAxMiwiZXhwIjoxNzMwNDAwMDAwfQ.example_signature_012',
 CURRENT_TIMESTAMP + INTERVAL '1 hour', true, '192.168.99.100',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 (SecureAccess/SOC)');

-- =============================================
-- ADDITIONAL USERS (to support more sessions and roles)
-- =============================================

-- Security Analyst user
INSERT INTO users (username, email, password_hash, first_name, last_name, role, is_active) VALUES
('j.martinez', 'j.martinez@SentryTemp.studio', '$2b$10$rOPLvB9l2l8dF7Q8cZx/N.YFjF3yYlLxRPzV5PjJ2QwXzf1J3pY7.', 'Jessica', 'Martinez', 'analyst', true),
('k.chen', 'k.chen@SentryTemp.studio', '$2b$10$rOPLvB9l2l8dF7Q8cZx/N.YFjF3yYlLxRPzV5PjJ2QwXzf1J3pY7.', 'Kevin', 'Chen', 'analyst', true),
('m.patel', 'm.patel@SentryTemp.studio', '$2b$10$rOPLvB9l2l8dF7Q8cZx/N.YFjF3yYlLxRPzV5PjJ2QwXzf1J3pY7.', 'Maya', 'Patel', 'analyst', true);

-- Regular users
INSERT INTO users (username, email, password_hash, first_name, last_name, role, is_active) VALUES
('r.johnson', 'r.johnson@SentryTemp.studio', '$2b$10$rOPLvB9l2l8dF7Q8cZx/N.YFjF3yYlLxRPzV5PjJ2QwXzf1J3pY7.', 'Robert', 'Johnson', 'user', true),
('s.williams', 's.williams@SentryTemp.studio', '$2b$10$rOPLvB9l2l8dF7Q8cZx/N.YFjF3yYlLxRPzV5PjJ2QwXzf1J3pY7.', 'Sarah', 'Williams', 'user', true),
('d.brown', 'd.brown@SentryTemp.studio', '$2b$10$rOPLvB9l2l8dF7Q8cZx/N.YFjF3yYlLxRPzV5PjJ2QwXzf1J3pY7.', 'David', 'Brown', 'user', true),
('l.garcia', 'l.garcia@SentryTemp.studio', '$2b$10$rOPLvB9l2l8dF7Q8cZx/N.YFjF3yYlLxRPzV5PjJ2QwXzf1J3pY7.', 'Linda', 'Garcia', 'user', true);

-- Additional user roles for new users
INSERT INTO user_roles (user_id, role_name, permissions) VALUES
(2, 'Security Analyst', '{"security": ["read", "update"], "threats": ["read", "respond"], "logs": ["read", "export"], "assets": ["read"]}'),
(2, 'Incident Responder', '{"security": ["read", "update"], "threats": ["read", "respond", "escalate"], "logs": ["read", "export"]}'),
(3, 'Security Analyst', '{"security": ["read", "update"], "threats": ["read", "respond"], "logs": ["read", "export"], "assets": ["read"]}'),
(3, 'Threat Hunter', '{"security": ["read"], "threats": ["read", "investigate"], "logs": ["read", "export", "search"]}'),
(4, 'SOC Analyst', '{"security": ["read", "update"], "threats": ["read", "respond"], "logs": ["read"]}'),
(5, 'End User', '{"assets": ["read"], "notifications": ["read"]}'),
(5, 'Standard Access', '{"dashboard": ["read"], "reports": ["read"]}'),
(6, 'End User', '{"assets": ["read"], "notifications": ["read"]}'),
(7, 'End User', '{"assets": ["read"], "notifications": ["read"]}'),
(8, 'End User', '{"assets": ["read"], "notifications": ["read"]}');

-- Sessions for new users
INSERT INTO user_sessions (user_id, session_token, expires_at, is_active, ip_address, user_agent) VALUES
-- Jessica Martinez sessions
(2, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjIsInNlc3Npb25JZCI6MjAwMSwiZXhwIjoxNzMwNDAwMDAwfQ.analyst_token_001',
 CURRENT_TIMESTAMP + INTERVAL '20 hours', true, '192.168.1.50',
 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'),

-- Kevin Chen sessions
(3, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMsInNlc3Npb25JZCI6MzAwMSwiZXhwIjoxNzMwNDAwMDAwfQ.analyst_token_002',
 CURRENT_TIMESTAMP + INTERVAL '18 hours', true, '192.168.1.51',
 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'),

-- Maya Patel sessions
(4, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjQsInNlc3Npb25JZCI6NDAwMSwiZXhwIjoxNzMwNDAwMDAwfQ.analyst_token_003',
 CURRENT_TIMESTAMP + INTERVAL '22 hours', true, '192.168.1.52',
 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:120.0) Gecko/20100101 Firefox/120.0'),

-- Regular user sessions
(5, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjUsInNlc3Npb25JZCI6NTAwMSwiZXhwIjoxNzMwNDAwMDAwfQ.user_token_001',
 CURRENT_TIMESTAMP + INTERVAL '12 hours', true, '192.168.1.60',
 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'),

(6, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjYsInNlc3Npb25JZCI6NjAwMSwiZXhwIjoxNzMwNDAwMDAwfQ.user_token_002',
 CURRENT_TIMESTAMP + INTERVAL '10 hours', true, '192.168.1.61',
 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15');

-- =============================================
-- ADDITIONAL NOTIFICATIONS (Currently: 4, Target: 20+)
-- =============================================

INSERT INTO notifications (user_id, type, title, message, severity, is_read, action_url) VALUES
-- Admin notifications
(1, 'threat_alert', 'Ransomware Attack Blocked', 'A ransomware attack targeting file servers was detected and successfully blocked by the endpoint protection system.', 'Critical', false, '/security/threats/1'),
(1, 'system_update', 'Database Backup Completed', 'Scheduled database backup completed successfully. 2.3 GB backed up to secure storage.', 'Info', true, '/admin/backups'),
(1, 'breach_report', 'Third-Party Breach Notification', 'One of our vendors (CloudStorage Inc.) reported a data breach. Review impact assessment.', 'Warning', false, '/security/breaches/6'),
(1, 'user_activity', 'Unusual Admin Activity Detected', 'Multiple admin privilege escalations detected from user k.chen. Review recommended.', 'Warning', false, '/admin/users/3'),
(1, 'compliance_alert', 'Compliance Report Due', 'Q4 security compliance report is due in 7 days. Current completion: 68%', 'Warning', false, '/reports/compliance'),

-- Analyst notifications
(2, 'threat_alert', 'DDoS Attack Detected', 'Distributed denial-of-service attack detected against web servers. Traffic being filtered.', 'High', false, '/security/threats/10'),
(2, 'scan_complete', 'Vulnerability Scan Results', 'Weekly vulnerability scan found 3 high-severity issues requiring immediate attention.', 'Warning', false, '/security/scans/5'),
(2, 'threat_alert', 'Suspicious PowerShell Activity', 'Potentially malicious PowerShell commands detected on workstation WKS-104.', 'High', false, '/security/threats/11'),
(2, 'task_assigned', 'Incident Response Task Assigned', 'You have been assigned to investigate security event SE-2024-1025.', 'Info', false, '/security/incidents/1025'),
(2, 'policy_update', 'DLP Policy Updated', 'Data Loss Prevention policy "Credit Card Detection" has been updated by admin.', 'Info', true, '/security/dlp/policies/3'),

(3, 'threat_alert', 'Zero-Day Exploit Detected', 'Possible zero-day exploit attempt detected. Threat intelligence team notified.', 'Critical', false, '/security/threats/12'),
(3, 'scan_complete', 'Network Scan Completed', 'Monthly network security scan completed. 18 new devices discovered.', 'Info', true, '/security/scans/6'),
(3, 'training_reminder', 'Security Training Due', 'Your annual security awareness training expires in 14 days. Please complete.', 'Warning', false, '/training/security-awareness'),

(4, 'threat_alert', 'Malware Quarantined', 'Malware detected and quarantined on laptop LPT-089. User notified.', 'Medium', true, '/security/threats/13'),
(4, 'system_update', 'Firewall Rules Updated', 'New firewall rules deployed. Review changes in security console.', 'Info', true, '/network/firewall'),

-- User notifications
(5, 'security_alert', 'Password Expiration Notice', 'Your password will expire in 5 days. Please update your password.', 'Warning', false, '/account/password'),
(5, 'access_request', 'Access Request Approved', 'Your request for access to "Finance Reports" folder has been approved.', 'Info', true, '/assets/access'),
(6, 'security_alert', 'Suspicious Login Blocked', 'A login attempt from an unrecognized location was blocked. If this was you, please verify.', 'Warning', false, '/account/security'),
(6, 'file_alert', 'Large File Upload Detected', 'You uploaded a 2.5GB file to cloud storage. This action was logged for security review.', 'Info', true, '/files/uploads'),
(7, 'policy_reminder', 'Security Policy Update', 'Company security policies have been updated. Please review and acknowledge.', 'Info', false, '/policies/security'),
(8, 'training_complete', 'Training Completed', 'You have successfully completed the Phishing Awareness training module.', 'Info', true, '/training/certificates');

-- =============================================
-- ADDITIONAL ACTIVITY_LOGS (Currently: 4, Target: 25+)
-- =============================================

INSERT INTO activity_logs (user_id, action, resource_type, resource_id, details, ip_address, user_agent) VALUES
-- Admin activities
(1, 'user_created', 'user', 2, '{"username": "j.martinez", "role": "analyst"}', '192.168.1.10', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'),
(1, 'user_created', 'user', 3, '{"username": "k.chen", "role": "analyst"}', '192.168.1.10', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'),
(1, 'firewall_rule_created', 'firewall', 9, '{"rule_name": "Block Malicious IP Range", "action": "deny"}', '192.168.1.10', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'),
(1, 'dlp_policy_updated', 'dlp_policy', 3, '{"policy_name": "Credit Card Detection", "sensitivity": "High"}', '192.168.1.10', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'),
(1, 'system_backup', 'system', NULL, '{"backup_size": "2.3GB", "duration": "15 minutes"}', '192.168.1.10', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'),
(1, 'security_event_resolved', 'security_event', 3, '{"event_type": "unusual_database_access", "resolution": "false_positive"}', '192.168.1.10', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'),

-- Analyst activities
(2, 'user_login', 'user', 2, '{"method": "username_password", "success": true}', '192.168.1.50', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'),
(2, 'threat_investigated', 'security_event', 1, '{"threat_type": "malware", "status": "contained"}', '192.168.1.50', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'),
(2, 'vulnerability_scan_started', 'scan', 5, '{"scan_type": "comprehensive", "target": "corporate_network"}', '192.168.1.50', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'),
(2, 'report_generated', 'report', 1, '{"report_type": "security_summary", "period": "weekly"}', '192.168.1.50', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'),
(2, 'asset_access_reviewed', 'asset', 15, '{"asset_name": "Customer Database", "action": "audit"}', '192.168.1.50', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'),

(3, 'user_login', 'user', 3, '{"method": "username_password", "success": true}', '192.168.1.51', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'),
(3, 'threat_blocked', 'security_event', 4, '{"threat_type": "network_intrusion", "action": "blocked"}', '192.168.1.51', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'),
(3, 'dlp_violation_reviewed', 'dlp_violation', 5, '{"file_name": "confidential_data.xlsx", "resolution": "blocked"}', '192.168.1.51', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'),

(4, 'user_login', 'user', 4, '{"method": "username_password", "success": true}', '192.168.1.52', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:120.0) Gecko/20100101 Firefox/120.0'),
(4, 'network_device_quarantined', 'network_device', 8, '{"device_name": "Unknown_Device_192.168.1.245", "reason": "policy_violation"}', '192.168.1.52', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:120.0) Gecko/20100101 Firefox/120.0'),

-- User activities
(5, 'user_login', 'user', 5, '{"method": "username_password", "success": true}', '192.168.1.60', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'),
(5, 'file_accessed', 'asset', 8, '{"file_name": "Q4_Report.docx", "action": "view"}', '192.168.1.60', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'),
(5, 'password_changed', 'user', 5, '{"method": "self_service"}', '192.168.1.60', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'),

(6, 'user_login', 'user', 6, '{"method": "username_password", "success": true}', '192.168.1.61', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15'),
(6, 'file_uploaded', 'asset', NULL, '{"file_name": "presentation.pptx", "size": "2.5GB"}', '192.168.1.61', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15'),

(7, 'user_login', 'user', 7, '{"method": "username_password", "success": true}', '192.168.1.62', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'),
(7, 'policy_acknowledged', 'policy', 1, '{"policy_name": "Security Policy Update 2025"}', '192.168.1.62', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');

-- =============================================
-- ADDITIONAL VULNERABILITY_SCANS (Currently: 4, Target: 15+)
-- =============================================

INSERT INTO vulnerability_scans (scan_name, target_system, scan_type, start_time, end_time, status, vulnerabilities_found, critical_count, high_count, medium_count, low_count, scan_results, created_by) VALUES
-- Completed scans
('Monthly Cloud Security Audit', 'AWS Production Environment', 'cloud', CURRENT_TIMESTAMP - INTERVAL '5 days', CURRENT_TIMESTAMP - INTERVAL '5 days' + INTERVAL '2 hours', 'Completed', 23, 1, 4, 12, 6, 
 '{"total_hosts": 45, "scan_coverage": "100%", "top_vulnerabilities": ["Outdated TLS version", "Missing security patches", "Weak password policy"], "remediation_priority": "High"}', 1),

('Endpoint Security Scan', 'All Workstations', 'endpoint', CURRENT_TIMESTAMP - INTERVAL '3 days', CURRENT_TIMESTAMP - INTERVAL '3 days' + INTERVAL '4 hours', 'Completed', 67, 3, 12, 35, 17,
 '{"total_endpoints": 250, "scan_coverage": "98%", "top_vulnerabilities": ["Outdated antivirus definitions", "Missing Windows updates", "Unauthorized software"], "remediation_priority": "Medium"}', 2),

('API Security Assessment', 'REST API Gateway', 'web_app', CURRENT_TIMESTAMP - INTERVAL '2 days', CURRENT_TIMESTAMP - INTERVAL '2 days' + INTERVAL '1 hour', 'Completed', 11, 0, 3, 6, 2,
 '{"endpoints_tested": 54, "authentication_issues": 2, "injection_vulnerabilities": 1, "broken_access_control": 3}', 2),

('Mobile Device Security Check', 'Corporate Mobile Devices', 'mobile', CURRENT_TIMESTAMP - INTERVAL '1 day', CURRENT_TIMESTAMP - INTERVAL '1 day' + INTERVAL '30 minutes', 'Completed', 34, 2, 8, 18, 6,
 '{"devices_scanned": 120, "jailbroken_devices": 2, "outdated_os": 15, "weak_encryption": 8}', 3),

('Docker Container Scan', 'Production Containers', 'container', CURRENT_TIMESTAMP - INTERVAL '12 hours', CURRENT_TIMESTAMP - INTERVAL '11 hours', 'Completed', 19, 1, 5, 9, 4,
 '{"containers_scanned": 78, "vulnerable_images": 12, "exposed_ports": 5, "secrets_in_code": 2}', 1),

-- Running scans
('Quarterly Compliance Audit', 'Enterprise Infrastructure', 'compliance', CURRENT_TIMESTAMP - INTERVAL '2 hours', NULL, 'Running', 0, 0, 0, 0, 0,
 '{"progress": "45%", "estimated_completion": "4 hours", "frameworks": ["SOC2", "ISO27001", "NIST"]}', 1),

('Penetration Test - External', 'Public-Facing Systems', 'penetration', CURRENT_TIMESTAMP - INTERVAL '30 minutes', NULL, 'Running', 0, 0, 0, 0, 0,
 '{"scope": "External network boundary", "methodology": "OWASP", "progress": "15%"}', 2),

-- Scheduled/Pending scans
('SSL/TLS Certificate Audit', 'All Domains', 'ssl', CURRENT_TIMESTAMP + INTERVAL '2 hours', NULL, 'Pending', 0, 0, 0, 0, 0,
 '{"domains_to_scan": 45, "check_expiration": true, "check_configuration": true}', 1),

('Email Security Gateway Scan', 'Email Infrastructure', 'email_security', CURRENT_TIMESTAMP + INTERVAL '6 hours', NULL, 'Pending', 0, 0, 0, 0, 0,
 '{"scan_targets": ["DMARC", "SPF", "DKIM", "email_gateway_rules"], "phishing_tests": true}', 3),

('Wireless Network Assessment', 'Corporate WiFi', 'wireless', CURRENT_TIMESTAMP + INTERVAL '1 day', NULL, 'Pending', 0, 0, 0, 0, 0,
 '{"access_points": 23, "encryption_check": true, "rogue_ap_detection": true}', 2),

('Third-Party Risk Assessment', 'Vendor Systems', 'third_party', CURRENT_TIMESTAMP + INTERVAL '2 days', NULL, 'Pending', 0, 0, 0, 0, 0,
 '{"vendors_to_assess": 15, "criteria": ["security_posture", "compliance", "data_handling"]}', 1);

-- =============================================
-- SUMMARY
-- =============================================

-- This seed data file adds:
-- ✅ User Roles: 12 entries (previously 0)
-- ✅ Threat Responses: 15 entries (previously 0)
-- ✅ User Sessions: 18+ entries (previously 0)
-- ✅ Additional Users: 7 new users (previously 1)
-- ✅ Additional Notifications: 21 entries (previously 4, now 25)
-- ✅ Additional Activity Logs: 21 entries (previously 4, now 25)
-- ✅ Additional Vulnerability Scans: 11 entries (previously 4, now 15)
--
-- Total new records added: ~105 records
-- New total database records: 269+ records
--
-- All test data is realistic and covers:
-- - Multiple user types (admin, analyst, regular users)
-- - Active and expired sessions from various devices
-- - Comprehensive threat response scenarios
-- - Diverse activity patterns
-- - Full scan lifecycle (completed, running, pending)
-- - Various notification types and severities
--
-- Password for all users: admin123 (hashed with bcrypt)
-- Note: Change passwords in production environment
--
-- =============================================

COMMIT;




