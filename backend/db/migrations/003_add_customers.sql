
CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  environment TEXT NOT NULL DEFAULT 'Cloud',
  status TEXT NOT NULL DEFAULT 'Active',
  systems_count INTEGER DEFAULT 0,
  users_count INTEGER DEFAULT 0,
  network_cidr TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Seed some initial data so it's not empty
INSERT INTO customers (name, email, environment, status, systems_count, users_count, network_cidr) VALUES 
('Acme Ops', 'admin@acme.com', 'Cloud', 'Active', 45, 120, '10.0.0.0/16'),
('Globex Sec', 'sec@globex.com', 'On-Prem', 'Warning', 12, 40, '192.168.1.0/24'),
('Soylent Data', 'ops@soylent.com', 'Hybrid', 'Active', 88, 350, '172.16.0.0/12');

