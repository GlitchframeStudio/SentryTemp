/**
 * Extended Express types for SentryTemp Enterprise
 */
declare global {
  namespace Express {
    /**
     * User information attached to request after authentication
     */
    interface User {
      userId: number;
      email: string;
      role: string;
    }

    interface Request {
      user?: User;
    }
  }
}

export {};


