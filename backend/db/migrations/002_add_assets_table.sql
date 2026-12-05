-- Migration: 002_add_assets_table.sql
-- Description: Adds table for Asset Management

CREATE TABLE IF NOT EXISTS assets (
    id SERIAL PRIMARY KEY,
    filename VARCHAR(255) NOT NULL,
    size BIGINT NOT NULL,
    mime_type VARCHAR(100),
    classification VARCHAR(50) DEFAULT 'confidential', -- public, confidential, secret, top-secret
    tags TEXT DEFAULT '[]', -- JSON string for tags
    description TEXT,
    health INTEGER DEFAULT 100,
    status VARCHAR(50) DEFAULT 'healthy', -- healthy, warning, critical
    last_accessed TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for fast sorting/filtering
CREATE INDEX IF NOT EXISTS idx_assets_classification ON assets(classification);
CREATE INDEX IF NOT EXISTS idx_assets_created_at ON assets(created_at DESC);

