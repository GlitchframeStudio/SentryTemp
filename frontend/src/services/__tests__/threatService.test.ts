import { threatService } from '../threatService';

// Mock axios
jest.mock('axios');

describe('Threat Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getActiveThreat', () => {
    it('fetches active threat successfully', async () => {
      const mockThreat = {
        id: '1',
        type: 'Malware',
        severity: 'Critical' as const,
        source: '192.168.1.100',
        firstSeen: new Date().toISOString(),
        lastActivity: new Date().toISOString(),
        affectedSystems: 5,
        description: 'Suspicious activity detected',
        status: 'active',
      };

      // Mock the axios instance
      (threatService as any).apiClient.get = jest.fn().mockResolvedValue({
        data: mockThreat,
      });

      const result = await threatService.getActiveThreat();

      expect(result).toEqual(mockThreat);
    });

    it('returns null on error', async () => {
      (threatService as any).apiClient.get = jest.fn().mockRejectedValue(
        new Error('Network error')
      );

      const result = await threatService.getActiveThreat();

      expect(result).toBeNull();
    });
  });

  describe('getThreatQueue', () => {
    it('fetches threat queue successfully', async () => {
      const mockThreats = [
        {
          id: '1',
          type: 'Malware',
          severity: 'Critical' as const,
          source: '192.168.1.100',
          firstSeen: new Date().toISOString(),
          lastActivity: new Date().toISOString(),
          affectedSystems: 5,
          description: 'Threat 1',
          status: 'active',
        },
      ];

      (threatService as any).apiClient.get = jest.fn().mockResolvedValue({
        data: mockThreats,
      });

      const result = await threatService.getThreatQueue();

      expect(result).toEqual(mockThreats);
    });

    it('returns empty array on error', async () => {
      (threatService as any).apiClient.get = jest.fn().mockRejectedValue(
        new Error('Network error')
      );

      const result = await threatService.getThreatQueue();

      expect(result).toEqual([]);
    });
  });

  describe('blockThreat', () => {
    it('blocks threat successfully', async () => {
      (threatService as any).apiClient.post = jest.fn().mockResolvedValue({});

      const result = await threatService.blockThreat('1');

      expect(result).toBe(true);
    });

    it('returns false on error', async () => {
      (threatService as any).apiClient.post = jest.fn().mockRejectedValue(
        new Error('Network error')
      );

      const result = await threatService.blockThreat('1');

      expect(result).toBe(false);
    });
  });
});

