-- Seed Data for DLP Policies and Violations

-- DLP Policies
INSERT INTO dlp_policies (
  policy_name, policy_type, description, severity, status, enforcement_action,
  applies_to, data_types, file_patterns, compliance_frameworks, risk_score,
  enabled, notification_emails, auto_remediation, created_by
) VALUES
  -- Policy 1: PII Protection
  (
    'Personal Data Protection Policy',
    'data-classification',
    'Prevents unauthorized access and transfer of personally identifiable information (PII)',
    'critical',
    'active',
    'block',
    ARRAY['All Departments', 'External Users'],
    ARRAY['pii', 'personal', 'confidential'],
    ARRAY['*.ssn', '*social_security*', '*passport*', '*driver_license*'],
    ARRAY['GDPR', 'CCPA'],
    95,
    true,
    ARRAY['security@SentryTemp.studio', 'compliance@SentryTemp.studio'],
    true,
    'admin'
  ),
  
  -- Policy 2: Financial Data
  (
    'Financial Data Access Control',
    'access-control',
    'Controls access to financial records and payment information',
    'critical',
    'active',
    'block',
    ARRAY['Finance', 'Accounting', 'Executive'],
    ARRAY['financial', 'payment', 'confidential'],
    ARRAY['*.fin', '*invoice*', '*payment*', '*credit_card*', '*.bank'],
    ARRAY['PCI-DSS', 'SOC2'],
    90,
    true,
    ARRAY['finance@SentryTemp.studio', 'security@SentryTemp.studio'],
    true,
    'admin'
  ),
  
  -- Policy 3: Encryption Required
  (
    'Data Encryption Policy',
    'encryption',
    'Requires encryption for sensitive data at rest and in transit',
    'high',
    'active',
    'encrypt',
    ARRAY['All Departments'],
    ARRAY['confidential', 'restricted', 'pii'],
    ARRAY['*.conf', '*.secret', '*.key', '*.pem'],
    ARRAY['ISO27001', 'SOC2'],
    85,
    true,
    ARRAY['security@SentryTemp.studio'],
    true,
    'admin'
  ),
  
  -- Policy 4: Email Data Transfer
  (
    'External Email Transfer Policy',
    'transfer',
    'Monitors and controls sensitive data sent via external email',
    'high',
    'active',
    'alert',
    ARRAY['All Departments'],
    ARRAY['confidential', 'internal'],
    ARRAY['*.doc', '*.docx', '*.pdf', '*.xlsx'],
    ARRAY['GDPR', 'ISO27001'],
    80,
    true,
    ARRAY['security@SentryTemp.studio'],
    false,
    'admin'
  ),
  
  -- Policy 5: Cloud Storage
  (
    'Unauthorized Cloud Upload Policy',
    'transfer',
    'Prevents uploading sensitive data to unauthorized cloud services',
    'high',
    'active',
    'block',
    ARRAY['All Departments'],
    ARRAY['confidential', 'restricted'],
    ARRAY['*.*'],
    ARRAY['ISO27001'],
    88,
    true,
    ARRAY['security@SentryTemp.studio', 'it@SentryTemp.studio'],
    true,
    'admin'
  ),
  
  -- Policy 6: Source Code Protection
  (
    'Intellectual Property Protection',
    'data-classification',
    'Protects source code and proprietary algorithms from unauthorized access',
    'critical',
    'active',
    'block',
    ARRAY['Engineering', 'IT Operations'],
    ARRAY['ip', 'confidential'],
    ARRAY['*.py', '*.js', '*.ts', '*.java', '*.cpp', '*.h'],
    ARRAY['ISO27001'],
    92,
    true,
    ARRAY['security@SentryTemp.studio', 'engineering@SentryTemp.studio'],
    true,
    'admin'
  ),
  
  -- Policy 7: Data Retention
  (
    'Data Retention and Disposal Policy',
    'retention',
    'Ensures proper data lifecycle management and secure disposal',
    'medium',
    'active',
    'alert',
    ARRAY['All Departments'],
    ARRAY['confidential', 'internal'],
    ARRAY['*.*'],
    ARRAY['GDPR', 'SOC2'],
    70,
    true,
    ARRAY['compliance@SentryTemp.studio'],
    false,
    'admin'
  ),
  
  -- Policy 8: USB Device Control
  (
    'Removable Media Policy',
    'transfer',
    'Controls data transfer to USB drives and external devices',
    'high',
    'active',
    'block',
    ARRAY['All Departments'],
    ARRAY['confidential', 'restricted'],
    ARRAY['*.*'],
    ARRAY['ISO27001'],
    85,
    true,
    ARRAY['security@SentryTemp.studio'],
    true,
    'admin'
  );

-- DLP Violations
INSERT INTO dlp_violations (
  policy_id, violation_type, severity, status, user_email, username, department,
  data_type, data_classification, affected_records, source_location, destination_location,
  file_name, source_ip, destination_ip, detection_method, detected_at, detection_confidence,
  action_taken, response_time_seconds, business_impact, potential_data_loss, tags
) VALUES
  -- Violation 1: Critical PII breach
  (
    1, -- PII Protection Policy
    'data-leak',
    'critical',
    'investigating',
    'jane.wilson@contractor.com',
    'Jane Wilson',
    'Consulting',
    'pii',
    'confidential',
    127,
    'Local Drive - C:\Users\Jane\Documents',
    'External Email - personal@gmail.com',
    'customer_data.xlsx',
    '192.168.2.104',
    '203.0.113.45',
    'pattern-match',
    NOW() - INTERVAL '2 hours',
    98.50,
    'blocked',
    5,
    'high',
    true,
    ARRAY['urgent', 'pii-breach', 'external-transfer']
  ),
  
  -- Violation 2: Financial data access
  (
    2, -- Financial Data Access Control
    'unauthorized-access',
    'high',
    'resolved',
    'contractor@temp.com',
    'External Contractor',
    'Consulting',
    'financial',
    'restricted',
    45,
    'Finance Share - \\server\finance\reports',
    'Contractor Workstation',
    'Q4_financials.pdf',
    '192.168.2.104',
    NULL,
    'access-control',
    NOW() - INTERVAL '5 days',
    95.00,
    'blocked',
    2,
    'medium',
    false,
    ARRAY['access-denied', 'financial', 'contractor']
  ),
  
  -- Violation 3: Unencrypted data transfer
  (
    3, -- Encryption Policy
    'policy-breach',
    'high',
    'open',
    'user@SentryTemp.studio',
    'Mike Torres',
    'Security Operations',
    'confidential',
    'confidential',
    0,
    'Security Tools Share',
    'USB Drive E:',
    'security_configs.txt',
    '192.168.2.103',
    NULL,
    'device-monitoring',
    NOW() - INTERVAL '30 minutes',
    92.00,
    'alerted',
    1,
    'low',
    false,
    ARRAY['unencrypted', 'usb-transfer']
  ),
  
  -- Violation 4: External email with attachments
  (
    4, -- Email Transfer Policy
    'suspicious-activity',
    'medium',
    'false-positive',
    'sarah.chen@SentryTemp.studio',
    'Sarah Chen',
    'Engineering',
    'internal',
    'internal',
    1,
    'Engineering Workstation',
    'External Email - client@partner.com',
    'project_proposal.docx',
    '192.168.2.102',
    '198.51.100.78',
    'email-gateway',
    NOW() - INTERVAL '1 day',
    75.00,
    'alerted',
    8,
    'none',
    false,
    ARRAY['email', 'false-positive', 'approved']
  ),
  
  -- Violation 5: Cloud upload attempt
  (
    5, -- Cloud Storage Policy
    'policy-breach',
    'high',
    'resolved',
    'employee@SentryTemp.studio',
    'Marketing User',
    'Marketing',
    'confidential',
    'confidential',
    12,
    'Marketing Workstation',
    'Dropbox.com',
    'campaign_strategy.pptx',
    '192.168.2.150',
    '104.21.45.67',
    'web-proxy',
    NOW() - INTERVAL '3 days',
    88.00,
    'blocked',
    3,
    'medium',
    true,
    ARRAY['cloud-upload', 'blocked', 'marketing']
  ),
  
  -- Violation 6: Source code access
  (
    6, -- IP Protection Policy
    'unauthorized-access',
    'critical',
    'resolved',
    'contractor2@temp.com',
    'Temp Contractor',
    'Consulting',
    'ip',
    'restricted',
    234,
    'Git Repository Server',
    'Contractor Laptop',
    'algorithm_core.py',
    '192.168.1.200',
    '192.168.2.105',
    'access-control',
    NOW() - INTERVAL '7 days',
    99.00,
    'blocked',
    1,
    'high',
    true,
    ARRAY['source-code', 'ip-theft-attempt', 'critical']
  ),
  
  -- Violation 7: USB data transfer
  (
    8, -- Removable Media Policy
    'data-leak',
    'high',
    'investigating',
    'john.mitchell@SentryTemp.studio',
    'John Mitchell',
    'Executive',
    'confidential',
    'confidential',
    8,
    'Executive Workstation',
    'USB Drive F:',
    'board_meeting_notes.docx',
    '192.168.2.101',
    NULL,
    'device-monitoring',
    NOW() - INTERVAL '4 hours',
    85.00,
    'alerted',
    12,
    'medium',
    false,
    ARRAY['usb', 'executive', 'investigating']
  ),
  
  -- Violation 8: Recent pattern detection
  (
    1, -- PII Protection Policy
    'suspicious-activity',
    'medium',
    'open',
    'user2@SentryTemp.studio',
    'Database Admin',
    'IT Operations',
    'pii',
    'confidential',
    1500,
    'Database Server',
    'Data Warehouse',
    'customer_export.csv',
    '192.168.1.11',
    '192.168.1.50',
    'ml-detection',
    NOW() - INTERVAL '15 minutes',
    82.50,
    'alerted',
    45,
    'low',
    false,
    ARRAY['large-export', 'monitoring', 'database']
  );

-- Update policy trigger counts based on violations
UPDATE dlp_policies SET 
  trigger_count = (SELECT COUNT(*) FROM dlp_violations WHERE policy_id = dlp_policies.id),
  last_triggered = (SELECT MAX(detected_at) FROM dlp_violations WHERE policy_id = dlp_policies.id);

-- Success message
SELECT 'DLP seed data loaded successfully!' as message,
       (SELECT COUNT(*) FROM dlp_policies) as policies,
       (SELECT COUNT(*) FROM dlp_violations) as violations;




