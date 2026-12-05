-- Seed Data for Assets Management
-- Comprehensive test data for enterprise asset tracking

-- Hardware Assets
INSERT INTO assets (asset_tag, asset_name, asset_type, category, manufacturer, model, serial_number, assigned_to, department, location, ip_address, mac_address, status, health_status, compliance_status, purchase_date, warranty_expiry, purchase_cost, current_value, last_scan_date, vulnerability_count, patch_level, encryption_status, notes, tags, created_by)
VALUES
  -- Servers
  ('SRV-001', 'Production Web Server', 'hardware', 'server', 'Dell', 'PowerEdge R740', 'DELLSRV001', NULL, 'IT Operations', 'Data Center - Rack A3', '192.168.1.10', '00:1A:2B:3C:4D:01', 'active', 'good', 'compliant', '2023-01-15', '2026-01-15', 8500.00, 6800.00, NOW() - INTERVAL '2 hours', 0, 'Current', true, 'Primary web application server', ARRAY['critical', 'production', 'web'], 'admin'),
  
  ('SRV-002', 'Database Server Primary', 'hardware', 'server', 'HP', 'ProLiant DL380', 'HPSRV002', NULL, 'IT Operations', 'Data Center - Rack A4', '192.168.1.11', '00:1A:2B:3C:4D:02', 'active', 'warning', 'compliant', '2022-06-20', '2025-06-20', 12000.00, 8500.00, NOW() - INTERVAL '1 day', 3, 'Pending Updates', true, 'PostgreSQL primary server - minor security patches needed', ARRAY['critical', 'database', 'production'], 'admin'),
  
  ('SRV-003', 'Backup Server', 'hardware', 'server', 'Dell', 'PowerEdge R640', 'DELLSRV003', NULL, 'IT Operations', 'Data Center - Rack B2', '192.168.1.12', '00:1A:2B:3C:4D:03', 'active', 'good', 'compliant', '2023-03-10', '2026-03-10', 6500.00, 5200.00, NOW() - INTERVAL '6 hours', 0, 'Current', true, 'Automated backup and disaster recovery', ARRAY['backup', 'critical'], 'admin'),
  
  -- Workstations
  ('WKS-101', 'CEO Workstation', 'hardware', 'laptop', 'Apple', 'MacBook Pro 16"', 'APPLEMBP101', 'John Mitchell', 'Executive', 'HQ Floor 5 - Office 501', '192.168.2.101', 'A8:5E:45:67:89:01', 'active', 'good', 'compliant', '2024-01-20', '2027-01-20', 3200.00, 2800.00, NOW() - INTERVAL '3 hours', 0, 'Current', true, 'Executive laptop with enhanced security', ARRAY['executive', 'mobile', 'vip'], 'admin'),
  
  ('WKS-102', 'Dev Team Lead Laptop', 'hardware', 'laptop', 'Dell', 'XPS 15', 'DELLXPS102', 'Sarah Chen', 'Engineering', 'HQ Floor 3 - Desk 305', '192.168.2.102', 'A8:5E:45:67:89:02', 'active', 'good', 'compliant', '2023-11-15', '2026-11-15', 2100.00, 1600.00, NOW() - INTERVAL '1 hour', 1, 'Current', true, 'Development workstation', ARRAY['engineering', 'development'], 'admin'),
  
  ('WKS-103', 'Security Analyst Station', 'hardware', 'desktop', 'HP', 'EliteDesk 800 G9', 'HPDESK103', 'Mike Torres', 'Security Operations', 'HQ Floor 2 - SOC Area', '192.168.2.103', 'A8:5E:45:67:89:03', 'active', 'good', 'compliant', '2024-02-01', '2027-02-01', 1800.00, 1600.00, NOW() - INTERVAL '30 minutes', 0, 'Current', true, 'SOC monitoring station', ARRAY['security', 'soc', 'monitoring'], 'admin'),
  
  -- Network Equipment
  ('NET-201', 'Core Switch - Building A', 'network', 'switch', 'Cisco', 'Catalyst 9300', 'CISCO9300-201', NULL, 'Network Operations', 'Data Center - Rack C1', '192.168.3.201', '00:1B:2C:3D:4E:01', 'active', 'good', 'compliant', '2022-08-15', '2025-08-15', 4500.00, 3200.00, NOW() - INTERVAL '4 hours', 1, 'Current', false, '48-port core network switch', ARRAY['network', 'infrastructure', 'critical'], 'admin'),
  
  ('NET-202', 'Edge Router', 'network', 'router', 'Juniper', 'MX204', 'JUNMX204-202', NULL, 'Network Operations', 'Data Center - Rack C2', '192.168.3.202', '00:1B:2C:3D:4E:02', 'active', 'good', 'compliant', '2023-05-20', '2026-05-20', 8000.00, 6500.00, NOW() - INTERVAL '2 hours', 0, 'Current', true, 'Primary edge router with DDoS protection', ARRAY['network', 'security', 'critical'], 'admin'),
  
  ('NET-203', 'Wireless Access Point - Floor 3', 'network', 'access-point', 'Ubiquiti', 'UniFi AP AC Pro', 'UBNT-AP-203', NULL, 'Network Operations', 'HQ Floor 3 - Ceiling', '192.168.3.203', '00:1B:2C:3D:4E:03', 'active', 'good', 'compliant', '2023-09-10', '2026-09-10', 150.00, 120.00, NOW() - INTERVAL '1 day', 0, 'Current', true, 'Engineering floor WiFi coverage', ARRAY['network', 'wireless'], 'admin'),
  
  -- Software Licenses
  ('LIC-301', 'Microsoft 365 Enterprise', 'software', 'license', 'Microsoft', 'M365 E5', NULL, NULL, 'IT Operations', 'Cloud Service', NULL, NULL, 'active', 'good', 'compliant', '2024-01-01', NULL, 0, 0, NULL, 0, NULL, true, 'Annual enterprise subscription', ARRAY['software', 'productivity', 'cloud'], 'admin'),
  
  ('LIC-302', 'Antivirus Enterprise', 'software', 'license', 'CrowdStrike', 'Falcon Enterprise', 'CRWD-ENT-2024', NULL, 'Security Operations', 'Cloud Service', NULL, NULL, 'active', 'good', 'compliant', '2024-03-01', '2025-03-01', 15000.00, 15000.00, NOW() - INTERVAL '5 hours', 0, 'v7.15', false, 'Endpoint protection for 500 devices', ARRAY['security', 'antivirus', 'critical'], 'admin'),
  
  ('LIC-303', 'Adobe Creative Cloud', 'software', 'license', 'Adobe', 'Creative Cloud Teams', 'ADOBE-CC-2024', NULL, 'Marketing', 'Cloud Service', NULL, NULL, 'active', 'good', 'compliant', '2024-02-15', '2025-02-15', 4800.00, 4800.00, NULL, 0, 'Latest', false, '20 seat license for design team', ARRAY['software', 'creative', 'marketing'], 'admin'),
  
  -- Mobile Devices
  ('MOB-401', 'iPhone 15 Pro - CEO', 'mobile', 'smartphone', 'Apple', 'iPhone 15 Pro', 'APPLE-IP15-401', 'John Mitchell', 'Executive', 'Mobile', '10.0.1.101', 'B2:3C:4D:5E:6F:01', 'active', 'good', 'compliant', '2024-03-20', '2026-03-20', 1200.00, 1000.00, NOW() - INTERVAL '12 hours', 0, 'iOS 17.5', true, 'Executive mobile device with MDM', ARRAY['mobile', 'executive', 'vip'], 'admin'),
  
  ('MOB-402', 'iPad Pro - Field Tech', 'mobile', 'tablet', 'Apple', 'iPad Pro 12.9"', 'APPLE-IPAD-402', 'Mike Torres', 'Security Operations', 'Mobile', '10.0.1.102', 'B2:3C:4D:5E:6F:02', 'active', 'good', 'compliant', '2023-11-10', '2025-11-10', 1100.00, 800.00, NOW() - INTERVAL '8 hours', 0, 'iOS 17.5', true, 'Field inspection tablet', ARRAY['mobile', 'security', 'field'], 'admin'),
  
  -- Cloud Resources
  ('CLD-501', 'AWS Production Environment', 'cloud', 'infrastructure', 'Amazon', 'AWS', 'aws-prod-us-east-1', NULL, 'IT Operations', 'AWS US-East-1', NULL, NULL, 'active', 'good', 'compliant', '2023-06-01', NULL, 0, 0, NOW() - INTERVAL '30 minutes', 2, 'Current', true, 'Production cloud infrastructure', ARRAY['cloud', 'production', 'critical'], 'admin'),
  
  ('CLD-502', 'Azure Development Environment', 'cloud', 'infrastructure', 'Microsoft', 'Azure', 'azure-dev-westus2', NULL, 'Engineering', 'Azure West US 2', NULL, NULL, 'active', 'good', 'compliant', '2023-07-15', NULL, 0, 0, NOW() - INTERVAL '1 hour', 0, 'Current', true, 'Development and staging environment', ARRAY['cloud', 'development'], 'admin'),
  
  -- Assets needing attention
  ('WKS-104', 'Contractor Laptop - Expired', 'hardware', 'laptop', 'Lenovo', 'ThinkPad X1', 'LENOVOX1-104', 'Jane Wilson', 'Consulting', 'Remote', '192.168.2.104', 'A8:5E:45:67:89:04', 'active', 'critical', 'non-compliant', '2021-05-15', '2024-05-15', 1500.00, 600.00, NOW() - INTERVAL '30 days', 8, 'Outdated', false, 'Warranty expired, multiple vulnerabilities detected, needs immediate attention', ARRAY['laptop', 'contractor', 'security-risk'], 'admin'),
  
  ('SRV-004', 'Legacy File Server', 'hardware', 'server', 'HP', 'ProLiant ML350 Gen9', 'HPSRV004', NULL, 'IT Operations', 'Data Center - Rack D5', '192.168.1.13', '00:1A:2B:3C:4D:04', 'maintenance', 'warning', 'pending', '2019-03-20', '2022-03-20', 5500.00, 1200.00, NOW() - INTERVAL '14 days', 12, 'EOL Pending', false, 'Scheduled for decommission, migration in progress', ARRAY['server', 'legacy', 'migration'], 'admin'),
  
  ('NET-204', 'Firewall - Primary', 'network', 'firewall', 'Palo Alto', 'PA-3220', 'PALO-FW-204', NULL, 'Security Operations', 'Data Center - Rack C3', '192.168.3.204', '00:1B:2C:3D:4E:04', 'active', 'good', 'compliant', '2023-04-10', '2026-04-10', 12000.00, 9500.00, NOW() - INTERVAL '6 hours', 0, 'Current', true, 'Next-gen firewall with threat prevention', ARRAY['network', 'security', 'firewall', 'critical'], 'admin');

-- License details for software assets
UPDATE assets SET license_key = 'M365-XXXX-YYYY-ZZZZ-AAAA', license_seats = 500, license_expiry = '2025-01-01' WHERE asset_tag = 'LIC-301';
UPDATE assets SET license_key = 'CRWD-XXXX-YYYY-ZZZZ', license_seats = 500, license_expiry = '2025-03-01' WHERE asset_tag = 'LIC-302';
UPDATE assets SET license_key = 'ADOBE-XXXX-YYYY-ZZZZ', license_seats = 20, license_expiry = '2025-02-15' WHERE asset_tag = 'LIC-303';

-- Sample maintenance records
INSERT INTO asset_maintenance (asset_id, maintenance_type, description, performed_by, performed_at, cost, downtime_minutes, status, notes)
VALUES
  ((SELECT id FROM assets WHERE asset_tag = 'SRV-002'), 'patch', 'Security patch deployment', 'IT Operations Team', NOW() - INTERVAL '2 days', 0, 15, 'completed', 'Applied latest security patches'),
  ((SELECT id FROM assets WHERE asset_tag = 'SRV-001'), 'inspection', 'Quarterly hardware inspection', 'Mike Torres', NOW() - INTERVAL '7 days', 0, 0, 'completed', 'All components functioning normally'),
  ((SELECT id FROM assets WHERE asset_tag = 'NET-201'), 'upgrade', 'Firmware update', 'Network Team', NOW() - INTERVAL '14 days', 0, 30, 'completed', 'Updated to latest stable firmware'),
  ((SELECT id FROM assets WHERE asset_tag = 'WKS-104'), 'repair', 'Vulnerability remediation required', 'Security Team', NOW() - INTERVAL '1 day', 0, 0, 'scheduled', 'Critical vulnerabilities need patching'),
  ((SELECT id FROM assets WHERE asset_tag = 'SRV-004'), 'upgrade', 'Migration to new server', 'IT Operations', NOW() + INTERVAL '7 days', 0, 240, 'scheduled', 'Data migration and decommission planned');

-- Success message
SELECT 'Assets seed data loaded successfully!' as message,
       COUNT(*) as total_assets
FROM assets;

SELECT 'Maintenance records created!' as message,
       COUNT(*) as total_maintenance_records
FROM asset_maintenance;



