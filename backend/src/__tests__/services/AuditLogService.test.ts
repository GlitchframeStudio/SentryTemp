import { AuditLogService } from '../../services/AuditLogService';
import { query } from '../../config/database';

// Mock the database query function
jest.mock('../../config/database', () => ({
  query: jest.fn()
}));

describe('AuditLogService', () => {
  const mockAuditLog = {
    id: 1,
    user_id: 1,
    user_email: 'test@example.com',
    action: 'login',
    resource_type: 'user',
    resource_id: '1',
    result: 'Success',
    ip_address: '192.168.1.1',
    user_agent: 'Mozilla/5.0',
    changes: { status: 'active' },
    metadata: { location: 'office' },
    created_at: new Date('2025-01-01')
  };

  const mockQueryResult = {
    rows: [mockAuditLog],
    rowCount: 1,
    command: 'SELECT',
    oid: 0,
    fields: []
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });


  describe('getRecentLogs', () => {
    it('should get recent logs with default pagination', async () => {
      (query as jest.Mock).mockResolvedValue(mockQueryResult);

      const result = await AuditLogService.getRecentLogs();

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT id, user_id'),
        [50, 0]
      );
      expect(result).toEqual([mockAuditLog]);
    });

    it('should get recent logs with custom pagination', async () => {
      (query as jest.Mock).mockResolvedValue(mockQueryResult);

      const result = await AuditLogService.getRecentLogs(20, 10);

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('ORDER BY created_at DESC'),
        [20, 10]
      );
      expect(result).toHaveLength(1);
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Database error'));

      await expect(AuditLogService.getRecentLogs()).rejects.toThrow('Database error');
    });
  });


  describe('getLogsByUser', () => {
    it('should get logs for specific user', async () => {
      const userLogs = [
        mockAuditLog,
        { ...mockAuditLog, id: 2, action: 'logout' }
      ];
      (query as jest.Mock).mockResolvedValue({ ...mockQueryResult, rows: userLogs });

      const result = await AuditLogService.getLogsByUser(1);

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('WHERE user_id = $1'),
        [1, 50]
      );
      expect(result).toHaveLength(2);
      expect(result[0].user_id).toBe(1);
    });

    it('should get logs with custom limit', async () => {
      (query as jest.Mock).mockResolvedValue(mockQueryResult);

      const result = await AuditLogService.getLogsByUser(1, 10);

      expect(query).toHaveBeenCalledWith(
        expect.any(String),
        [1, 10]
      );
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('User logs fetch failed'));

      await expect(AuditLogService.getLogsByUser(1)).rejects.toThrow('User logs fetch failed');
    });
  });


  describe('getLogsByAction', () => {
    it('should get logs by action type', async () => {
      const loginLogs = [
        mockAuditLog,
        { ...mockAuditLog, id: 2 }
      ];
      (query as jest.Mock).mockResolvedValue({ ...mockQueryResult, rows: loginLogs });

      const result = await AuditLogService.getLogsByAction('login');

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('WHERE action = $1'),
        ['login', 50]
      );
      expect(result).toHaveLength(2);
      expect(result[0].action).toBe('login');
    });

    it('should handle different action types', async () => {
      const updateLog = { ...mockAuditLog, action: 'update' };
      (query as jest.Mock).mockResolvedValue({ ...mockQueryResult, rows: [updateLog] });

      const result = await AuditLogService.getLogsByAction('update', 25);

      expect(query).toHaveBeenCalledWith(
        expect.any(String),
        ['update', 25]
      );
      expect(result[0].action).toBe('update');
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Action logs fetch failed'));

      await expect(AuditLogService.getLogsByAction('login')).rejects.toThrow('Action logs fetch failed');
    });
  });


  describe('getFailedLogins', () => {
    it('should get failed login attempts', async () => {
      const failedLogin = { ...mockAuditLog, result: 'Failed' };
      (query as jest.Mock).mockResolvedValue({ ...mockQueryResult, rows: [failedLogin] });

      const result = await AuditLogService.getFailedLogins();

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining("action = 'login' AND result = 'Failed'"),
        [20]
      );
      expect(result[0].result).toBe('Failed');
      expect(result[0].action).toBe('login');
    });

    it('should get failed logins with custom limit', async () => {
      (query as jest.Mock).mockResolvedValue({ ...mockQueryResult, rows: [] });

      await AuditLogService.getFailedLogins(10);

      expect(query).toHaveBeenCalledWith(
        expect.any(String),
        [10]
      );
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Failed logins fetch failed'));

      await expect(AuditLogService.getFailedLogins()).rejects.toThrow('Failed logins fetch failed');
    });
  });


  describe('getLogStats', () => {
    it('should get audit log statistics', async () => {
      const statsData = {
        total_logs: '100',
        logs_24h: '25',
        failed_actions: '5',
        failed_logins: '2',
        unique_users: '10'
      };
      const topActionsData = [
        { action: 'login', count: '50' },
        { action: 'update', count: '30' }
      ];

      (query as jest.Mock)
        .mockResolvedValueOnce({ rows: [statsData] })
        .mockResolvedValueOnce({ rows: topActionsData });

      const result = await AuditLogService.getLogStats();

      expect(result).toEqual({
        totalLogs: 100,
        logs24h: 25,
        failedActions: 5,
        failedLogins: 2,
        uniqueUsers: 10,
        topActions: topActionsData
      });
    });

    it('should handle empty statistics', async () => {
      const emptyStats = {
        total_logs: '0',
        logs_24h: '0',
        failed_actions: '0',
        failed_logins: '0',
        unique_users: '0'
      };


      (query as jest.Mock)
        .mockResolvedValueOnce({ rows: [emptyStats] })
        .mockResolvedValueOnce({ rows: [] });

      const result = await AuditLogService.getLogStats();

      expect(result.totalLogs).toBe(0);
      expect(result.topActions).toEqual([]);
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Stats fetch failed'));

      await expect(AuditLogService.getLogStats()).rejects.toThrow('Stats fetch failed');
    });
  });

  describe('createLog', () => {
    it('should create audit log with all fields', async () => {
      const logData = {
        user_id: 1,
        user_email: 'test@example.com',
        action: 'login',
        resource_type: 'user',
        resource_id: '1',
        result: 'Success',
        ip_address: '192.168.1.1',
        user_agent: 'Mozilla/5.0',
        changes: { status: 'active' },
        metadata: { location: 'office' }
      };

      (query as jest.Mock).mockResolvedValue(mockQueryResult);


      const result = await AuditLogService.createLog(logData);

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO audit_logs'),
        [
          1,
          'test@example.com',
          'login',
          'user',
          '1',
          'Success',
          '192.168.1.1',
          'Mozilla/5.0',
          JSON.stringify({ status: 'active' }),
          JSON.stringify({ location: 'office' })
        ]
      );
      expect(result).toEqual(mockAuditLog);
    });

    it('should create audit log with minimal fields', async () => {
      const minimalLog = {
        action: 'system_event',
        result: 'Success'
      };

      (query as jest.Mock).mockResolvedValue(mockQueryResult);

      const result = await AuditLogService.createLog(minimalLog);

      expect(query).toHaveBeenCalledWith(
        expect.any(String),
        expect.arrayContaining([
          null, // user_id
          null, // user_email
          'system_event',
          null, // resource_type
          null, // resource_id
          'Success'
        ])
      );
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Log creation failed'));

      await expect(AuditLogService.createLog({
        action: 'test',
        result: 'Success'
      })).rejects.toThrow('Log creation failed');
    });
  });

  describe('searchLogs', () => {
    it('should search logs with all parameters', async () => {
      const searchParams = {
        query: 'test',
        startDate: new Date('2025-01-01'),
        endDate: new Date('2025-01-31'),
        userId: 1,
        action: 'login',
        result: 'Success',
        limit: 25
      };

      (query as jest.Mock).mockResolvedValue(mockQueryResult);

      const result = await AuditLogService.searchLogs(searchParams);

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('WHERE 1=1'),
        expect.arrayContaining([1, 'login', 'Success', searchParams.startDate, searchParams.endDate, '%test%', 25])
      );
      expect(result).toEqual([mockAuditLog]);
    });


    it('should search logs with only userId', async () => {
      (query as jest.Mock).mockResolvedValue(mockQueryResult);

      const result = await AuditLogService.searchLogs({ userId: 1 });

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('user_id = $1'),
        [1, 50]
      );
    });

    it('should search logs with text query', async () => {
      (query as jest.Mock).mockResolvedValue(mockQueryResult);

      const result = await AuditLogService.searchLogs({ query: 'login' });

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('ILIKE'),
        ['%login%', 50]
      );
    });

    it('should search logs with date range', async () => {
      const startDate = new Date('2025-01-01');
      const endDate = new Date('2025-01-31');
      (query as jest.Mock).mockResolvedValue(mockQueryResult);

      const result = await AuditLogService.searchLogs({ startDate, endDate });

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('created_at >='),
        [startDate, endDate, 50]
      );
    });

    it('should use default limit when not specified', async () => {
      (query as jest.Mock).mockResolvedValue(mockQueryResult);


      await AuditLogService.searchLogs({});

      expect(query).toHaveBeenCalledWith(
        expect.any(String),
        [50]
      );
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Search failed'));

      await expect(AuditLogService.searchLogs({})).rejects.toThrow('Search failed');
    });
  });
});

