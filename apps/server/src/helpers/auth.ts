import type { Request } from 'express';

export function getUserFromReq(req: Request): string {
  const userId = (req as any).userId as string | undefined;
  if (!userId) {
    const err: any = new Error('Unauthorized');
    err.status = 401;
    throw err;
  }
  return userId;
}

