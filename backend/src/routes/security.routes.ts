import { Router } from 'express';
import { SecurityController } from '../controllers/security.controller';
import { asyncHandler } from '../middleware/error.middleware';

const router = Router();

/**
 * @swagger
 * /api/security/threats/recent:
 *   get:
 *     summary: Get recent security threats
 *     description: Retrieves the 10 most recent security threats from the database
 *     tags: [Security Threats]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of recent threats
 *       500:
 *         description: Server error
 */
router.get('/threats/recent', asyncHandler(SecurityController.getRecentThreats));

/**
 * @swagger
 * /api/security/threats/active:
 *   get:
 *     summary: Get active critical threat
 *     description: Retrieves the current active critical security threat if one exists
 *     tags: [Security Threats]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Active critical threat or null
 *       500:
 *         description: Server error
 */
router.get('/threats/active', asyncHandler(SecurityController.getActiveCriticalThreat));

/**
 * @swagger
 * /api/security/threats/queue:
 *   get:
 *     summary: Get threat queue
 *     description: Retrieves all threats in the processing queue
 *     tags: [Security Threats]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of queued threats
 *       500:
 *         description: Server error
 */
router.get('/threats/queue', asyncHandler(SecurityController.getThreatQueue));

/**
 * @swagger
 * /api/security/threats:
 *   post:
 *     summary: Create new security event
 *     description: Creates a new security threat/event in the system
 *     tags: [Security Threats]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       201:
 *         description: Security event created
 *       500:
 *         description: Server error
 */
router.post('/threats', asyncHandler(SecurityController.createThreat));

/**
 * @swagger
 * /api/security/threats/{id}/status:
 *   patch:
 *     summary: Update threat status
 *     description: Updates the status of a specific security threat
 *     tags: [Security Threats]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *               resolvedBy:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Threat status updated
 *       500:
 *         description: Server error
 */
router.patch('/threats/:id/status', asyncHandler(SecurityController.updateThreatStatus));

/**
 * @swagger
 * /api/security/breaches:
 *   get:
 *     summary: Get recent data breaches
 *     description: Retrieves all recent data breach incidents
 *     tags: [Data Breaches]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of breaches
 *       500:
 *         description: Server error
 */
router.get('/breaches', asyncHandler(SecurityController.getRecentBreaches));

/**
 * @swagger
 * /api/security/breaches/active:
 *   get:
 *     summary: Get active breaches
 *     description: Retrieves all currently active data breach incidents
 *     tags: [Data Breaches]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of active breaches
 *       500:
 *         description: Server error
 */
router.get('/breaches/active', asyncHandler(SecurityController.getActiveBreaches));

/**
 * @swagger
 * /api/security/breaches:
 *   post:
 *     summary: Create data breach record
 *     description: Creates a new data breach incident record
 *     tags: [Data Breaches]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       201:
 *         description: Breach created
 *       500:
 *         description: Server error
 */
router.post('/breaches', asyncHandler(SecurityController.createBreach));

/**
 * @swagger
 * /api/security/breaches/{id}/status:
 *   patch:
 *     summary: Update breach status
 *     description: Updates the status of a specific data breach
 *     tags: [Data Breaches]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *     responses:
 *       200:
 *         description: Breach status updated
 *       500:
 *         description: Server error
 */
router.patch('/breaches/:id/status', asyncHandler(SecurityController.updateBreachStatus));

/**
 * @swagger
 * /api/security/data/surveillance:
 *   get:
 *     summary: Get data surveillance statistics
 *     description: Retrieves current data surveillance monitoring statistics
 *     tags: [Data Surveillance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Surveillance statistics
 *       500:
 *         description: Server error
 */
router.get('/data/surveillance', asyncHandler(SecurityController.getSurveillanceStats));

/**
 * @swagger
 * /api/security/dlp/stats:
 *   get:
 *     summary: Get DLP statistics
 *     description: Retrieves Data Loss Prevention system statistics
 *     tags: [Data Loss Prevention]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: DLP statistics
 *       500:
 *         description: Server error
 */
router.get('/dlp/stats', asyncHandler(SecurityController.getDLPStats));

/**
 * @swagger
 * /api/security/dlp/violations:
 *   get:
 *     summary: Get DLP violations
 *     description: Retrieves Data Loss Prevention policy violations with optional filtering
 *     tags: [Data Loss Prevention]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: severity
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of DLP violations
 *       500:
 *         description: Server error
 */
router.get('/dlp/violations', asyncHandler(SecurityController.getDLPViolations));

/**
 * @swagger
 * /api/security/dlp/policies:
 *   get:
 *     summary: Get all DLP policies
 *     description: Retrieves all Data Loss Prevention policies with optional filtering
 *     tags: [Data Loss Prevention]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: severity
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of DLP policies
 *       500:
 *         description: Server error
 */
router.get('/dlp/policies', asyncHandler(SecurityController.getDLPPolicies));

/**
 * @swagger
 * /api/security/dlp/policies/{id}:
 *   get:
 *     summary: Get single DLP policy
 *     description: Retrieves a specific DLP policy by ID
 *     tags: [Data Loss Prevention]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: DLP policy details
 *       404:
 *         description: Policy not found
 *       500:
 *         description: Server error
 */
router.get('/dlp/policies/:id', asyncHandler(SecurityController.getDLPPolicy));

/**
 * @swagger
 * /api/security/dlp/categories:
 *   get:
 *     summary: Get data categories
 *     description: Retrieves all data classification categories
 *     tags: [Data Loss Prevention]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of data categories
 */
router.get('/dlp/categories', asyncHandler(SecurityController.getDLPCategories));

/**
 * @swagger
 * /api/security/dlp/policies:
 *   post:
 *     summary: Create DLP policy
 *     description: Creates a new Data Loss Prevention policy
 *     tags: [Data Loss Prevention]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       201:
 *         description: Policy created
 *       500:
 *         description: Server error
 */
router.post('/dlp/policies', asyncHandler(SecurityController.createDLPPolicy));

/**
 * @swagger
 * /api/security/dlp/policies/{id}:
 *   patch:
 *     summary: Update DLP policy
 *     description: Updates an existing Data Loss Prevention policy
 *     tags: [Data Loss Prevention]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Policy updated
 *       404:
 *         description: Policy not found
 *       500:
 *         description: Server error
 */
router.patch('/dlp/policies/:id', asyncHandler(SecurityController.updateDLPPolicy));

/**
 * @swagger
 * /api/security/dlp/policies/{id}:
 *   delete:
 *     summary: Delete DLP policy
 *     description: Deletes a Data Loss Prevention policy
 *     tags: [Data Loss Prevention]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Policy deleted
 *       404:
 *         description: Policy not found
 *       500:
 *         description: Server error
 */
router.delete('/dlp/policies/:id', asyncHandler(SecurityController.deleteDLPPolicy));

/**
 * @swagger
 * /api/security/dlp/violations/{id}/status:
 *   patch:
 *     summary: Update DLP violation status
 *     description: Updates the status of a DLP policy violation
 *     tags: [Data Loss Prevention]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *               notes:
 *                 type: string
 *               investigatedBy:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Violation status updated
 *       404:
 *         description: Violation not found
 *       500:
 *         description: Server error
 */
router.patch('/dlp/violations/:id/status', asyncHandler(SecurityController.updateDLPViolationStatus));

/**
 * @swagger
 * /api/security/surveillance/activities:
 *   get:
 *     summary: Get surveillance activities
 *     description: Retrieves recent file access and data transfer activities
 *     tags: [Data Surveillance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of recent activities
 */
router.get('/surveillance/activities', asyncHandler(SecurityController.getSurveillanceActivities));

/**
 * @swagger
 * /api/security/surveillance/directories:
 *   get:
 *     summary: Get watched directories
 *     description: Retrieves all directories currently under surveillance
 *     tags: [Data Surveillance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of watched directories
 */
router.get('/surveillance/directories', asyncHandler(SecurityController.getSurveillanceDirectories));

/**
 * @swagger
 * /api/security/surveillance/anomalies:
 *   get:
 *     summary: Get surveillance anomalies
 *     description: Retrieves detected anomalies in file access patterns
 *     tags: [Data Surveillance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of anomalies
 */
router.get('/surveillance/anomalies', asyncHandler(SecurityController.getSurveillanceAnomalies));

/**
 * @swagger
 * /api/security/logs:
 *   get:
 *     summary: Get security/audit logs
 *     description: Retrieves recent security and audit log entries
 *     tags: [Security Logs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *     responses:
 *       200:
 *         description: List of audit logs
 *       500:
 *         description: Server error
 */
router.get('/logs', asyncHandler(SecurityController.getLogs));

/**
 * @swagger
 * /api/security/logs/stats:
 *   get:
 *     summary: Get log statistics
 *     description: Retrieves audit log statistics and metrics
 *     tags: [Security Logs]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Log statistics
 *       500:
 *         description: Server error
 */
router.get('/logs/stats', asyncHandler(SecurityController.getLogStats));

/**
 * @swagger
 * /api/security/logs/failed-logins:
 *   get:
 *     summary: Get failed login attempts
 *     description: Retrieves recent failed login attempts
 *     tags: [Security Logs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: List of failed logins
 *       500:
 *         description: Server error
 */
router.get('/logs/failed-logins', asyncHandler(SecurityController.getFailedLogins));

/**
 * @swagger
 * /api/security/logs/user/{userId}:
 *   get:
 *     summary: Get logs by user
 *     description: Retrieves audit logs for a specific user
 *     tags: [Security Logs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *     responses:
 *       200:
 *         description: User's audit logs
 *       500:
 *         description: Server error
 */
router.get('/logs/user/:userId', asyncHandler(SecurityController.getUserLogs));

/**
 * @swagger
 * /api/security/logs/action/{action}:
 *   get:
 *     summary: Get logs by action type
 *     description: Retrieves audit logs filtered by action type
 *     tags: [Security Logs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: action
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *     responses:
 *       200:
 *         description: Filtered audit logs
 *       500:
 *         description: Server error
 */
router.get('/logs/action/:action', asyncHandler(SecurityController.getActionLogs));

/**
 * @swagger
 * /api/security/logs/search:
 *   post:
 *     summary: Search audit logs
 *     description: Search audit logs with custom filters and parameters
 *     tags: [Security Logs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Search results
 *       500:
 *         description: Server error
 */
router.post('/logs/search', asyncHandler(SecurityController.searchLogs));

/**
 * @swagger
 * /api/security/logs:
 *   post:
 *     summary: Create audit log entry
 *     description: Creates a new audit log entry in the system
 *     tags: [Security Logs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       201:
 *         description: Log entry created
 *       500:
 *         description: Server error
 */
router.post('/logs', asyncHandler(SecurityController.createLog));

/**
 * @swagger
 * /api/security/actions/scan:
 *   post:
 *     summary: Trigger vulnerability scan
 *     tags: [Security Actions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Scan initiated
 */
router.post('/actions/scan', asyncHandler(SecurityController.triggerScan));

/**
 * @swagger
 * /api/security/actions/lockdown:
 *   post:
 *     summary: Trigger system lockdown
 *     tags: [Security Actions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lockdown active
 */
router.post('/actions/lockdown', asyncHandler(SecurityController.triggerLockdown));


/**
 * @swagger
 * /api/security/intelligence:
 *   get:
 *     tags: [Security]
 *     summary: Get threat intelligence feed
 *     responses:
 *       200:
 *         description: List of threat indicators
 */
router.get('/intelligence', asyncHandler(SecurityController.getThreatIntelligence));

/**
 * @swagger
 * /api/security/predictions:
 *   get:
 *     tags: [Security]
 *     summary: Get AI threat predictions
 *     responses:
 *       200:
 *         description: List of predictions
 */
router.get('/predictions', asyncHandler(SecurityController.getPredictions));

export default router;

