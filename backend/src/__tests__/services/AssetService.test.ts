/**
 * Unit Tests for AssetService
 * Tests asset management functionality
 */

import { AssetService } from '../../services/AssetService';
import {
  mockQuery,
  resetMockQuery,
  createMockQueryResult,
  createMockAsset,
} from '../utils/mockDatabase';

describe('AssetService', () => {
  beforeEach(() => {
    resetMockQuery();
  });

  describe('getAllAssets', () => {
    it('should return all assets', async () => {
      const mockAssets = [
        createMockAsset({ id: 1, asset_type: 'Server' }),
        createMockAsset({ id: 2, asset_type: 'Laptop' }),
      ];
      mockQuery.mockResolvedValueOnce(createMockQueryResult(mockAssets));

      const result = await AssetService.getAllAssets();

      expect(result).toEqual(mockAssets);
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringMatching(/SELECT \* FROM assets WHERE 1=1/),
        expect.any(Array)
      );
    });

    it('should filter assets by type', async () => {
      const mockAssets = [createMockAsset({ asset_type: 'hardware' })];
      mockQuery.mockResolvedValueOnce(createMockQueryResult(mockAssets));

      const result = await AssetService.getAllAssets({ asset_type: 'hardware' });

      expect(result).toEqual(mockAssets);
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('asset_type = $1'),
        ['hardware']
      );
    });

    it('should filter assets by status', async () => {
      const mockAssets = [createMockAsset({ status: 'active' })];
      mockQuery.mockResolvedValueOnce(createMockQueryResult(mockAssets));

      const result = await AssetService.getAllAssets({ status: 'active' });

      expect(result).toEqual(mockAssets);
    });
  });

  describe('getAssetById', () => {
    it('should return asset by id', async () => {
      const mockAsset = createMockAsset({ id: 1 });
      mockQuery.mockResolvedValueOnce(createMockQueryResult([mockAsset]));

      const result = await AssetService.getAssetById(1);

      expect(result).toEqual(mockAsset);
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('WHERE id = $1'),
        [1]
      );
    });

    it('should return null if asset not found', async () => {
      mockQuery.mockResolvedValueOnce(createMockQueryResult([]));

      const result = await AssetService.getAssetById(999);

      expect(result).toBeNull();
    });
  });

  describe('getAssetStats', () => {
    it('should return comprehensive asset statistics', async () => {
      mockQuery
        .mockResolvedValueOnce(createMockQueryResult([{ count: '50' }])) // total
        .mockResolvedValueOnce(createMockQueryResult([{ count: '45' }])) // active
        .mockResolvedValueOnce(createMockQueryResult([{ count: '3' }])) // critical
        .mockResolvedValueOnce(createMockQueryResult([{ count: '2' }])) // non-compliant
        .mockResolvedValueOnce(createMockQueryResult([ // by type
          { type: 'hardware', count: '20' },
          { type: 'software', count: '30' },
        ]))
        .mockResolvedValueOnce(createMockQueryResult([ // by status
          { status: 'active', count: '45' },
          { status: 'inactive', count: '5' },
        ]))
        .mockResolvedValueOnce(createMockQueryResult([{ count: '10' }])) // warranty expiring
        .mockResolvedValueOnce(createMockQueryResult([{ count: '5' }])); // vulnerable

      const result = await AssetService.getAssetStats();

      expect(result).toEqual({
        totalAssets: 50,
        activeAssets: 45,
        criticalAssets: 3,
        nonCompliantAssets: 2,
        assetsByType: [
          { type: 'hardware', count: 20 },
          { type: 'software', count: 30 },
        ],
        assetsByStatus: [
          { status: 'active', count: 45 },
          { status: 'inactive', count: 5 },
        ],
        warrantyExpiringSoon: 10,
        vulnerableAssets: 5,
      });
      expect(mockQuery).toHaveBeenCalledTimes(8);
    });
  });

  describe('getAssetsNeedingAttention', () => {
    it('should return assets requiring maintenance', async () => {
      const mockAssets = [
        createMockAsset({ 
          id: 1, 
          next_maintenance: new Date('2025-10-25'),
          status: 'Active'
        }),
      ];
      mockQuery.mockResolvedValueOnce(createMockQueryResult(mockAssets));

      const result = await AssetService.getAssetsNeedingAttention();

      expect(result).toEqual(mockAssets);
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining("health_status = 'critical'")
      );
    });
  });

  describe('createAsset', () => {
    it('should create a new asset', async () => {
      const newAsset = {
        asset_name: 'New Server',
        asset_type: 'hardware' as const,
        serial_number: 'SRV-NEW-001',
        status: 'active' as const,
        location: 'DC-A',
        owner: 'IT Dept',
        value: 10000,
      };

      const createdAsset = createMockAsset(newAsset);
      mockQuery.mockResolvedValueOnce(createMockQueryResult([createdAsset]));

      const result = await AssetService.createAsset(newAsset);

      expect(result).toEqual(createdAsset);
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO assets'),
        expect.any(Array)
      );
    });
  });

  describe('updateAsset', () => {
    it('should update an existing asset', async () => {
      const updates = { status: 'maintenance' as const, location: 'DC-B' };
      const updatedAsset = createMockAsset({ id: 1, ...updates });
      mockQuery.mockResolvedValueOnce(createMockQueryResult([updatedAsset]));

      const result = await AssetService.updateAsset(1, updates);

      expect(result).toEqual(updatedAsset);
    });
  });

  describe('deleteAsset', () => {
    it('should delete an asset by id', async () => {
      const deletedAsset = createMockAsset({ id: 1 });
      mockQuery.mockResolvedValueOnce(createMockQueryResult([deletedAsset]));

      const result = await AssetService.deleteAsset(1);

      expect(result).toBe(true);
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('DELETE FROM assets WHERE id = $1'),
        [1]
      );
    });
  });

  describe('getMaintenanceHistory', () => {
    it('should return maintenance records for an asset', async () => {
      const mockRecords = [
        {
          id: 1,
          asset_id: 1,
          maintenance_type: 'Routine',
          performed_date: new Date('2025-09-15'),
          description: 'Regular service',
        },
      ];
      mockQuery.mockResolvedValueOnce(createMockQueryResult(mockRecords));

      const result = await AssetService.getAssetMaintenance(1);

      expect(result).toEqual(mockRecords);
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('asset_id = $1'),
        [1]
      );
    });
  });

  describe('createMaintenance', () => {
    it('should create a maintenance record', async () => {
      const newRecord = {
        asset_id: 1,
        maintenance_type: 'repair' as const,
        performed_date: new Date('2025-10-30'),
        description: 'Hard drive replacement',
        cost: 500,
      };

      const createdRecord = { id: 1, ...newRecord };
      mockQuery.mockResolvedValueOnce(createMockQueryResult([createdRecord]));

      const result = await AssetService.createMaintenance(newRecord);

      expect(result).toEqual(createdRecord);
    });
  });

  describe('Error Handling', () => {
    it('should handle database errors in getAllAssets', async () => {
      mockQuery.mockRejectedValueOnce(new Error('Database error'));

      await expect(AssetService.getAllAssets()).rejects.toThrow('Database error');
    });

    it('should handle errors in getAssetStats', async () => {
      mockQuery.mockRejectedValueOnce(new Error('Stats query failed'));

      await expect(AssetService.getAssetStats()).rejects.toThrow('Stats query failed');
    });
  });
});

