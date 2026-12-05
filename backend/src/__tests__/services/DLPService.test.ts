import { DLPService, DLPPolicy, DLPViolation } from '../../services/DLPService';
import { pool } from '../../config/database';

// Mock the database pool
jest.mock('../../config/database', () => ({
  pool: {
    query: jest.fn()
  }
}));

describe('DLPService', () => {
  const mockPolicy: DLPPolicy = {
    id: 1,
    policy_name: 'PCI Compliance Policy',
    policy_type: 'data-classification',
    description: 'Protect credit card data',
    severity: 'high',
    status: 'active',
    enforcement_action: 'block',
    applies_to: ['finance', 'sales'],
    data_types: ['credit_card', 'pii'],
    file_patterns: ['*.csv', '*.xlsx'],
    conditions: { contains_cc: true },
    actions: { block: true },
    compliance_frameworks: ['PCI-DSS'],
    risk_score: 85,
    created_at: new Date('2025-01-01'),
    updated_at: new Date('2025-01-01'),
    created_by: 'admin@example.com',
    last_modified_by: 'admin@example.com',
    last_triggered: new Date('2025-01-15'),
    trigger_count: 5,
    enabled: true,
    notification_emails: ['security@example.com'],
    auto_remediation: true
  };

  const mockViolation: DLPViolation = {
    id: 1,
    policy_id: 1,
    violation_type: 'data-leak',
    severity: 'high',
    status: 'open',
    user_id: 'user123',
    user_email: 'user@example.com',
    username: 'testuser',
    department: 'finance',
    data_type: 'credit_card',
    data_classification: 'confidential',
    affected_records: 10,
    source_location: '/finance/reports',
    destination_location: 'external-drive',
    file_name: 'customer_data.csv',
    file_path: '/finance/reports/customer_data.csv',
    file_size: 1024000,
    source_ip: '192.168.1.100',
    destination_ip: '10.0.0.50',
    protocol: 'SMB',
    detection_method: 'pattern-match',
    detected_at: new Date('2025-01-15'),
    detection_confidence: 95,
    action_taken: 'blocked',
    response_time_seconds: 2,
    remediation_notes: 'File transfer blocked',
    assigned_to: 'security-team@example.com',
    investigated_by: null,
    investigation_notes: null,
    resolved_at: null,
    resolution_type: null,
    impact_assessment: 'High risk of data breach',
    business_impact: 'Prevented potential PCI violation',
    potential_data_loss: true,
    created_at: new Date('2025-01-15'),
    updated_at: new Date('2025-01-15'),
    tags: ['pci', 'urgent']
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAllPolicies', () => {
    it('should get all policies without filters', async () => {
      (pool.query as jest.Mock).mockResolvedValue({ rows: [mockPolicy] });

      const result = await DLPService.getAllPolicies();

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT * FROM dlp_policies WHERE 1=1'),
        []
      );
      expect(result).toEqual([mockPolicy]);
    });


    it('should filter policies by type', async () => {
      (pool.query as jest.Mock).mockResolvedValue({ rows: [mockPolicy] });

      const result = await DLPService.getAllPolicies({ policy_type: 'data-classification' });

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('policy_type = $1'),
        ['data-classification']
      );
    });

    it('should filter policies by multiple criteria', async () => {
      (pool.query as jest.Mock).mockResolvedValue({ rows: [mockPolicy] });

      const result = await DLPService.getAllPolicies({
        policy_type: 'data-classification',
        status: 'active',
        severity: 'high',
        enabled: true
      });

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('policy_type = $1'),
        ['data-classification', 'active', 'high', true]
      );
      expect(result).toHaveLength(1);
    });

    it('should handle database errors', async () => {
      (pool.query as jest.Mock).mockRejectedValue(new Error('Database error'));

      await expect(DLPService.getAllPolicies()).rejects.toThrow('Database error');
    });
  });


  describe('getPolicyById', () => {
    it('should get policy by id', async () => {
      (pool.query as jest.Mock).mockResolvedValue({ rows: [mockPolicy] });

      const result = await DLPService.getPolicyById(1);

      expect(pool.query).toHaveBeenCalledWith(
        'SELECT * FROM dlp_policies WHERE id = $1',
        [1]
      );
      expect(result).toEqual(mockPolicy);
    });

    it('should return null if policy not found', async () => {
      (pool.query as jest.Mock).mockResolvedValue({ rows: [] });

      const result = await DLPService.getPolicyById(999);

      expect(result).toBeNull();
    });

    it('should handle database errors', async () => {
      (pool.query as jest.Mock).mockRejectedValue(new Error('Fetch failed'));

      await expect(DLPService.getPolicyById(1)).rejects.toThrow('Fetch failed');
    });
  });

  describe('createPolicy', () => {
    it('should create a new policy', async () => {
      (pool.query as jest.Mock).mockResolvedValue({ rows: [mockPolicy] });

      const newPolicy = {
        policy_name: 'New Policy',
        policy_type: 'encryption' as const,
        description: 'Test policy',
        created_by: 'admin@example.com'
      };

      const result = await DLPService.createPolicy(newPolicy);

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO dlp_policies'),
        expect.arrayContaining(['New Policy', 'encryption', 'Test policy'])
      );
      expect(result).toEqual(mockPolicy);
    });

    it('should handle database errors', async () => {
      (pool.query as jest.Mock).mockRejectedValue(new Error('Create failed'));

      await expect(DLPService.createPolicy({
        policy_name: 'Test',
        policy_type: 'encryption',
        description: 'Test'
      })).rejects.toThrow('Create failed');
    });
  });

  describe('updatePolicy', () => {
    it('should update policy fields', async () => {
      (pool.query as jest.Mock).mockResolvedValue({ rows: [mockPolicy] });

      const updates = {
        policy_name: 'Updated Policy',
        severity: 'critical' as const
      };

      const result = await DLPService.updatePolicy(1, updates);


      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE dlp_policies SET'),
        expect.arrayContaining(['Updated Policy', 'critical', 1])
      );
    });

    it('should return current policy if no updates provided', async () => {
      (pool.query as jest.Mock).mockResolvedValue({ rows: [mockPolicy] });

      const result = await DLPService.updatePolicy(1, {});

      expect(pool.query).toHaveBeenCalledWith(
        'SELECT * FROM dlp_policies WHERE id = $1',
        [1]
      );
    });

    it('should handle database errors', async () => {
      (pool.query as jest.Mock).mockRejectedValue(new Error('Update failed'));

      await expect(DLPService.updatePolicy(1, { policy_name: 'Test' }))
        .rejects.toThrow('Update failed');
    });
  });

  describe('deletePolicy', () => {
    it('should delete policy and return true', async () => {
      (pool.query as jest.Mock).mockResolvedValue({ rowCount: 1 });

      const result = await DLPService.deletePolicy(1);

      expect(pool.query).toHaveBeenCalledWith(
        'DELETE FROM dlp_policies WHERE id = $1',
        [1]
      );
      expect(result).toBe(true);
    });

    it('should return false if policy not found', async () => {
      (pool.query as jest.Mock).mockResolvedValue({ rowCount: 0 });

      const result = await DLPService.deletePolicy(999);

      expect(result).toBe(false);
    });

    it('should handle database errors', async () => {
      (pool.query as jest.Mock).mockRejectedValue(new Error('Delete failed'));

      await expect(DLPService.deletePolicy(1)).rejects.toThrow('Delete failed');
    });
  });

  describe('getAllViolations', () => {
    it('should get all violations without filters', async () => {
      (pool.query as jest.Mock).mockResolvedValue({ rows: [mockViolation] });

      const result = await DLPService.getAllViolations();

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT * FROM dlp_violations WHERE 1=1'),
        []
      );
      expect(result).toEqual([mockViolation]);
    });

    it('should filter violations by multiple criteria', async () => {
      (pool.query as jest.Mock).mockResolvedValue({ rows: [mockViolation] });


      const result = await DLPService.getAllViolations({
        policy_id: 1,
        violation_type: 'data-leak',
        severity: 'high',
        status: 'open',
        user_email: 'user@example.com',
        limit: 10,
        offset: 0
      });

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('policy_id = $1'),
        [1, 'data-leak', 'high', 'open', '%user@example.com%', 10]
      );
    });

    it('should handle database errors', async () => {
      (pool.query as jest.Mock).mockRejectedValue(new Error('Fetch failed'));

      await expect(DLPService.getAllViolations()).rejects.toThrow('Fetch failed');
    });
  });

  describe('getViolationById', () => {
    it('should get violation by id', async () => {
      (pool.query as jest.Mock).mockResolvedValue({ rows: [mockViolation] });

      const result = await DLPService.getViolationById(1);

      expect(pool.query).toHaveBeenCalledWith(
        'SELECT * FROM dlp_violations WHERE id = $1',
        [1]
      );
      expect(result).toEqual(mockViolation);
    });


    it('should return null if violation not found', async () => {
      (pool.query as jest.Mock).mockResolvedValue({ rows: [] });

      const result = await DLPService.getViolationById(999);

      expect(result).toBeNull();
    });
  });

  describe('createViolation', () => {
    it('should create a new violation', async () => {
      (pool.query as jest.Mock).mockResolvedValue({ rows: [mockViolation] });

      const newViolation = {
        policy_id: 1,
        violation_type: 'data-leak' as const,
        severity: 'high' as const,
        user_email: 'user@example.com',
        affected_records: 10
      };

      const result = await DLPService.createViolation(newViolation);

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO dlp_violations'),
        expect.arrayContaining([1, 'data-leak', 'high', 'open', 'user@example.com'])
      );
      expect(result).toEqual(mockViolation);
    });
  });

  describe('updateViolation', () => {
    it('should update violation fields', async () => {
      (pool.query as jest.Mock).mockResolvedValue({ rows: [mockViolation] });


      const updates = {
        status: 'investigating' as const,
        investigated_by: 'admin@example.com'
      };

      const result = await DLPService.updateViolation(1, updates);

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE dlp_violations SET'),
        expect.arrayContaining(['investigating', 'admin@example.com', 1])
      );
    });
  });

  describe('getDLPStats', () => {
    it('should get comprehensive DLP statistics', async () => {
      (pool.query as jest.Mock)
        .mockResolvedValueOnce({ rows: [{ count: '50' }] })  // total policies
        .mockResolvedValueOnce({ rows: [{ count: '30' }] })  // active policies
        .mockResolvedValueOnce({ rows: [{ count: '100' }] }) // total violations
        .mockResolvedValueOnce({ rows: [{ count: '20' }] })  // open violations
        .mockResolvedValueOnce({ rows: [{ count: '5' }] })   // critical violations
        .mockResolvedValueOnce({ rows: [{ type: 'data-leak', count: '50' }] }) // by type
        .mockResolvedValueOnce({ rows: [{ severity: 'high', count: '30' }] })  // by severity
        .mockResolvedValueOnce({ rows: [{ count: '10' }] })  // recent violations
        .mockResolvedValueOnce({ rows: [{ count: '8' }] });  // blocked attempts

      const result = await DLPService.getDLPStats();

      expect(result).toEqual({
        totalPolicies: 50,
        activePolicies: 30,
        totalViolations: 100,
        openViolations: 20,
        criticalViolations: 5,
        violationsByType: [{ type: 'data-leak', count: 50 }],
        violationsBySeverity: [{ severity: 'high', count: 30 }],
        recentViolations: 10,
        blockedAttempts: 8
      });
    });
  });

  describe('getCriticalViolations', () => {
    it('should get critical violations', async () => {
      const criticalViolation = { ...mockViolation, severity: 'critical' as const };
      (pool.query as jest.Mock).mockResolvedValue({ rows: [criticalViolation] });

      const result = await DLPService.getCriticalViolations();

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining("severity = 'critical'")
      );
      expect(result[0].severity).toBe('critical');
    });
  });

  describe('getViolationsByUser', () => {
    it('should get violations for specific user', async () => {
      (pool.query as jest.Mock).mockResolvedValue({ rows: [mockViolation] });

      const result = await DLPService.getViolationsByUser('user@example.com');

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('WHERE user_email = $1'),
        ['user@example.com']
      );
      expect(result).toEqual([mockViolation]);
    });
  });

  describe('updateViolationStatus', () => {
    it('should update status with notes and investigator', async () => {
      const updatedViolation = { ...mockViolation, status: 'investigating' as const };
      (pool.query as jest.Mock).mockResolvedValue({ rows: [updatedViolation] });

      const result = await DLPService.updateViolationStatus(
        1,
        'investigating',
        'Under review',
        'admin@example.com'
      );

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE dlp_violations SET'),
        expect.arrayContaining(['investigating', 'Under review', 'admin@example.com', 1])
      );
    });

    it('should set resolved_at when status is resolved', async () => {
      const resolvedViolation = { ...mockViolation, status: 'resolved' as const, resolved_at: new Date() };
      (pool.query as jest.Mock).mockResolvedValue({ rows: [resolvedViolation] });

      const result = await DLPService.updateViolationStatus(1, 'resolved');

      expect(pool.query).toHaveBeenCalled();
    });
  });
});

