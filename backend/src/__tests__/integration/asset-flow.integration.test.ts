/**
 * Integration Test: Asset Management Workflow
 * Tests: Create â†’ Read â†’ Update â†’ Delete Assets with Maintenance Records
 */

import request from 'supertest';
import express, { Express } from 'express';
import assetsRoutes from '../../routes/assets.routes';

describe('Asset Management Integration Tests', () => {
  let app: Express;
  let createdAssetId: number;

  beforeAll(() => {
    app = express();
    app.use(express.json());
    app.use('/api/assets', assetsRoutes);
  });

  describe('Complete Asset Lifecycle', () => {
    it('should create a new asset', async () => {
      const assetData = {
        asset_name: 'Integration Test Server',
        asset_type: 'server',
        category: 'hardware',
        status: 'active',
        location: 'Data Center A',
        purchase_date: '2025-01-01',
        warranty_expiry: '2028-01-01',
        assigned_to: 'IT Department',
        purchase_cost: 5000,
        asset_tag: 'TAG-AUTOTEST-001'
      };

      const response = await request(app)
        .post('/api/assets')
        .send(assetData)
        .expect(201)
        .expect('Content-Type', /json/);

      expect(response.body).toHaveProperty('id');
      expect(response.body.asset_name).toBe(assetData.asset_name);
      expect(response.body.asset_type).toBe(assetData.asset_type);

      createdAssetId = response.body.id;
    });

    it('should retrieve the created asset', async () => {
      const response = await request(app)
        .get(`/api/assets/${createdAssetId}`)
        .expect(200)
        .expect('Content-Type', /json/);

      expect(response.body.id).toBe(createdAssetId);
      expect(response.body.asset_name).toBe('Integration Test Server');
    });

    it('should list all assets including the created one', async () => {
      const response = await request(app)
        .get('/api/assets')
        .expect(200)
        .expect('Content-Type', /json/);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);

      const createdAsset = response.body.find((a: any) => a.id === createdAssetId);
      expect(createdAsset).toBeDefined();
    });

    it('should update the asset', async () => {
      const updateData = {
        status: 'maintenance',
        location: 'Data Center B'
      };

      const response = await request(app)
        .patch(`/api/assets/${createdAssetId}`)
        .send(updateData)
        .expect(200)
        .expect('Content-Type', /json/);

      expect(response.body.status).toBe('maintenance');
      expect(response.body.location).toBe('Data Center B');
    });

    it('should add maintenance record to asset', async () => {
      const maintenanceData = {
        maintenance_type: 'scheduled',
        description: 'Quarterly hardware check',
        performed_by: 'Tech Support',
        cost: 200
      };

      const response = await request(app)
        .post(`/api/assets/${createdAssetId}/maintenance`)
        .send(maintenanceData)
        .expect(201)
        .expect('Content-Type', /json/);

      expect(response.body).toHaveProperty('id');
      expect(response.body.maintenance_type).toBe('scheduled');
    });

    it('should retrieve maintenance history', async () => {
      const response = await request(app)
        .get(`/api/assets/${createdAssetId}/maintenance`)
        .expect(200)
        .expect('Content-Type', /json/);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0].description).toBe('Quarterly hardware check');
    });

    it('should delete the asset', async () => {
      await request(app)
        .delete(`/api/assets/${createdAssetId}`)
        .expect(204);

      // Verify asset is deleted
      await request(app)
        .get(`/api/assets/${createdAssetId}`)
        .expect(404);
    });
  });

  describe('Asset Statistics and Filtering', () => {
    it('should retrieve asset statistics', async () => {
      const response = await request(app)
        .get('/api/assets/stats')
        .expect(200)
        .expect('Content-Type', /json/);

      expect(response.body).toHaveProperty('totalAssets');
      expect(response.body).toHaveProperty('assetsByStatus');
      expect(response.body).toHaveProperty('assetsByType');
    });

    it('should filter assets by status', async () => {
      const response = await request(app)
        .get('/api/assets?status=active')
        .expect(200)
        .expect('Content-Type', /json/);

      expect(Array.isArray(response.body)).toBe(true);
      response.body.forEach((asset: any) => {
        expect(asset.status).toBe('active');
      });
    });

    it('should filter assets by type', async () => {
      const response = await request(app)
        .get('/api/assets?type=server')
        .expect(200)
        .expect('Content-Type', /json/);

      expect(Array.isArray(response.body)).toBe(true);
      response.body.forEach((asset: any) => {
        expect(asset.type).toBe('server');
      });
    });

    it('should get assets needing attention', async () => {
      const response = await request(app)
        .get('/api/assets/attention')
        .expect(200)
        .expect('Content-Type', /json/);

      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('Validation and Error Handling', () => {
    it('should reject asset creation with missing required fields', async () => {
      const invalidData = {
        name: 'Incomplete Asset'
        // Missing required fields
      };

      await request(app)
        .post('/api/assets')
        .send(invalidData)
        .expect(500);
    });

    it('should handle non-existent asset gracefully', async () => {
      await request(app)
        .get('/api/assets/99999')
        .expect(404);
    });

    it('should reject invalid asset ID format', async () => {
      await request(app)
        .get('/api/assets/invalid-id')
        .expect(400);
    });
  });
});

