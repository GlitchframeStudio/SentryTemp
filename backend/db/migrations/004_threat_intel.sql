
-- 1. Security Events (The core "Threats")
CREATE TABLE IF NOT EXISTS security_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_type TEXT NOT NULL,
    severity TEXT NOT NULL, -- Low, Medium, High, Critical
    source_ip TEXT,
    location TEXT,
    description TEXT,
    status TEXT DEFAULT 'Open', -- Open, Active, Resolved, Blocked
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Seed Security Events (So the user doesn't see "0")
INSERT INTO security_events (event_type, severity, source_ip, location, description, status) VALUES
('Advanced Persistent Threat', 'Critical', '185.220.101.42', 'Eastern Europe', 'Suspicious network activity detected from external IP attempting to access sensitive data repositories.', 'Active'),
('Malware Detection', 'High', '192.168.1.45', 'Internal Network', 'Malicious file detected on endpoint. Quarantine initiated.', 'Active'),
('Phishing Campaign', 'Medium', 'External Email', 'Global', 'Coordinated phishing emails detected. Email filters updated.', 'Blocked'),
('SQL Injection Attempt', 'High', '45.33.22.11', 'North America', 'Repeated SQL injection patterns detected on login portal.', 'Open'),
('Port Scan', 'Low', '192.168.1.105', 'Internal Network', 'Internal host performing wide range port scan.', 'Resolved');


-- 2. Threat Intelligence (Feed Data)
CREATE TABLE IF NOT EXISTS threat_intelligence (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    indicator TEXT NOT NULL,
    type TEXT NOT NULL, -- IP, File Hash, Domain, Email
    risk TEXT NOT NULL, -- High, Critical, Medium
    source TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Seed Threat Intelligence
INSERT INTO threat_intelligence (indicator, type, risk, source) VALUES
('185.220.101.42', 'IP', 'High', 'ThreatFeed-Alpha'),
('malware.exe', 'File Hash', 'Critical', 'VirusTotal'),
('suspicious-domain.com', 'Domain', 'Medium', 'DNS Monitor'),
('admin@fake-bank.com', 'Email', 'High', 'Email Security Gateway'),
('103.20.15.1', 'IP', 'Critical', 'SentryTempNet Global');


-- 3. AI Predictions (Forecasts)
CREATE TABLE IF NOT EXISTS ai_predictions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    threat TEXT NOT NULL,
    probability INTEGER NOT NULL,
    timeframe TEXT,
    reasoning TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Seed AI Predictions
INSERT INTO ai_predictions (threat, probability, timeframe, reasoning) VALUES
('DDoS Attack', 72, 'Next 48 hours', 'Unusual traffic patterns detected from known botnet IPs'),
('Ransomware', 45, 'Next 7 days', 'Similar attack signatures observed in threat intelligence feeds'),
('Insider Threat', 30, 'Next 30 days', 'Anomaly detected in privileged user access logs');


