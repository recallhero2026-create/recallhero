import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

declare global {
  namespace Express {
    interface Request {
      userId?: string;
      householdId?: string;
    }
  }
}

export function auth(req: Request, res: Response, next: NextFunction) {
  const header = (req.headers['authorization'] || '').toString();
  const token = header.startsWith('Bearer ') ? header.slice(7) : undefined;

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const secret = process.env.JWT_SECRET || 'localdevsecret123';
    const payload = jwt.verify(token, secret) as { userId: string; householdId?: string };
    req.userId = payload.userId;
    if (payload.householdId) req.householdId = payload.householdId;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}
