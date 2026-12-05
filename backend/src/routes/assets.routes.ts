import { Router } from 'express';
import { AssetService } from '../services/AssetService';

const router = Router();

/**
 * @swagger
 * /api/assets:
 *   get:
 *     tags: [Assets]
 *     summary: Get all assets
 *     parameters:
 *       - in: query
 *         name: asset_type
 *         schema: { type: string }
 *       - in: query
 *         name: status
 *         schema: { type: string }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: List of assets
 */
router.get('/', async (req, res) => {
  try {
    const filters = {
      asset_type: req.query.asset_type as string,
      status: req.query.status as string,
      health_status: req.query.health_status as string,
      compliance_status: req.query.compliance_status as string,
      department: req.query.department as string,
      assigned_to: req.query.assigned_to as string,
      search: req.query.search as string
    };

    const assets = await AssetService.getAllAssets(filters);
    res.json(assets);
  } catch (error) {
    console.error('Error fetching assets:', error);
    res.status(500).json({ error: 'Failed to fetch assets' });
  }
});

/**
 * @swagger
 * /api/assets/stats:
 *   get:
 *     tags: [Assets]
 *     summary: Get asset statistics
 *     responses:
 *       200:
 *         description: Asset statistics
 */
router.get('/stats', async (_req, res) => {
  try {
    const stats = await AssetService.getAssetStats();
    res.json(stats);
  } catch (error) {
    console.error('Error fetching asset stats:', error);
    res.status(500).json({ error: 'Failed to fetch asset statistics' });
  }
});

/**
 * @swagger
 * /api/assets/attention:
 *   get:
 *     tags: [Assets]
 *     summary: Get assets needing attention
 *     responses:
 *       200:
 *         description: Assets needing attention
 */
router.get('/attention', async (_req, res) => {
  try {
    const assets = await AssetService.getAssetsNeedingAttention();
    res.json(assets);
  } catch (error) {
    console.error('Error fetching assets needing attention:', error);
    res.status(500).json({ error: 'Failed to fetch assets needing attention' });
  }
});

/**
 * @swagger
 * /api/assets/{id}:
 *   get:
 *     tags: [Assets]
 *     summary: Get asset by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Asset details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Asset'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.get('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid asset ID' });
    }

    const asset = await AssetService.getAssetById(id);
    if (!asset) {
      return res.status(404).json({ error: 'Asset not found' });
    }

    res.json(asset);
  } catch (error) {
    console.error('Error fetching asset:', error);
    res.status(500).json({ error: 'Failed to fetch asset' });
  }
});

/**
 * @swagger
 * /api/assets:
 *   post:
 *     tags: [Assets]
 *     summary: Create new asset
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Asset'
 *     responses:
 *       201:
 *         description: Asset created
 */
router.post('/', async (req, res) => {
  try {
    const asset = await AssetService.createAsset(req.body);
    res.status(201).json(asset);
  } catch (error) {
    console.error('Error creating asset:', error);
    res.status(500).json({ error: 'Failed to create asset' });
  }
});

/**
 * @swagger
 * /api/assets/{id}:
 *   patch:
 *     tags: [Assets]
 *     summary: Update asset
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Asset'
 *     responses:
 *       200:
 *         description: Asset updated
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.patch('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid asset ID' });
    }

    const asset = await AssetService.updateAsset(id, req.body);
    if (!asset) {
      return res.status(404).json({ error: 'Asset not found' });
    }

    res.json(asset);
  } catch (error) {
    console.error('Error updating asset:', error);
    res.status(500).json({ error: 'Failed to update asset' });
  }
});

/**
 * @swagger
 * /api/assets/{id}:
 *   delete:
 *     tags: [Assets]
 *     summary: Delete asset
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       204:
 *         description: Asset deleted
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.delete('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid asset ID' });
    }

    const success = await AssetService.deleteAsset(id);
    if (!success) {
      return res.status(404).json({ error: 'Asset not found' });
    }

    res.status(204).send();
  } catch (error) {
    console.error('Error deleting asset:', error);
    res.status(500).json({ error: 'Failed to delete asset' });
  }
});

/**
 * @swagger
 * /api/assets/{id}/maintenance:
 *   get:
 *     tags: [Assets]
 *     summary: Get asset maintenance history
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Maintenance records
 */
router.get('/:id/maintenance', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid asset ID' });
    }

    const maintenance = await AssetService.getAssetMaintenance(id);
    res.json(maintenance);
  } catch (error) {
    console.error('Error fetching maintenance records:', error);
    res.status(500).json({ error: 'Failed to fetch maintenance records' });
  }
});

/**
 * @swagger
 * /api/assets/{id}/maintenance:
 *   post:
 *     tags: [Assets]
 *     summary: Create maintenance record
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       201:
 *         description: Maintenance record created
 */
router.post('/:id/maintenance', async (req, res) => {
  try {
    const assetId = parseInt(req.params.id);
    if (isNaN(assetId)) {
      return res.status(400).json({ error: 'Invalid asset ID' });
    }

    const maintenance = await AssetService.createMaintenance({
      ...req.body,
      asset_id: assetId
    });
    res.status(201).json(maintenance);
  } catch (error) {
    console.error('Error creating maintenance record:', error);
    res.status(500).json({ error: 'Failed to create maintenance record' });
  }
});

export default router;

