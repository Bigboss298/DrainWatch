import type { NextFunction, Request, Response } from 'express';
import { fromNodeHeaders } from 'better-auth/node';
import { auth } from '../lib/auth.js';

export type AppUser = { id: string; role: string; name: string; email: string };
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  if (!session) return res.status(401).json({ error: 'Authentication required' });
  res.locals.user = session.user as AppUser;
  return next();
}
export function requireRoles(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!roles.includes(res.locals.user?.role)) return res.status(403).json({ error: 'Insufficient permissions' });
    return next();
  };
}
