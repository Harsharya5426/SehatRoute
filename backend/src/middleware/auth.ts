import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';

export interface AuthUser {
  sub: string;
  username: string;
  roles: string[];
  assignedFacilityId?: string | null;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

const DEMO_USERS: Record<string, AuthUser> = {
  'patient-001': {
    sub: 'sub-patient-001',
    username: 'demo_patient',
    roles: ['patient'],
  },
  'provider-001': {
    sub: 'sub-provider-001',
    username: 'demo_provider_lucknow',
    roles: ['provider'],
    assignedFacilityId: 'FAC-001',
  },
  'provider-002': {
    sub: 'sub-provider-002',
    username: 'demo_provider_delhi',
    roles: ['provider'],
    assignedFacilityId: 'FAC-004',
  },
  'admin-001': {
    sub: 'sub-admin-001',
    username: 'demo_admin',
    roles: ['admin'],
  },
};

export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  // 1. Bearer Token Check
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded: any = jwt.decode(token);
      if (decoded) {
        req.user = {
          sub: decoded.sub || 'unknown',
          username: decoded['cognito:username'] || decoded.sub || 'user',
          roles: decoded['cognito:groups'] || ['patient'],
          assignedFacilityId: decoded['custom:facility_id'],
        };
        return next();
      }
    } catch {
      // fallback
    }
  }

  // 2. Local Demo Headers Check
  if (config.allowDemoAuth) {
    const demoUser = req.headers['x-demo-user'] as string;
    const demoRole = req.headers['x-demo-role'] as string;
    const demoFacility = req.headers['x-demo-facility'] as string;

    if (demoUser && DEMO_USERS[demoUser]) {
      req.user = DEMO_USERS[demoUser];
      return next();
    }

    if (demoRole) {
      const roleClean = demoRole.toLowerCase();
      if (roleClean === 'admin') {
        req.user = DEMO_USERS['admin-001'];
        return next();
      }
      if (roleClean === 'provider') {
        req.user = {
          ...DEMO_USERS['provider-001'],
          assignedFacilityId: demoFacility || DEMO_USERS['provider-001'].assignedFacilityId,
        };
        return next();
      }
      req.user = DEMO_USERS['patient-001'];
      return next();
    }

    // Default patient for local tests
    req.user = DEMO_USERS['patient-001'];
    return next();
  }

  res.status(401).json({ error: 'Authentication required.' });
}

export function requireProvider(req: Request, res: Response, next: NextFunction): void {
  authenticate(req, res, () => {
    if (!req.user || (!req.user.roles.includes('provider') && !req.user.roles.includes('admin'))) {
      res.status(403).json({ error: 'Access denied. Healthcare provider role required.' });
      return;
    }
    next();
  });
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  authenticate(req, res, () => {
    if (!req.user || !req.user.roles.includes('admin')) {
      res.status(403).json({ error: 'Access denied. Administrator privileges required.' });
      return;
    }
    next();
  });
}
