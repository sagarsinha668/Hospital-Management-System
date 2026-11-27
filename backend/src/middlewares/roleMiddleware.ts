import { Response, NextFunction } from 'express';
import { UserRole, CLINICAL_ROLES } from '../types';
import { AuthRequest } from './authMiddleware';

/**
 * Authorization middleware to check if user has one of the required roles
 * This middleware should be used AFTER authMiddleware
 *
 * Manager rule:
 * Users with the 'manager' role can fully use doctor, receptionist and pharmacist endpoints.
 * On admin-only endpoints they get read access only; writes are rejected with 403.
 *
 * @param allowedRoles - Array of UserRole enums that can access the route
 * @returns Middleware function
 */
export const requireRole = (allowedRoles: UserRole[]) => {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Unauthorized: No user found' });
        return;
      }

      // Manager: full access to doctor, reception and pharmacy endpoints;
      // admin-only endpoints are view-only (GET/HEAD/OPTIONS)
      if (req.user.roles.includes('manager') && !req.user.roles.includes('admin')) {
        const isClinical = allowedRoles.some((r) => CLINICAL_ROLES.includes(r));
        const isRead = req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS';
        if (isClinical || isRead) return next();
        res.status(403).json({
          success: false,
          message: 'Forbidden: Managers have view-only access to the admin dashboard.',
        });
        return;
      }

      // Super Admin has universal access (read & write) to all dashboards and endpoints
      if (req.user.roles.includes('admin')) {
        return next();
      }

      // Check if user has at least one of the required roles
      const hasRequiredRole = req.user.roles.some((role: UserRole) =>
        allowedRoles.includes(role)
      );

      if (!hasRequiredRole) {
        res.status(403).json({
          success: false,
          message: `Forbidden: Access requires one of these roles: ${allowedRoles.join(', ')}`,
        });
        return;
      }

      next();
    } catch (error) {
      res.status(500).json({ success: false, message: 'Internal server error', error });
    }
  };
};
