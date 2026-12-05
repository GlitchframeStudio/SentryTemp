import request from 'supertest';
import express, { Express } from 'express';
import assetsRoutes from '../../routes/assets.routes';
import { AssetService } from '../../services/AssetService';

// Mock service dependencies
jest.mock('../../services/AssetService');

describe('Assets Routes', () => {
  let app: Express;

  beforeAll(() => {
    // Setup Express app with routes
    app = express();
    app.use(express.json());
    app.use('/api/assets', assetsRoutes);
  });

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  describe('GET /api/assets', () => {
    const mockAssets = [
      {
        id: 1,
        name: 'Server-01',
        asset_type: 'Server',
        status: 'active',
        health_status: 'healthy'
      },
      {
        id: 2,
        name: 'Workstation-01',
        asset_type: 'Workstation',
        status: 'active',
        health_status: 'healthy'
      }
    ];

    it('should return all assets', async () => {
      (AssetService.getAllAssets as jest.Mock).mockResolvedValue(mockAssets);

      const response = await request(app)
        .get('/api/assets')
        .expect(200);

      expect(response.body).toEqual(mockAssets);
      expect(AssetService.getAllAssets).toHaveBeenCalledWith(
        expect.objectContaining({})
      );
    });

    it('should return assets with filters', async () => {
      (AssetService.getAllAssets as jest.Mock).mockResolvedValue([mockAssets[0]]);

      const response = await request(app)
        .get('/api/assets?asset_type=Server&status=active')
        .expect(200);

      expect(response.body).toEqual([mockAssets[0]]);
      expect(AssetService.getAllAssets).toHaveBeenCalledWith(
        expect.objectContaining({
          asset_type: 'Server',
          status: 'active'
        })
      );
    });

    it('should handle errors when fetching assets', async () => {
      (AssetService.getAllAssets as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app)
        .get('/api/assets')
        .expect(500);

      expect(response.body.error).toBe('Failed to fetch assets');
    });
  });

  describe('GET /api/assets/stats', () => {
    const mockStats = {
      total: 100,
      active: 85,
      inactive: 10,
      maintenance: 5
    };

    it('should return asset statistics', async () => {
      (AssetService.getAssetStats as jest.Mock).mockResolvedValue(mockStats);

      const response = await request(app)
        .get('/api/assets/stats')
        .expect(200);

      expect(response.body).toEqual(mockStats);
      expect(AssetService.getAssetStats).toHaveBeenCalled();
    });

    it('should handle errors when fetching stats', async () => {
      (AssetService.getAssetStats as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app)
        .get('/api/assets/stats')
        .expect(500);

      expect(response.body.error).toBe('Failed to fetch asset statistics');
    });
  });

  describe('GET /api/assets/attention', () => {
    const mockAttentionAssets = [
      { id: 1, name: 'Critical Server', health_status: 'critical' }
    ];

    it('should return assets needing attention', async () => {
      (AssetService.getAssetsNeedingAttention as jest.Mock).mockResolvedValue(
        mockAttentionAssets
      );

      const response = await request(app)
        .get('/api/assets/attention')
        .expect(200);

      expect(response.body).toEqual(mockAttentionAssets);
    });
  });

  describe('GET /api/assets/:id', () => {
    const mockAsset = {
      id: 1,
      name: 'Server-01',
      asset_type: 'Server',
      status: 'active'
    };

    it('should return asset by id', async () => {
      (AssetService.getAssetById as jest.Mock).mockResolvedValue(mockAsset);

      const response = await request(app)
        .get('/api/assets/1')
        .expect(200);

      expect(response.body).toEqual(mockAsset);
      expect(AssetService.getAssetById).toHaveBeenCalledWith(1);
    });

    it('should return 400 for invalid asset id', async () => {
      const response = await request(app)
        .get('/api/assets/invalid')
        .expect(400);

      expect(response.body.error).toBe('Invalid asset ID');
    });

    it('should return 404 when asset not found', async () => {
      (AssetService.getAssetById as jest.Mock).mockResolvedValue(null);

      const response = await request(app)
        .get('/api/assets/999')
        .expect(404);

      expect(response.body.error).toBe('Asset not found');
    });

    it('should handle errors when fetching asset', async () => {
      (AssetService.getAssetById as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app)
        .get('/api/assets/1')
        .expect(500);

      expect(response.body.error).toBe('Failed to fetch asset');
    });
  });

  describe('POST /api/assets', () => {
    const newAssetData = {
      name: 'New Server',
      asset_type: 'Server',
      status: 'active'
    };

    const createdAsset = {
      id: 3,
      ...newAssetData
    };

    it('should create new asset', async () => {
      (AssetService.createAsset as jest.Mock).mockResolvedValue(createdAsset);

      const response = await request(app)
        .post('/api/assets')
        .send(newAssetData)
        .expect(201);

      expect(response.body).toEqual(createdAsset);
      expect(AssetService.createAsset).toHaveBeenCalledWith(newAssetData);
    });

    it('should handle errors when creating asset', async () => {
      (AssetService.createAsset as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app)
        .post('/api/assets')
        .send(newAssetData)
        .expect(500);

      expect(response.body.error).toBe('Failed to create asset');
    });
  });

  describe('PATCH /api/assets/:id', () => {
    const updateData = {
      status: 'maintenance'
    };

    const updatedAsset = {
      id: 1,
      name: 'Server-01',
      status: 'maintenance'
    };

    it('should update asset', async () => {
      (AssetService.updateAsset as jest.Mock).mockResolvedValue(updatedAsset);

      const response = await request(app)
        .patch('/api/assets/1')
        .send(updateData)
        .expect(200);

      expect(response.body).toEqual(updatedAsset);
      expect(AssetService.updateAsset).toHaveBeenCalledWith(1, updateData);
    });

    it('should return 400 for invalid asset id', async () => {
      const response = await request(app)
        .patch('/api/assets/invalid')
        .send(updateData)
        .expect(400);

      expect(response.body.error).toBe('Invalid asset ID');
    });

    it('should return 404 when asset not found', async () => {
      (AssetService.updateAsset as jest.Mock).mockResolvedValue(null);

      const response = await request(app)
        .patch('/api/assets/999')
        .send(updateData)
        .expect(404);

      expect(response.body.error).toBe('Asset not found');
    });

    it('should handle errors when updating asset', async () => {
      (AssetService.updateAsset as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app)
        .patch('/api/assets/1')
        .send(updateData)
        .expect(500);

      expect(response.body.error).toBe('Failed to update asset');
    });
  });

  describe('DELETE /api/assets/:id', () => {
    it('should delete asset', async () => {
      (AssetService.deleteAsset as jest.Mock).mockResolvedValue(true);

      await request(app)
        .delete('/api/assets/1')
        .expect(204);

      expect(AssetService.deleteAsset).toHaveBeenCalledWith(1);
    });

    it('should return 400 for invalid asset id', async () => {
      const response = await request(app)
        .delete('/api/assets/invalid')
        .expect(400);

      expect(response.body.error).toBe('Invalid asset ID');
    });

    it('should return 404 when asset not found', async () => {
      (AssetService.deleteAsset as jest.Mock).mockResolvedValue(false);

      const response = await request(app)
        .delete('/api/assets/999')
        .expect(404);

      expect(response.body.error).toBe('Asset not found');
    });
  });

  describe('GET /api/assets/:id/maintenance', () => {
    const mockMaintenance = [
      { id: 1, asset_id: 1, type: 'routine', date: '2024-01-01' },
      { id: 2, asset_id: 1, type: 'repair', date: '2024-02-01' }
    ];

    it('should return maintenance history', async () => {
      (AssetService.getAssetMaintenance as jest.Mock).mockResolvedValue(
        mockMaintenance
      );

      const response = await request(app)
        .get('/api/assets/1/maintenance')
        .expect(200);

      expect(response.body).toEqual(mockMaintenance);
      expect(AssetService.getAssetMaintenance).toHaveBeenCalledWith(1);
    });

    it('should return 400 for invalid asset id', async () => {
      const response = await request(app)
        .get('/api/assets/invalid/maintenance')
        .expect(400);

      expect(response.body.error).toBe('Invalid asset ID');
    });

    it('should handle errors when fetching maintenance', async () => {
      (AssetService.getAssetMaintenance as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app)
        .get('/api/assets/1/maintenance')
        .expect(500);

      expect(response.body.error).toBe('Failed to fetch maintenance records');
    });
  });

  describe('POST /api/assets/:id/maintenance', () => {
    const maintenanceData = {
      type: 'routine',
      description: 'Regular maintenance',
      date: '2024-03-01'
    };

    const createdMaintenance = {
      id: 3,
      asset_id: 1,
      ...maintenanceData
    };

    it('should create maintenance record', async () => {
      (AssetService.createMaintenance as jest.Mock).mockResolvedValue(
        createdMaintenance
      );

      const response = await request(app)
        .post('/api/assets/1/maintenance')
        .send(maintenanceData)
        .expect(201);

      expect(response.body).toEqual(createdMaintenance);
      expect(AssetService.createMaintenance).toHaveBeenCalledWith({
        ...maintenanceData,
        asset_id: 1
      });
    });

    it('should return 400 for invalid asset id', async () => {
      const response = await request(app)
        .post('/api/assets/invalid/maintenance')
        .send(maintenanceData)
        .expect(400);

      expect(response.body.error).toBe('Invalid asset ID');
    });

    it('should handle errors when creating maintenance', async () => {
      (AssetService.createMaintenance as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app)
        .post('/api/assets/1/maintenance')
        .send(maintenanceData)
        .expect(500);

      expect(response.body.error).toBe('Failed to create maintenance record');
    });
  });
});

