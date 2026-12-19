import { Router } from 'express';
import { SettingsController } from '../controllers/settings.controller';
import { authenticate, adminOnly } from '../middleware/auth.middleware';

const router = Router();

// Apply authentication to all settings routes
router.use(authenticate);

// Folders and networks that SentryTemp watches and protects
router.get('/monitoring', SettingsController.getMonitoring);
router.get('/monitoring/detect', SettingsController.detectMonitoring);
router.put('/monitoring', adminOnly, SettingsController.updateMonitoring);

// Get settings
router.get('/', SettingsController.getSettings);

// Update settings (Admin only)
router.put('/', adminOnly, SettingsController.updateSettings);

export default router;

