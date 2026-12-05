-- Data Loss Prevention (DLP) Schema
-- Tracks policies, violations, and data protection rules

-- DLP Policies Table
CREATE TABLE IF NOT EXISTS dlp_policies (
  id SERIAL PRIMARY KEY,
  policy_name VARCHAR(255) NOT NULL,
  policy_type VARCHAR(50) NOT NULL, -- 'data-classification', 'access-control', 'encryption', 'transfer', 'retention'
  description TEXT,
  
  -- Policy Configuration
  severity VARCHAR(50) DEFAULT 'medium', -- 'low', 'medium', 'high', 'critical'
  status VARCHAR(50) DEFAULT 'active', -- 'active', 'inactive', 'testing', 'archived'
  enforcement_action VARCHAR(50) DEFAULT 'alert', -- 'alert', 'block', 'quarantine', 'encrypt'
  
  -- Scope
  applies_to TEXT[], -- Array of departments, users, or groups
  data_types TEXT[], -- Array of data types: 'pii', 'financial', 'health', 'ip', 'confidential'
  file_patterns TEXT[], -- Array of file patterns to match
  
  -- Rules
  conditions JSONB, -- JSON object with rule conditions
  actions JSONB, -- JSON object with actions to take
  
  -- Compliance
  compliance_frameworks TEXT[], -- 'GDPR', 'HIPAA', 'PCI-DSS', 'SOC2', 'ISO27001'
  risk_score INTEGER DEFAULT 0, -- 0-100 risk score
  
  -- Metadata
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_by VARCHAR(100),
  last_modified_by VARCHAR(100),
  last_triggered TIMESTAMP,
  trigger_count INTEGER DEFAULT 0,
  
  -- Additional
  enabled BOOLEAN DEFAULT true,
  notification_emails TEXT[],
  auto_remediation BOOLEAN DEFAULT false
);

-- DLP Violations Table
CREATE TABLE IF NOT EXISTS dlp_violations (
  id SERIAL PRIMARY KEY,
  policy_id INTEGER REFERENCES dlp_policies(id) ON DELETE SET NULL,
  
  -- Violation Details
  violation_type VARCHAR(50) NOT NULL, -- 'unauthorized-access', 'data-leak', 'policy-breach', 'suspicious-activity'
  severity VARCHAR(50) NOT NULL, -- 'low', 'medium', 'high', 'critical'
  status VARCHAR(50) DEFAULT 'open', -- 'open', 'investigating', 'resolved', 'false-positive', 'ignored'
  
  -- Who/What/Where
  user_id VARCHAR(100),
  user_email VARCHAR(255),
  username VARCHAR(100),
  department VARCHAR(100),
  
  -- Data Involved
  data_type VARCHAR(100), -- 'pii', 'financial', 'confidential', etc.
  data_classification VARCHAR(50), -- 'public', 'internal', 'confidential', 'restricted'
  affected_records INTEGER DEFAULT 0,
  
  -- Location/Source
  source_location VARCHAR(500),
  destination_location VARCHAR(500),
  file_name VARCHAR(500),
  file_path TEXT,
  file_size BIGINT,
  
  -- Network
  source_ip INET,
  destination_ip INET,
  protocol VARCHAR(50),
  
  -- Detection
  detection_method VARCHAR(100), -- 'pattern-match', 'ml-detection', 'user-report', 'audit'
  detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  detection_confidence DECIMAL(5,2), -- 0.00 to 100.00
  
  -- Response
  action_taken VARCHAR(100), -- 'alerted', 'blocked', 'quarantined', 'encrypted', 'none'
  response_time_seconds INTEGER,
  remediation_notes TEXT,
  
  -- Investigation
  assigned_to VARCHAR(100),
  investigated_by VARCHAR(100),
  investigation_notes TEXT,
  resolved_at TIMESTAMP,
  resolution_type VARCHAR(50), -- 'resolved', 'false-positive', 'accepted-risk', 'escalated'
  
  -- Impact
  impact_assessment TEXT,
  business_impact VARCHAR(50), -- 'none', 'low', 'medium', 'high', 'critical'
  potential_data_loss BOOLEAN DEFAULT false,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  tags TEXT[]
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_dlp_policies_type ON dlp_policies(policy_type);
CREATE INDEX IF NOT EXISTS idx_dlp_policies_status ON dlp_policies(status);
CREATE INDEX IF NOT EXISTS idx_dlp_policies_severity ON dlp_policies(severity);
CREATE INDEX IF NOT EXISTS idx_dlp_policies_enabled ON dlp_policies(enabled);

CREATE INDEX IF NOT EXISTS idx_dlp_violations_policy ON dlp_violations(policy_id);
CREATE INDEX IF NOT EXISTS idx_dlp_violations_type ON dlp_violations(violation_type);
CREATE INDEX IF NOT EXISTS idx_dlp_violations_severity ON dlp_violations(severity);
CREATE INDEX IF NOT EXISTS idx_dlp_violations_status ON dlp_violations(status);
CREATE INDEX IF NOT EXISTS idx_dlp_violations_user ON dlp_violations(user_email);
CREATE INDEX IF NOT EXISTS idx_dlp_violations_detected ON dlp_violations(detected_at);
CREATE INDEX IF NOT EXISTS idx_dlp_violations_source_ip ON dlp_violations(source_ip);

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_dlp_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS dlp_policies_update_timestamp ON dlp_policies;
CREATE TRIGGER dlp_policies_update_timestamp
  BEFORE UPDATE ON dlp_policies
  FOR EACH ROW
  EXECUTE FUNCTION update_dlp_timestamp();

DROP TRIGGER IF EXISTS dlp_violations_update_timestamp ON dlp_violations;
CREATE TRIGGER dlp_violations_update_timestamp
  BEFORE UPDATE ON dlp_violations
  FOR EACH ROW
  EXECUTE FUNCTION update_dlp_timestamp();

-- Comments
COMMENT ON TABLE dlp_policies IS 'Data Loss Prevention policies and rules';
COMMENT ON TABLE dlp_violations IS 'DLP policy violations and incidents';



