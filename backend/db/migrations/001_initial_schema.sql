-- =============================================
-- Migration: 001_initial_schema.sql
-- Description: Adds tables for SentryTemp OSI features (Network, Surveillance) 
--              and updates Users for Settings.
-- =============================================

-- 1. Network Devices (For Network Monitor)
-- Stores devices discovered by the OSI Network Scanner
CREATE TABLE IF NOT EXISTS network_devices (
    id SERIAL PRIMARY KEY,
    mac_address VARCHAR(17) UNIQUE NOT NULL,
    ip_address VARCHAR(15),
    hostname VARCHAR(255),
    device_type VARCHAR(50) DEFAULT 'unknown', -- server, desktop, laptop, mobile, iot
    status VARCHAR(50) DEFAULT 'offline',    -- active, offline, warning
    risk_level VARCHAR(20) DEFAULT 'low',    -- low, medium, high, critical
    last_seen TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for fast lookups by IP (common query)
CREATE INDEX IF NOT EXISTS idx_network_devices_ip ON network_devices(ip_address);

-- 2. Surveillance Logs (For Asset Manager & File Watcher)
-- Stores real-time file system events fro OSI File Watcher
CREATE TABLE IF NOT EXISTS surveillance_logs (
    id SERIAL PRIMARY KEY,
    agent_id UUID,                           -- ID of the SentryTemp OSI agent reporting this
    event_type VARCHAR(50) NOT NULL,         -- FILE_ACCESS, FILE_MODIFY, FILE_DELETE, USB_INSERT
    file_path TEXT NOT NULL,
    file_size BIGINT,
    process_name VARCHAR(255),               -- Process that touched the file (if available)
    severity VARCHAR(20) DEFAULT 'low',      -- info, low, medium, high, critical
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB DEFAULT '{}'              -- Extra details (user, permissions, etc)
);

-- Index for recent logs dashboard
CREATE INDEX IF NOT EXISTS idx_surveillance_logs_timestamp ON surveillance_logs(timestamp DESC);

-- 3. User Settings (For Frontend Preferences)
-- Adds a JSONB column to existing table to store UI preferences without new tables
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='settings') THEN
        ALTER TABLE users ADD COLUMN settings JSONB DEFAULT '{
            "theme": "dark",
            "notifications": {
                "email": true,
                "push": true,
                "security_alerts": true
            },
            "dashboard_layout": "default"
        }';
    END IF;
END $$;

-- 4. System Metrics History (For Historical Graphs)
CREATE TABLE IF NOT EXISTS system_metrics (
    id SERIAL PRIMARY KEY,
    agent_id UUID,
    cpu_usage NUMERIC(5,2),
    ram_usage BIGINT,
    network_in BIGINT,
    network_out BIGINT,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


