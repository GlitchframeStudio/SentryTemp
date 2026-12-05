import { Request, Response, NextFunction } from 'express';
import { z, ZodSchema } from 'zod';

/**
 * Validation Middleware Factory
 * Validates request body, query, or params against a Zod schema
 */
export const validate = (schema: ZodSchema, property: 'body' | 'query' | 'params' = 'body') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      console.log('[DEBUG VALIDATE]', property, req[property]);
      schema.parse(req[property]);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message
        }));

        res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: errors
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: 'Validation error'
      });
    }
  };
};

/**
 * Common validation schemas
 */

// User registration schema
export const registerSchema = z.object({
  username: z.string()
    .min(3, 'Username must be at least 3 characters')
    .max(50, 'Username must be at most 50 characters')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, underscores, and hyphens'),

  email: z.string()
    .email('Invalid email address')
    .max(255, 'Email must be at most 255 characters'),

  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be at most 128 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),

  full_name: z.string().max(255).optional(),
  role: z.enum(['admin', 'user', 'analyst', 'auditor']).optional(),
  department: z.string().max(100).optional()
});

// User login schema
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
});

// User update schema
export const updateUserSchema = z.object({
  username: z.string().min(3).max(50).optional(),
  email: z.string().email().max(255).optional(),
  full_name: z.string().max(255).optional(),
  role: z.enum(['admin', 'user', 'analyst', 'auditor']).optional(),
  department: z.string().max(100).optional(),
  status: z.enum(['active', 'inactive', 'locked']).optional()
});

// Password change schema
export const changePasswordSchema = z.object({
  newPassword: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be at most 128 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character')
});

// ID parameter schema
export const idParamSchema = z.object({
  id: z.string().regex(/^\d+$/, 'ID must be a number')
});

// Pagination schema
export const paginationSchema = z.object({
  limit: z.string()
    .regex(/^\d+$/, 'Limit must be a number')
    .optional()
    .refine((val) => {
      if (!val) return true; // Optional field
      const num = parseInt(val, 10);
      return num > 0 && num <= 100;
    }, 'Limit must be between 1 and 100'),
  offset: z.string()
    .regex(/^\d+$/, 'Offset must be a number')
    .optional()
    .refine((val) => {
      if (!val) return true; // Optional field
      const num = parseInt(val, 10);
      return num >= 0;
    }, 'Offset must be 0 or greater'),
  page: z.string()
    .regex(/^\d+$/, 'Page must be a number')
    .optional()
    .refine((val) => {
      if (!val) return true; // Optional field
      const num = parseInt(val, 10);
      return num >= 1;
    }, 'Page must be 1 or greater')
});

/**
 * Pre-configured validation middleware
 */
export const validateRegistration = validate(registerSchema);
export const validateLogin = validate(loginSchema);
export const validateUserUpdate = validate(updateUserSchema);
export const validatePasswordChange = validate(changePasswordSchema);
export const validateIdParam = validate(idParamSchema, 'params');
export const validatePagination = validate(paginationSchema, 'query');

