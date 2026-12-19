import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authLimiter } from '../middleware/rateLimiter.middleware';
import { validate, loginSchema, registerSchema } from '../middleware/validation.middleware';
import { asyncHandler } from '../middleware/error.middleware';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

/**
 * @swagger
 * /api/auth/first-run:
 *   get:
 *     tags: [Authentication]
 *     summary: Check if the application requires initial setup (0 users)
 *     responses:
 *       200:
 *         description: First run status
 */
router.get('/status', asyncHandler(AuthController.status));

router.get('/first-run', asyncHandler(AuthController.checkFirstRun));

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     tags: [Authentication]
 *     summary: Register a new user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, email, password]
 *             properties:
 *               username: { type: string, example: john_doe }
 *               email: { type: string, format: email, example: john@example.com }
 *               password: { type: string, format: password, example: SecurePass123! }
 *               fullName: { type: string, example: John Doe }
 *               role: { type: string, enum: [admin, user, analyst, auditor], example: user }
 *               department: { type: string, example: Engineering }
 *     responses:
 *       201:
 *         description: User registered successfully
 *       409:
 *         description: Email or username already exists
 */
router.post(
  '/register',
  authLimiter,
  validate(registerSchema),
  asyncHandler(AuthController.register)
);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags: [Authentication]
 *     summary: Authenticate user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email, example: admin@SentryTemp.studio }
 *               password: { type: string, format: password, example: admin123 }
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials
 */
router.post(
  '/login',
  authLimiter,
  validate(loginSchema),
  asyncHandler(AuthController.login)
);

/**
 * @swagger
 * /api/auth/refresh:
 *   post:
 *     tags: [Authentication]
 *     summary: Refresh access token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken: { type: string }
 *     responses:
 *       200:
 *         description: Token refreshed successfully
 *       400:
 *         description: Refresh token required
 */
router.post(
  '/refresh',
  asyncHandler(AuthController.refresh)
);

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     tags: [Authentication]
 *     summary: Logout user
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refreshToken: { type: string }
 *     responses:
 *       200:
 *         description: Logged out successfully
 */
router.post(
  '/logout',
  asyncHandler(AuthController.logout)
);

/**
 * @swagger
 * /api/auth/profile:
 *   patch:
 *     tags: [Authentication]
 *     summary: Update current user profile
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName: { type: string }
 *               lastName: { type: string }
 *               email: { type: string, format: email }
 *               phone: { type: string }
 *               department: { type: string }
 *               location: { type: string }
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 */
router.patch(
  '/profile',
  authenticate,
  asyncHandler(AuthController.updateProfile)
);

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     tags: [Authentication]
 *     summary: Get current user
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current user info
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get(
  '/me',
  authenticate,
  asyncHandler(AuthController.me)
);

/**
 * @swagger
 * /api/auth/link/generate:
 *   post:
 *     tags: [Authentication]
 *     summary: Generate a one-time link code for devices
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Code generated
 */
router.post('/link/generate', authenticate, asyncHandler(AuthController.generateLinkCode));

/**
 * @swagger
 * /api/auth/link/exchange:
 *   post:
 *     tags: [Authentication]
 *     summary: Exchange link code for auth token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [code]
 *             properties:
 *               code: { type: string }
 *     responses:
 *       200:
 *         description: Login successful
 */
router.post('/link/exchange', asyncHandler(AuthController.exchangeLinkCode));

export default router;


