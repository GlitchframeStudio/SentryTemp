/**
 * Unit Tests for DataBreachService
 * Tests all 6 methods of the DataBreachService
 */

import { DataBreachService } from '../../services/DataBreachService';
import {
  mockQuery,
  resetMockQuery,
  createMockQueryResult,
  createMockDataBreach,
} from '../utils/mockDatabase';

describe('DataBreachService', () => {
  beforeEach(() => {
    resetMockQuery();
  });

  describe('getRecentBreaches', () => {
    it('should return recent breaches with default limit', async () => {
      const mockBreaches = [
        createMockDataBreach({ id: 1 }),
        createMockDataBreach({ id: 2 }),
      ];
      mockQuery.mockResolvedValueOnce(createMockQueryResult(mockBreaches));

      const result = await DataBreachService.getRecentBreaches();

      expect(result).toEqual(mockBreaches);
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('LIMIT $1'),
        [20]
      );
    });

    it('should return breaches with custom limit', async () => {
      const mockBreaches = [createMockDataBreach({ id: 1 })];
      mockQuery.mockResolvedValueOnce(createMockQueryResult(mockBreaches));

      const result = await DataBreachService.getRecentBreaches(5);

      expect(result).toHaveLength(1);
      expect(mockQuery).toHaveBeenCalledWith(expect.any(String), [5]);
    });

    it('should order by reported_date and created_at DESC', async () => {
      mockQuery.mockResolvedValueOnce(createMockQueryResult([]));

      await DataBreachService.getRecentBreaches();

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('ORDER BY reported_date DESC, created_at DESC'),
        expect.any(Array)
      );
    });
  });

  describe('getActiveBreaches', () => {
    it('should return only active and investigating breaches', async () => {
      const mockBreaches = [
        createMockDataBreach({ status: 'Active' }),
        createMockDataBreach({ status: 'Investigating' }),
      ];
      mockQuery.mockResolvedValueOnce(createMockQueryResult(mockBreaches));

      const result = await DataBreachService.getActiveBreaches();

      expect(result).toEqual(mockBreaches);
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining("WHERE status IN ('Active', 'Investigating')")
      );
    });

    it('should order by severity and reported_date', async () => {
      mockQuery.mockResolvedValueOnce(createMockQueryResult([]));

      await DataBreachService.getActiveBreaches();

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('ORDER BY severity DESC, reported_date DESC')
      );
    });
  });

  describe('getBreachStats', () => {
    it('should return comprehensive breach statistics', async () => {
      // Mock all 6 query results for stats
      mockQuery
        .mockResolvedValueOnce(createMockQueryResult([{ count: '25' }])) // total
        .mockResolvedValueOnce(createMockQueryResult([{ count: '8' }])) // active
        .mockResolvedValueOnce(createMockQueryResult([{ total: '150000' }])) // records
        .mockResolvedValueOnce(createMockQueryResult([{ count: '5' }])) // critical
        .mockResolvedValueOnce(createMockQueryResult([ // by severity
          { severity: 'Critical', count: '5' },
          { severity: 'High', count: '10' },
        ]))
        .mockResolvedValueOnce(createMockQueryResult([ // by status
          { status: 'Active', count: '8' },
          { status: 'Resolved', count: '17' },
        ]));

      const result = await DataBreachService.getBreachStats();

      expect(result).toEqual({
        totalBreaches: 25,
        activeBreaches: 8,
        totalRecordsAffected: 150000,
        criticalBreaches: 5,
        bySeverity: [
          { severity: 'Critical', count: '5' },
          { severity: 'High', count: '10' },
        ],
        byStatus: [
          { status: 'Active', count: '8' },
          { status: 'Resolved', count: '17' },
        ],
      });
      expect(mockQuery).toHaveBeenCalledTimes(6);
    });

    it('should handle zero records affected gracefully', async () => {
      mockQuery
        .mockResolvedValueOnce(createMockQueryResult([{ count: '0' }]))
        .mockResolvedValueOnce(createMockQueryResult([{ count: '0' }]))
        .mockResolvedValueOnce(createMockQueryResult([{ total: null }])) // null total
        .mockResolvedValueOnce(createMockQueryResult([{ count: '0' }]))
        .mockResolvedValueOnce(createMockQueryResult([]))
        .mockResolvedValueOnce(createMockQueryResult([]));

      const result = await DataBreachService.getBreachStats();

      expect(result.totalRecordsAffected).toBe(0);
    });
  });

  describe('createBreach', () => {
    it('should create a new data breach', async () => {
      const newBreach = {
        organization: 'Tech Corp',
        breach_date: new Date('2025-10-01'),
        affected_records: 5000,
        data_types: ['emails', 'passwords'],
        severity: 'High' as const,
        status: 'Active' as const,
        description: 'Database compromise',
        source: 'Internal audit',
      };

      const createdBreach = createMockDataBreach(newBreach);
      mockQuery.mockResolvedValueOnce(createMockQueryResult([createdBreach]));

      const result = await DataBreachService.createBreach(newBreach);

      expect(result).toEqual(createdBreach);
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO data_breaches'),
        expect.any(Array)
      );
    });
  });

  describe('updateBreachStatus', () => {
    it('should update breach status to Resolved', async () => {
      const updatedBreach = createMockDataBreach({
        id: 1,
        status: 'Resolved',
      });
      mockQuery.mockResolvedValueOnce(createMockQueryResult([updatedBreach]));

      const result = await DataBreachService.updateBreachStatus(1, 'Resolved');

      expect(result.status).toBe('Resolved');
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE data_breaches'),
        ['Resolved', 1]
      );
    });

    it('should update breach status to Investigating', async () => {
      const updatedBreach = createMockDataBreach({
        id: 2,
        status: 'Investigating',
      });
      mockQuery.mockResolvedValueOnce(createMockQueryResult([updatedBreach]));

      const result = await DataBreachService.updateBreachStatus(2, 'Investigating');

      expect(result.status).toBe('Investigating');
    });
  });

  describe('searchBreaches', () => {
    it('should search breaches by organization', async () => {
      const mockBreaches = [
        createMockDataBreach({ organization: 'Tech Corp' }),
      ];
      mockQuery.mockResolvedValueOnce(createMockQueryResult(mockBreaches));

      const result = await DataBreachService.searchBreaches({
        organization: 'Tech Corp',
      });

      expect(result).toEqual(mockBreaches);
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('organization'),
        expect.any(Array)
      );
    });

    it('should search breaches by severity', async () => {
      const mockBreaches = [
        createMockDataBreach({ severity: 'Critical' }),
      ];
      mockQuery.mockResolvedValueOnce(createMockQueryResult(mockBreaches));

      const result = await DataBreachService.searchBreaches({
        severity: 'Critical',
      });

      expect(result).toEqual(mockBreaches);
    });

    it('should search with multiple filters', async () => {
      mockQuery.mockResolvedValueOnce(createMockQueryResult([]));

      await DataBreachService.searchBreaches({
        organization: 'Corp',
        severity: 'High',
        status: 'Active',
      });

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('WHERE'),
        expect.any(Array)
      );
    });
  });

  describe('Error Handling', () => {
    it('should handle database errors in getRecentBreaches', async () => {
      mockQuery.mockRejectedValueOnce(new Error('Connection timeout'));

      await expect(
        DataBreachService.getRecentBreaches()
      ).rejects.toThrow('Connection timeout');
    });

    it('should handle errors in getBreachStats', async () => {
      mockQuery.mockRejectedValueOnce(new Error('Query failed'));

      await expect(
        DataBreachService.getBreachStats()
      ).rejects.toThrow('Query failed');
    });
  });
});

