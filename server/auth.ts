import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || (
  process.env.NODE_ENV === 'production'
    ? (() => { throw new Error('JWT_SECRET doit être défini en production.'); })()
    : 'SILIA_DEV_ONLY_SECRET_CHANGE_ME'
);

export interface AuthUserPayload {
  id: string;
  role: 'USER' | 'EMPLOYEE' | 'ADMIN';
  email: string;
  name: string;
  username?: string;
  matricule?: string;
  can_view_all?: boolean;
  can_edit_status?: boolean;
  can_add_notes?: boolean;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUserPayload;
}

export function generateToken(payload: AuthUserPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Accès non autorisé. Jeton manquant.' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Jeton invalide ou expiré.' });
    }
    req.user = decoded as AuthUserPayload;
    next();
  });
}

export function requireRole(roles: Array<'USER' | 'EMPLOYEE' | 'ADMIN'>) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Accès non autorisé.' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Permissions insuffisantes pour cette action.' });
    }

    next();
  };
}
