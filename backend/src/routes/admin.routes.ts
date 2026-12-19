import { Router, Request, Response } from 'express';
import { AdminService } from '../services/AdminService';
import { authenticate, adminOnly } from '../middleware/auth.middleware';
import { AccessService } from '../services/AccessService';
import { asyncHandler } from '../middleware/error.middleware';

const router = Router();

// Apply authentication and admin authorization to all routes
router.use(authenticate);
router.use(adminOnly);
// Account changes can lock or unlock the app: refresh the cached state afterwards.
router.use((req, res, next) => {
  if (req.method !== 'GET') res.on('finish', () => AccessService.invalidate());
  next();
});

/**
 * @swagger
 * /api/admin/users:
 *   get:
 *     tags: [Admin]
 *     summary: Get all users
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: role
 *         schema: { type: string }
 *       - in: query
 *         name: status
 *         schema: { type: string }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 50 }
 *       - in: query
 *         name: offset
 *         schema: { type: integer, default: 0 }
 *     responses:
 *       200:
 *         description: List of users
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/users', async (req: Request, res: Response) => {
  try {
    const filters = {
      role: req.query.role as string | undefined,
      status: req.query.status as string | undefined,
      department: req.query.department as string | undefined,
      search: req.query.search as string | undefined,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 50,
      offset: req.query.offset ? parseInt(req.query.offset as string) : 0
    };

    const result = await AdminService.getAllUsers(filters);
    
    res.json({
      success: true,
      data: result.users,
      total: result.total,
      pagination: {
        limit: filters.limit,
        offset: filters.offset,
        hasMore: result.total > (filters.offset || 0) + result.users.length
      }
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch users'
    });
  }
});

/**
 * @swagger
 * /api/admin/users/{id}:
 *   get:
 *     tags: [Admin]
 *     summary: Get user by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: User details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.get('/users/:id', async (req: Request, res: Response) => {
  try {
    const userId = parseInt(req.params.id);
    const user = await AdminService.getUserById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch user'
    });
  }
});

/**
 * @swagger
 * /api/admin/users:
 *   post:
 *     tags: [Admin]
 *     summary: Create new user
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, email, password]
 *             properties:
 *               username: { type: string }
 *               email: { type: string, format: email }
 *               password: { type: string, format: password }
 *               full_name: { type: string }
 *               role: { type: string }
 *               department: { type: string }
 *     responses:
 *       201:
 *         description: User created
 *       409:
 *         description: User already exists
 */
router.post('/users', async (req: Request, res: Response) => {
  try {
    const { username, email, password, full_name, role, department } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Username, email, and password are required'
      });
    }

    const user = await AdminService.createUser({
      username,
      email,
      password,
      full_name,
      role,
      department
    });

    res.status(201).json({
      success: true,
      data: user,
      message: 'User created successfully'
    });
  } catch (error) {
    console.error('Error creating user:', error);
    
    const message = error instanceof Error ? error.message : 'Failed to create user';
    const statusCode = message.includes('already exists') || message.includes('already taken') ? 409 : 500;
    
    res.status(statusCode).json({
      success: false,
      error: message
    });
  }
});

/**
 * @swagger
 * /api/admin/users/{id}:
 *   put:
 *     tags: [Admin]
 *     summary: Update user
 *     security:
 *       - bearerAuth: []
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
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       200:
 *         description: User updated
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.put('/users/:id', async (req: Request, res: Response) => {
  try {
    const userId = parseInt(req.params.id);
    const updates = req.body;

    const user = await AdminService.updateUser(userId, updates);

    res.json({
      success: true,
      data: user,
      message: 'User updated successfully'
    });
  } catch (error) {
    console.error('Error updating user:', error);
    
    const message = error instanceof Error ? error.message : 'Failed to update user';
    const statusCode = message === 'User not found' ? 404 : 500;
    
    res.status(statusCode).json({
      success: false,
      error: message
    });
  }
});

/**
 * @swagger
 * /api/admin/users/{id}:
 *   delete:
 *     tags: [Admin]
 *     summary: Delete user
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: User deleted
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.delete('/users/:id', async (req: Request, res: Response) => {
  try {
    const userId = parseInt(req.params.id);
    await AdminService.deleteUser(userId);

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    
    const message = error instanceof Error ? error.message : 'Failed to delete user';
    const statusCode = message === 'User not found' ? 404 : 500;
    
    res.status(statusCode).json({
      success: false,
      error: message
    });
  }
});

/**
 * @swagger
 * /api/admin/users/{id}/password:
 *   post:
 *     tags: [Admin]
 *     summary: Change user password
 *     security:
 *       - bearerAuth: []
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
 *             required: [newPassword]
 *             properties:
 *               newPassword: { type: string, format: password }
 *     responses:
 *       200:
 *         description: Password changed
 */
router.post('/users/:id/password', async (req: Request, res: Response) => {
  try {
    const userId = parseInt(req.params.id);
    const { newPassword } = req.body;

    if (!newPassword) {
      return res.status(400).json({
        success: false,
        error: 'New password is required'
      });
    }

    await AdminService.changePassword(userId, newPassword);

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Error changing password:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to change password'
    });
  }
});

/**
 * @swagger
 * /api/admin/users/{id}/role:
 *   patch:
 *     tags: [Admin]
 *     summary: Change user role
 *     security:
 *       - bearerAuth: []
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
 *             required: [role]
 *             properties:
 *               role: { type: string, enum: [admin, user, analyst, auditor] }
 *     responses:
 *       200:
 *         description: Role changed
 */
router.patch('/users/:id/role', async (req: Request, res: Response) => {
  try {
    const userId = parseInt(req.params.id);
    const { role } = req.body;

    if (!role) {
      return res.status(400).json({
        success: false,
        error: 'Role is required'
      });
    }

    await AdminService.updateUser(userId, { role });

    res.json({
      success: true,
      message: 'Role changed successfully'
    });
  } catch (error) {
    console.error('Error changing role:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to change role'
    });
  }
});

/**
 * @swagger
 * /api/admin/users/stats/summary:
 *   get:
 *     tags: [Admin]
 *     summary: Get user statistics
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User statistics
 */
router.get('/users/stats/summary', async (_req: Request, res: Response) => {
  try {
    const stats = await AdminService.getSystemStats();
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user statistics'
    });
  }
});

/**
 * @swagger
 * /api/admin/settings:
 *   get:
 *     tags: [Admin]
 *     summary: Get system settings
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: System settings
 */
router.get('/settings', async (_req: Request, res: Response) => {
  try {
    const settings = await AdminService.getSystemStats();
    
    res.json({
      success: true,
      data: settings
    });
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch system settings'
    });
  }
});

/**
 * @swagger
 * /api/admin/settings/{key}:
 *   patch:
 *     tags: [Admin]
 *     summary: Update system setting
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: key
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [value]
 *             properties:
 *               value: { type: string }
 *     responses:
 *       200:
 *         description: Setting updated
 */
router.patch('/settings/:key', async (req: Request, res: Response) => {
  try {
    const { key } = req.params;
    const { value } = req.body;

    if (value === undefined || value === null) {
      return res.status(400).json({ success: false, error: 'value is required' });
    }

    // Import query lazily to keep route file clean
    const { query } = await import('../config/database');

    // Upsert into system_settings — insert or update if key already exists
    await query(
      `INSERT INTO system_settings (setting_key, setting_value, setting_type, description, updated_at)
       VALUES ($1, $2, 'string', 'Admin-managed setting', datetime('now'))
       ON CONFLICT(setting_key) DO UPDATE SET
         setting_value = excluded.setting_value,
         updated_at = datetime('now')`,
      [key, String(value)]
    );

    res.json({
      success: true,
      message: 'Setting updated successfully'
    });
  } catch (error) {
    console.error('Error updating setting:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update setting'
    });
  }
});

/**
 * @swagger
 * /api/admin/system/health:
 *   get:
 *     tags: [Admin]
 *     summary: Get system health
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: System health status
 */
router.get('/system/health', async (_req: Request, res: Response) => {
  try {
    const health = await AdminService.getSystemHealth();
    
    res.json({
      success: true,
      data: health
    });
  } catch (error) {
    console.error('Error fetching system health:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch system health'
    });
  }
});

export default router;

