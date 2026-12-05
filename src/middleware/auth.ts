import { Request, Response, NextFunction } from 'express';
import { DecodedIdToken } from 'firebase-admin/auth';
import { count, eq } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';

const OWNER_ADMIN_EMAIL = 'shivamsharma87516@gmail.com';

export interface DbUserRecord {
  id: number;
  uid: string;
  email: string;
  displayName: string | null;
  role: string;
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUser?: DbUserRecord;
}

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName?: string
): Promise<DbUserRecord> {
  try {
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    if (existing.length > 0) {
      const current = existing[0];
      const shouldPromote =
        email.toLowerCase() === OWNER_ADMIN_EMAIL && current.role !== 'admin';
      const updated = await db
        .update(users)
        .set({
          email,
          displayName: displayName || current.displayName || '',
          ...(shouldPromote ? { role: 'admin' } : {}),
        })
        .where(eq(users.uid, uid))
        .returning();
      return updated[0];
    }

    const totalUsers = await db.select({ value: count() }).from(users);
    const isFirstUser = Number(totalUsers[0]?.value ?? 0) === 0;
    const initialRole =
      email.toLowerCase() === OWNER_ADMIN_EMAIL || isFirstUser
        ? 'admin'
        : 'viewer';

    const inserted = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName: displayName || '',
        role: initialRole,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          displayName: displayName || '',
        },
      })
      .returning();

    return inserted[0];
  } catch (error) {
    console.error('Failed to synchronize authenticated user:', error);
    throw new Error('Authentication synchronization failed.', { cause: error });
  }
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing token' });
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    req.user = decodedToken;
    const dbUser = await getOrCreateUser(
      decodedToken.uid,
      decodedToken.email || '',
      decodedToken.name || ''
    );
    req.dbUser = dbUser;
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    return res.status(401).json({ error: 'Unauthorized: Invalid or expired token' });
  }
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.dbUser || (req.dbUser.role !== 'admin' && req.dbUser.role !== 'manager')) {
    return res.status(403).json({
      error: 'Forbidden: Administrator or Manager privileges are required.',
    });
  }
  next();
};
