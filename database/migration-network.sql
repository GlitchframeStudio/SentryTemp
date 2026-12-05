-- Migration: Add Network Monitoring Tables
-- Creates tables for network devices, events, and firewall rules

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Network Devices Table
CREATE TABLE IF NOT EXISTS network_devices (
    id SERIAL PRIMARY KEY,
    uuid UUID DEFAULT uuid_generate_v4() UNIQUE,
    name VARCHAR(255) NOT NULL,
    ip_address INET UNIQUE NOT NULL,
    mac_address MACADDR,
    device_type VARCHAR(50) CHECK (device_type IN ('desktop', 'laptop', 'server', 'mobile', 'iot', 'unknown')),
    operating_system VARCHAR(100),
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'idle', 'offline', 'blocked', 'isolated')),
    risk_level VARCHAR(20) DEFAULT 'low' CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
    owner VARCHAR(255),
    location VARCHAR(255),
    is_trusted BOOLEAN DEFAULT false,
    blocked BOOLEAN DEFAULT false,
    isolated BOOLEAN DEFAULT false,
    first_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Network Events Table
CREATE TABLE IF NOT EXISTS network_events (
    id SERIAL PRIMARY KEY,
    device_id INTEGER REFERENCES network_devices(id),
    event_type VARCHAR(100) NOT NULL,
    severity VARCHAR(20) CHECK (severity IN ('info', 'warning', 'alert', 'critical')),
    description TEXT,
    source_ip INET,
    destination_ip INET,
    protocol VARCHAR(50),
    port INTEGER,
    bytes_transferred BIGINT,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Firewall Rules Table
CREATE TABLE IF NOT EXISTS firewall_rules (
    id SERIAL PRIMARY KEY,
    uuid UUID DEFAULT uuid_generate_v4() UNIQUE,
    name VARCHAR(255) NOT NULL,
    rule_type VARCHAR(50) CHECK (rule_type IN ('allow', 'block', 'monitor')),
    priority INTEGER DEFAULT 100,
    source_ip CIDR,
    destination_ip CIDR,
    source_port INTEGER,
    destination_port INTEGER,
    protocol VARCHAR(50),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'testing')),
    blocked_count INTEGER DEFAULT 0,
    allowed_count INTEGER DEFAULT 0,
    description TEXT,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_network_devices_ip ON network_devices(ip_address);
CREATE INDEX IF NOT EXISTS idx_network_devices_status ON network_devices(status);
CREATE INDEX IF NOT EXISTS idx_network_devices_risk_level ON network_devices(risk_level);
CREATE INDEX IF NOT EXISTS idx_network_events_device_id ON network_events(device_id);
CREATE INDEX IF NOT EXISTS idx_network_events_created_at ON network_events(created_at);
CREATE INDEX IF NOT EXISTS idx_firewall_rules_status ON firewall_rules(status);

-- Create triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER IF NOT EXISTS update_network_devices_updated_at 
BEFORE UPDATE ON network_devices
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER IF NOT EXISTS update_firewall_rules_updated_at 
BEFORE UPDATE ON firewall_rules
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

COMMIT;



