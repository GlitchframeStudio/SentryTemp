-- Assets Management Schema
-- Tracks hardware, software, and IT assets across the organization

CREATE TABLE IF NOT EXISTS assets (
  id SERIAL PRIMARY KEY,
  asset_tag VARCHAR(50) UNIQUE NOT NULL,
  asset_name VARCHAR(255) NOT NULL,
  asset_type VARCHAR(50) NOT NULL, -- 'hardware', 'software', 'network', 'mobile', 'cloud'
  category VARCHAR(100), -- 'laptop', 'server', 'license', 'firewall', etc.
  manufacturer VARCHAR(100),
  model VARCHAR(100),
  serial_number VARCHAR(100),
  
  -- Assignment & Location
  assigned_to VARCHAR(255),
  department VARCHAR(100),
  location VARCHAR(255),
  ip_address INET,
  mac_address VARCHAR(17),
  
  -- Status & Health
  status VARCHAR(50) DEFAULT 'active', -- 'active', 'inactive', 'maintenance', 'retired', 'lost'
  health_status VARCHAR(50) DEFAULT 'good', -- 'good', 'warning', 'critical', 'unknown'
  compliance_status VARCHAR(50) DEFAULT 'compliant', -- 'compliant', 'non-compliant', 'pending'
  
  -- Financial
  purchase_date DATE,
  warranty_expiry DATE,
  purchase_cost DECIMAL(10, 2),
  current_value DECIMAL(10, 2),
  
  -- Software/License specific
  license_key TEXT,
  license_expiry DATE,
  license_seats INTEGER,
  version VARCHAR(50),
  
  -- Security
  last_scan_date TIMESTAMP,
  vulnerability_count INTEGER DEFAULT 0,
  patch_level VARCHAR(50),
  encryption_status BOOLEAN DEFAULT false,
  
  -- Metadata
  notes TEXT,
  tags TEXT[], -- Array of tags for flexible categorization
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_by VARCHAR(100),
  last_modified_by VARCHAR(100)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_assets_type ON assets(asset_type);
CREATE INDEX IF NOT EXISTS idx_assets_status ON assets(status);
CREATE INDEX IF NOT EXISTS idx_assets_health ON assets(health_status);
CREATE INDEX IF NOT EXISTS idx_assets_assigned ON assets(assigned_to);
CREATE INDEX IF NOT EXISTS idx_assets_department ON assets(department);
CREATE INDEX IF NOT EXISTS idx_assets_location ON assets(location);
CREATE INDEX IF NOT EXISTS idx_assets_compliance ON assets(compliance_status);
CREATE INDEX IF NOT EXISTS idx_assets_ip ON assets(ip_address);
CREATE INDEX IF NOT EXISTS idx_assets_tags ON assets USING GIN(tags);

-- Asset maintenance/history tracking
CREATE TABLE IF NOT EXISTS asset_maintenance (
  id SERIAL PRIMARY KEY,
  asset_id INTEGER REFERENCES assets(id) ON DELETE CASCADE,
  maintenance_type VARCHAR(50) NOT NULL, -- 'repair', 'upgrade', 'patch', 'inspection'
  description TEXT,
  performed_by VARCHAR(255),
  performed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  cost DECIMAL(10, 2),
  downtime_minutes INTEGER,
  status VARCHAR(50) DEFAULT 'completed', -- 'scheduled', 'in-progress', 'completed', 'cancelled'
  notes TEXT
);

CREATE INDEX IF NOT EXISTS idx_maintenance_asset ON asset_maintenance(asset_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_date ON asset_maintenance(performed_at);

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_assets_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS assets_update_timestamp ON assets;
CREATE TRIGGER assets_update_timestamp
  BEFORE UPDATE ON assets
  FOR EACH ROW
  EXECUTE FUNCTION update_assets_timestamp();

-- Comments
COMMENT ON TABLE assets IS 'Central inventory of all organizational IT assets';
COMMENT ON TABLE asset_maintenance IS 'Maintenance and service history for assets';



