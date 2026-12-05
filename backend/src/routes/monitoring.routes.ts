import { Router } from 'express';
import { MonitoringController } from '../controllers/monitoring.controller';
import { asyncHandler } from '../middleware/error.middleware';

const router = Router();

/**
 * @swagger
 * /api/monitoring/metrics:
 *   get:
 *     tags: [Monitoring]
 *     summary: Get dashboard metrics
 *     responses:
 *       200:
 *         description: Dashboard metrics
 */
router.get('/metrics', asyncHandler(MonitoringController.getDashboardMetrics));

/**
 * @swagger
 * /api/monitoring/system-health:
 *   get:
 *     tags: [Monitoring]
 *     summary: Get system health metrics
 *     responses:
 *       200:
 *         description: System CPU, Memory, Network status
 */
router.get('/system-health', asyncHandler(MonitoringController.getSystemHealth));

/**
 * @swagger
 * /api/monitoring/network/devices:
 *   get:
 *     tags: [Monitoring]
 *     summary: Get network devices
 *     responses:
 *       200:
 *         description: List of network devices
 */
router.get('/network/devices', asyncHandler(MonitoringController.getNetworkDevices));

/**
 * @swagger
 * /api/monitoring/network/stats:
 *   get:
 *     tags: [Monitoring]
 *     summary: Get network statistics
 *     responses:
 *       200:
 *         description: Network statistics
 */
router.get('/network/stats', asyncHandler(MonitoringController.getNetworkStats));

/**
 * @swagger
 * /api/monitoring/network/traffic:
 *   get:
 *     tags: [Monitoring]
 *     summary: Get network traffic data
 *     responses:
 *       200:
 *         description: Network traffic data
 */
router.get('/network/traffic', asyncHandler(MonitoringController.getNetworkTraffic));

/**
 * @swagger
 * /api/monitoring/network/devices/block:
 *   post:
 *     tags: [Monitoring]
 *     summary: Block a network device
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               ip:
 *                 type: string
 *     responses:
 *       200:
 *         description: Device blocked
 */
router.post('/network/devices/block', asyncHandler(MonitoringController.blockDevice));


/**
 * @swagger
 * /api/monitoring/ai/query:
 *   post:
 *     tags: [Monitoring]
 *     summary: Query SentryTemp AI
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               prompt:
 *                 type: string
 *     responses:
 *       200:
 *         description: AI Response
 */
router.post('/ai/query', asyncHandler(MonitoringController.queryAI));

/**
 * @swagger
 * /api/monitoring/security-posture:
 *   get:
 *     tags: [Monitoring]
 *     summary: Get security posture assessment
 *     responses:
 *       200:
 *         description: Security posture metrics
 */
router.get('/security-posture', asyncHandler(MonitoringController.getSecurityPosture));

router.get('/data-flow', asyncHandler(MonitoringController.getDataFlowMetrics));
router.get('/ai-summary', asyncHandler(MonitoringController.getAISummary));
router.get('/environments-summary', asyncHandler(MonitoringController.getEnvironmentsSummary));

/**
 * @swagger
 * /api/monitoring/breaches/stats:
 *   get:
 *     tags: [Monitoring]
 *     summary: Get breach statistics summary
 *     responses:
 *       200:
 *         description: Breach statistics
 */
router.get('/breaches/stats', asyncHandler(async (req, res) => {
  const { query } = await import('../config/database');
  try {
    const total = await query('SELECT COUNT(*) as c FROM data_breaches');
    const active = await query("SELECT COUNT(*) as c FROM data_breaches WHERE status = 'Active'");
    const critical = await query("SELECT COUNT(*) as c FROM data_breaches WHERE severity = 'Critical'");
    const resolved = await query("SELECT COUNT(*) as c FROM data_breaches WHERE status = 'Resolved'");

    res.json({
      success: true,
      data: {
        total: parseInt(total.rows[0]?.c || '0'),
        active: parseInt(active.rows[0]?.c || '0'),
        critical: parseInt(critical.rows[0]?.c || '0'),
        resolved: parseInt(resolved.rows[0]?.c || '0'),
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch breach stats' });
  }
}));

/**
 * @swagger
 * /api/monitoring/breaches/trends:
 *   get:
 *     tags: [Monitoring]
 *     summary: Get breach trend data over last 7 days
 *     responses:
 *       200:
 *         description: Breach trend data
 */
router.get('/breaches/trends', asyncHandler(async (req, res) => {
  const { query } = await import('../config/database');
  try {
    const result = await query(`
      SELECT date(detected_at) as day, COUNT(*) as count
      FROM data_breaches
      WHERE detected_at >= datetime('now', '-7 days')
      GROUP BY date(detected_at)
      ORDER BY day ASC
    `);

    res.json({
      success: true,
      data: result.rows.map((row: any) => ({
        day: row.day,
        count: parseInt(row.count)
      }))
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch breach trends' });
  }
}));

export default router;


