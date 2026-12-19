import { Request, Response } from 'express';
import { AuthService } from '../services/AuthService';
import { UserService } from '../services/UserService';
import { AuditLogService } from '../services/AuditLogService';
import { AuthRequest } from '../middleware/auth.middleware';
import { AccessService } from '../services/AccessService';
import crypto from 'crypto';
/**
 * AuthController - Handles user authentication, registration, and first-run setup
 */
export class AuthController {
    /**
     * Access status for the UI: is the app open (no login yet) or locked?
     * `open` is only true for requests from this machine.
     */
    static async status(req: Request, res: Response) {
        try {
            const locked = await AccessService.isLocked();
            res.json({
                success: true,
                locked,
                open: !locked && AccessService.isLoopback(req)
            });
        } catch (error) {
            console.error('Error checking access status:', error);
            res.status(500).json({ success: false, error: 'Database error' });
        }
    }

    /** Kept for older clients: a fresh install is an app with no admin login yet. */
    static async checkFirstRun(req: Request, res: Response) {
        try {
            const locked = await AccessService.isLocked();
            res.json({ success: true, isFirstRun: !locked });
        } catch (error) {
            console.error('Error checking first run state:', error);
            res.status(500).json({ success: false, error: 'Database error' });
        }
    }

    static async register(req: Request, res: Response) {
        const { username, email, password, fullName, firstName, lastName, department } = req.body;

        // Registration policy:
        //  - While the app is open (no admin login yet) the first account becomes the admin,
        //    and only from this machine. That is what locks the app.
        //  - Afterwards self-registration is off unless ENABLE_USER_REGISTRATION=true,
        //    and self-registered accounts are always plain users.
        //  - The role is never taken from the request.
        const locked = await AccessService.isLocked();
        if (!locked && !AccessService.isLoopback(req)) {
            return res.status(403).json({
                success: false,
                error: 'The first account can only be created from the machine SentryTemp runs on.'
            });
        }
        if (locked && process.env['ENABLE_USER_REGISTRATION'] !== 'true') {
            return res.status(403).json({
                success: false,
                error: 'Registration is disabled. Ask an administrator to create your account.'
            });
        }
        const role = locked ? 'user' : 'admin';
        const resolvedFullName = fullName || [firstName, lastName].filter(Boolean).join(' ') || username;

        // Check if user already exists
        const existingUser = await UserService.findByEmail(email);
        if (existingUser) {
            return res.status(409).json({
                success: false,
                error: 'Email already registered'
            });
        }

        const existingUsername = await UserService.findByUsername(username);
        if (existingUsername) {
            return res.status(409).json({
                success: false,
                error: 'Username already taken'
            });
        }

        // Register user
        const { user, tokens } = await AuthService.registerUser({
            username,
            email,
            password,
            fullName: resolvedFullName,
            role,
            department
        });

        AccessService.invalidate();

        // Log registration
        await AuditLogService.createLog({
            user_id: user.id,
            action: 'user_register',
            resource_type: 'user',
            resource_id: user.id.toString(),
            result: 'success',
            ip_address: req.ip || '',
            user_agent: req.get('user-agent'),
            metadata: { email }
        });

        // Set HttpOnly cookie
        res.cookie('SentryTemp_token', tokens.token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        res.status(201).json({
            success: true,
            data: {
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    full_name: user.full_name,
                    role: user.role,
                    department: user.department
                },
                tokens
            },
            message: 'User registered successfully'
        });
    }

    static async login(req: Request, res: Response) {
        const { email, password } = req.body;

        // Authenticate
        const result = await AuthService.authenticateUser(email, password);

        if (!result) {
            // Log failed login
            await AuditLogService.createLog({
                user_id: null,
                user_email: email,
                action: 'user_login_failed',
                resource_type: 'auth',
                resource_id: null,
                result: 'failure',
                ip_address: req.ip || '',
                user_agent: req.get('user-agent')
            });

            return res.status(401).json({
                success: false,
                error: 'Invalid credentials'
            });
        }

        const { user, tokens } = result;

        // Create session
        await UserService.createSession(
            user.id,
            tokens.refreshToken,
            tokens.expiresAt,
            req.ip || '',
            req.get('user-agent') || ''
        );

        // Prune expired sessions on each login (best-effort, never blocks login)
        try {
            const { query } = await import('../config/database');
            await query(`DELETE FROM sessions WHERE expires_at < datetime('now')`);
        } catch { /* best-effort */ }

        // Update last login
        await UserService.updateLastLogin(user.id);

        // Log successful login
        await AuditLogService.createLog({
            user_id: user.id,
            user_email: email,
            action: 'user_login',
            resource_type: 'auth',
            resource_id: user.id.toString(),
            result: 'success',
            ip_address: req.ip || '',
            user_agent: req.get('user-agent')
        });

        // Set HttpOnly cookie
        res.cookie('SentryTemp_token', tokens.token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        res.json({
            success: true,
            data: {
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    full_name: user.full_name,
                    role: user.role,
                    department: user.department
                },
                tokens
            },
            message: 'Login successful'
        });
    }

    static async refresh(req: Request, res: Response) {
        const refreshToken = req.body.refreshToken || req.cookies?.SentryTemp_refresh_token;

        if (!refreshToken) {
            return res.status(400).json({
                success: false,
                error: 'Refresh token is required'
            });
        }

        try {
            // refreshAccessToken now handles blacklist check + rotation internally
            const tokens = await AuthService.refreshAccessToken(refreshToken);

            // Update HttpOnly cookie with new access token
            res.cookie('SentryTemp_token', tokens.token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 24 * 60 * 60 * 1000 // 24 hours
            });

            res.json({
                success: true,
                data: { tokens },
                message: 'Token refreshed successfully'
            });
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Token refresh failed';

            // Reused/blacklisted token → 401 so client knows to redirect to login
            const isAuthError = message.includes('already been used') || message.includes('expired') || message.includes('Invalid token');
            res.status(isAuthError ? 401 : 500).json({
                success: false,
                error: message
            });
        }
    }

    static async logout(req: Request, res: Response) {
        const refreshToken = req.body.refreshToken || req.cookies?.SentryTemp_refresh_token;

        if (refreshToken) {
            // Invalidate the DB session record
            await UserService.invalidateSession(refreshToken).catch(() => { /* best-effort */ });

            // Also blacklist the token so it cannot be replayed
            try {
                await AuthService.blacklistToken(refreshToken, new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));
            } catch { /* best-effort */ }
        }

        // Clear HttpOnly cookies
        res.clearCookie('SentryTemp_token');
        res.clearCookie('SentryTemp_refresh_token');

        res.json({
            success: true,
            message: 'Logged out successfully'
        });
    }

    static async updateProfile(req: AuthRequest, res: Response) {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: 'Not authenticated'
            });
        }

        const { firstName, lastName, email, phone, department, location, twoFactorEnabled, emailNotifications, pushNotifications, securityAlerts } = req.body;

        // Validate required fields if necessary or leave validation to middleware
        // For now, assuming direct update

        const updatedUser = await UserService.updateUserProfile(req.user.userId, {
            firstName, lastName, email, phone, department, location,
            twoFactorEnabled, emailNotifications, pushNotifications, securityAlerts
        });

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                error: 'User not found'
            });
        }

        // Log profile update
        await AuditLogService.createLog({
            user_id: req.user.userId,
            user_email: updatedUser.email,
            action: 'user_update_profile',
            resource_type: 'user',
            resource_id: req.user.userId.toString(),
            result: 'success',
            ip_address: req.ip || '',
            user_agent: req.get('user-agent'),
            metadata: {
                fields_updated: Object.keys(req.body).join(',')
            }
        });

        res.json({
            success: true,
            data: {
                id: updatedUser.id,
                username: updatedUser.username,
                email: updatedUser.email,
                full_name: updatedUser.full_name,
                role: updatedUser.role,
                department: updatedUser.department,
                status: updatedUser.status,
                last_login: updatedUser.last_login
            },
            message: 'Profile updated successfully'
        });
    }

    static async me(req: AuthRequest, res: Response) {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: 'Not authenticated'
            });
        }

        const user = await UserService.findById(req.user.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found'
            });
        }

        res.json({
            success: true,
            data: {
                id: user.id,
                username: user.username,
                email: user.email,
                full_name: user.full_name,
                role: user.role,
                department: user.department,
                status: user.status,
                last_login: user.last_login
            }
        });
    }

    // --- Device Linking (In-Memory for MVP) ---
    private static linkCodeCache = new Map<string, { userId: number, expires: number }>();

    static async generateLinkCode(req: AuthRequest, res: Response) {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

        // Generate 6 digit code securely
        const code = crypto.randomInt(100000, 1000000).toString();

        // Store with 5 min expiration
        AuthController.linkCodeCache.set(code, {
            userId: req.user.userId,
            expires: Date.now() + 5 * 60 * 1000
        });

        // Cleanup old codes
        AuthController.linkCodeCache.forEach((val, key) => {
            if (Date.now() > val.expires) AuthController.linkCodeCache.delete(key);
        });

        res.json({ success: true, code, expiresIn: 300 });
    }

    static async exchangeLinkCode(req: Request, res: Response) {
        const { code } = req.body;
        const data = AuthController.linkCodeCache.get(code);

        if (!data || Date.now() > data.expires) {
            return res.status(400).json({ success: false, error: 'Invalid or expired code' });
        }

        const user = await UserService.findById(data.userId);
        if (!user) return res.status(404).json({ error: 'User not found' });

        // Generate tokens
        const tokens = await AuthService.generateTokenPair(user);

        // Invalidate code
        AuthController.linkCodeCache.delete(code);

        // Set HttpOnly cookie
        res.cookie('SentryTemp_token', tokens.token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        res.json({
            success: true,
            data: { tokens, user: { id: user.id, username: user.username, role: user.role } }
        });
    }
}

