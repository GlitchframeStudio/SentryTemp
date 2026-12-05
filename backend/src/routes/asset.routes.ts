import { Router } from 'express';
import { AssetController } from '../controllers/asset.controller';
import multer from 'multer';

const router = Router();
const upload = multer({ dest: 'temp_uploads/' });

router.get('/stats', AssetController.getStats);
router.get('/inventory', AssetController.getInventory);
router.post('/', upload.single('file'), AssetController.createAsset);
router.patch('/:id', AssetController.updateAsset);
router.delete('/:id', AssetController.deleteAsset);

// Placeholders for specific endpoints used by frontend that map to inventory
router.get('/devices', (req, res) => res.json([])); // Legacy or separate
router.get('/software', (req, res) => res.json([])); // Legacy
router.get('/licenses', (req, res) => res.json([])); // Legacy
router.get('/access-logs', (req, res) => res.json([])); // Legacy

export default router;

