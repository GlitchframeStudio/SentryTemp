/**
 * Mock Database Utilities for Testing
 * Provides test data factories and mock utilities
 */

import { query } from '../../config/database';
type QueryResult<T = any> = { rows: T[]; rowCount: number | null; command?: string; oid?: number; fields?: any[] };

// Get the mocked query function
export const mockQuery = query as jest.MockedFunction<typeof query>;

// Reset mock between tests
export const resetMockQuery = () => {
  mockQuery.mockReset();
  mockQuery.mockClear();
};

export const createMockQueryResult = <T = any>(rows: T[]): QueryResult<T> => ({
  rows,
  rowCount: rows.length,
  command: 'SELECT',
  oid: 0,
  fields: [],
});

// Common test data factories
export const createMockSecurityEvent = (overrides = {}) => ({
  id: 1,
  event_type: 'Malware Detection',
  severity: 'High',
  source_ip: '192.168.1.100',
  target_ip: '10.0.0.50',
  user_id: null,
  description: 'Suspicious file detected',
  details: { file: 'malware.exe' },
  status: 'Active',
  created_at: new Date('2025-10-30T10:00:00Z'),
  resolved_at: null,
  resolved_by: null,
  ...overrides,
});

export const createMockDataBreach = (overrides = {}) => ({
  id: 1,
  organization: 'Tech Company',
  breach_date: new Date('2025-10-01'),
  reported_date: new Date('2025-10-15'),
  affected_records: 100000,
  data_types: ['emails', 'passwords'],
  severity: 'High',
  status: 'Active',
  description: 'Data breach incident',
  source: 'Security audit',
  impact: 'Customer data exposed',
  created_at: new Date('2025-10-30T10:00:00Z'),
  updated_at: new Date('2025-10-30T10:00:00Z'),
  ...overrides,
});

export const createMockNetworkDevice = (overrides = {}) => ({
  id: 1,
  device_name: 'Router-01',
  device_type: 'router',
  ip_address: '192.168.1.1',
  mac_address: '00:1B:44:11:3A:B7',
  location: 'Main Office',
  status: 'online',
  last_seen: new Date('2025-10-30T10:00:00Z'),
  firmware_version: '1.0.5',
  manufacturer: 'Cisco',
  model: 'ISR4331',
  notes: 'Main gateway router',
  created_at: new Date('2025-10-30T10:00:00Z'),
  updated_at: new Date('2025-10-30T10:00:00Z'),
  ...overrides,
});

export const createMockAuditLog = (overrides = {}) => ({
  id: 1,
  user_id: 1,
  username: 'admin',
  action: 'login',
  resource_type: 'authentication',
  resource_id: null,
  ip_address: '192.168.1.100',
  user_agent: 'Mozilla/5.0',
  status: 'success',
  details: {},
  timestamp: new Date('2025-10-30T10:00:00Z'),
  ...overrides,
});

export const createMockAsset = (overrides = {}) => ({
  id: 1,
  asset_name: 'Server-01',
  asset_type: 'hardware',
  serial_number: 'SRV-001-2024',
  manufacturer: 'Dell',
  model: 'PowerEdge R740',
  purchase_date: new Date('2024-01-15'),
  warranty_expiry: new Date('2027-01-15'),
  value: 15000,
  status: 'active',
  location: 'Data Center A',
  department: 'IT',
  assigned_to: 'John Doe',
  health_status: 'good',
  compliance_status: 'compliant',
  last_audit_date: new Date('2025-09-01'),
  next_maintenance: new Date('2025-12-01'),
  notes: 'Primary production server',
  created_at: new Date('2025-10-30T10:00:00Z'),
  updated_at: new Date('2025-10-30T10:00:00Z'),
  ...overrides,
});

export const createMockDLPPolicy = (overrides = {}) => ({
  id: 1,
  policy_name: 'Credit Card Detection',
  policy_type: 'content',
  pattern: '\\d{4}-\\d{4}-\\d{4}-\\d{4}',
  severity: 'high',
  action: 'block',
  is_active: true,
  description: 'Detects credit card numbers',
  created_at: new Date('2025-10-30T10:00:00Z'),
  updated_at: new Date('2025-10-30T10:00:00Z'),
  ...overrides,
});

export const createMockUser = (overrides = {}) => ({
  id: 1,
  username: 'admin',
  email: 'admin@SentryTemp.studio',
  full_name: 'System Administrator',
  role: 'admin',
  department: 'IT Security',
  is_active: true,
  last_login: new Date('2025-10-30T10:00:00Z'),
  created_at: new Date('2025-10-30T10:00:00Z'),
  updated_at: new Date('2025-10-30T10:00:00Z'),
  ...overrides,
});


