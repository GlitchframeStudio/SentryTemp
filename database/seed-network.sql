-- Additional seed data for network monitoring
-- Run this after the main init.sql

-- Insert sample network devices
INSERT INTO network_devices (name, ip_address, mac_address, device_type, owner, location, status, risk_level, is_trusted, last_seen) VALUES
('Engineering Workstation', '192.168.1.45', '00:1B:44:11:3A:B7', 'desktop', 'John Doe', 'Engineering Floor 3', 'active', 'low', true, NOW()),
('Security Server 01', '192.168.1.100', '00:1B:44:11:3A:C8', 'server', 'IT Department', 'Server Room A', 'active', 'low', true, NOW()),
('Mobile Device (John)', '192.168.1.156', '00:1B:44:11:3A:D9', 'mobile', 'John Smith', 'Remote', 'active', 'medium', false, NOW()),
('Marketing Laptop', '192.168.1.78', '00:1B:44:11:3A:EA', 'laptop', 'Sarah Johnson', 'Marketing Floor 2', 'idle', 'low', true, NOW()),
('Guest Device', '192.168.1.200', '00:1B:44:11:3A:FB', 'mobile', 'Guest User', 'Lobby WiFi', 'active', 'high', false, NOW()),
('Database Server', '192.168.1.10', '00:1B:44:11:3B:0C', 'server', 'IT Department', 'Server Room A', 'active', 'low', true, NOW()),
('IoT Security Camera', '192.168.1.150', '00:1B:44:11:3B:1D', 'iot', 'Security Team', 'Entrance', 'active', 'medium', true, NOW()),
('CEO Laptop', '192.168.1.25', '00:1B:44:11:3B:2E', 'laptop', 'Jane Smith', 'Executive Suite', 'active', 'low', true, NOW()),
('Development Server', '192.168.1.105', '00:1B:44:11:3B:3F', 'server', 'Dev Team', 'Server Room B', 'active', 'medium', true, NOW()),
('Unknown Device', '192.168.1.240', NULL, 'unknown', NULL, NULL, 'active', 'critical', false, NOW() - INTERVAL '2 hours');

-- Insert sample network events
INSERT INTO network_events (device_id, event_type, severity, description, source_ip, destination_ip, protocol, port) VALUES
(1, 'connection_established', 'info', 'SSH connection established', '192.168.1.45', '192.168.1.100', 'TCP', 22),
(3, 'suspicious_traffic', 'warning', 'Multiple failed authentication attempts detected', '192.168.1.156', '192.168.1.10', 'TCP', 3306),
(5, 'firewall_block', 'alert', 'Connection attempt blocked by firewall', '192.168.1.200', '192.168.1.10', 'TCP', 5432),
(9, 'high_bandwidth', 'warning', 'Unusually high bandwidth usage detected', '192.168.1.105', '8.8.8.8', 'UDP', 53),
(10, 'unauthorized_access', 'critical', 'Unauthorized access attempt from unknown device', '192.168.1.240', '192.168.1.100', 'TCP', 445),
(2, 'system_update', 'info', 'Security patches applied successfully', '192.168.1.100', NULL, NULL, NULL),
(7, 'connectivity_issue', 'warning', 'Device lost connection for 5 minutes', '192.168.1.150', NULL, NULL, NULL);

-- Insert sample firewall rules
INSERT INTO firewall_rules (name, rule_type, priority, source_ip, destination_ip, destination_port, protocol, status, blocked_count, allowed_count, description, created_by) VALUES
('Block Social Media', 'block', 100, NULL, NULL, 443, 'TCP', 'active', 156, 0, 'Block access to social media websites during work hours', 1),
('Allow Business Apps', 'allow', 50, NULL, NULL, NULL, NULL, 'active', 0, 2847, 'Allow access to approved business applications', 1),
('Block Malicious IPs', 'block', 10, '203.0.113.0/24', NULL, NULL, NULL, 'active', 23, 0, 'Block known malicious IP ranges', 1),
('VPN Access Control', 'allow', 75, '10.0.0.0/8', NULL, NULL, NULL, 'active', 5, 89, 'Allow VPN access from internal network', 1),
('Block P2P Traffic', 'block', 90, NULL, NULL, NULL, 'UDP', 'active', 48, 0, 'Block peer-to-peer file sharing protocols', 1),
('Allow DNS', 'allow', 20, NULL, NULL, 53, 'UDP', 'active', 0, 15234, 'Allow DNS queries', 1),
('Block SSH from External', 'block', 30, NULL, NULL, 22, 'TCP', 'active', 12, 0, 'Block external SSH connections', 1);



