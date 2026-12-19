import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { db, hashPassword, verifyPassword, seedInitialDataForUser } from './db';
import type { UserProfile } from '../src/types';

const TOKEN_SECRET =
  process.env.LUMINA_SECRET || 'lumina-vision-studio-local-secret-key-2027';

export interface AuthTokenPayload {
  userId: string;
  email: string;
  exp: number;
}

export function signToken(payload: Omit<AuthTokenPayload, 'exp'>, ttlDays = 30): string {
  const fullPayload: AuthTokenPayload = {
    ...payload,
    exp: Date.now() + ttlDays * 24 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyToken(token: string): AuthTokenPayload | null {
  try {
    const [encoded, sig] = token.split('.');
    if (!encoded || !sig) return null;
    const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as AuthTokenPayload;
    if (!payload.userId || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export interface AuthedRequest extends Request {
  user?: UserProfile;
}

function rowToUser(row: Record<string, unknown>): UserProfile {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    avatarColor: String(row.avatar_color || '#E38BA2'),
    isGuest: Boolean(row.is_guest),
    createdAt: String(row.created_at),
  };
}

export function extractToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  return null;
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  const row = db
    .prepare('SELECT id, name, email, avatar_color, is_guest, created_at FROM users WHERE id = ?')
    .get(payload.userId) as Record<string, unknown> | undefined;

  if (!row) {
    res.status(401).json({ error: 'Account not found.' });
    return;
  }
  req.user = rowToUser(row);
  next();
}

export function registerUser(name: string, email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase();
  if (!name.trim() || !normalizedEmail.includes('@') || password.length < 6) {
    throw new Error('Please enter a valid name, email, and a password of at least 6 characters.');
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    throw new Error('An account with that email already exists. Please sign in.');
  }

  const colors = ['#E38BA2', '#AA8CE5', '#9C6B53', '#6C8468', '#6789A1'];
  const avatarColor = colors[Math.floor(Math.random() * colors.length)];
  const id = `usr_${crypto.randomUUID().slice(0, 12)}`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO users (id, name, email, password_hash, avatar_color, is_guest, created_at)
    VALUES (?, ?, ?, ?, ?, 0, ?)
  `).run(id, name.trim(), normalizedEmail, hashPassword(password), avatarColor, now);

  seedInitialDataForUser(id);

  const row = db
    .prepare('SELECT id, name, email, avatar_color, is_guest, created_at FROM users WHERE id = ?')
    .get(id) as Record<string, unknown>;

  const user = rowToUser(row);
  const token = signToken({ userId: user.id, email: user.email });
  return { user, token };
}

export function loginUser(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const row = db
    .prepare('SELECT * FROM users WHERE email = ?')
    .get(normalizedEmail) as Record<string, unknown> | undefined;

  if (!row || !verifyPassword(password, String(row.password_hash))) {
    throw new Error('Invalid email or password.');
  }

  const user = rowToUser(row);
  const token = signToken({ userId: user.id, email: user.email });
  return { user, token };
}

export function loginDemoUser() {
  const row = db
    .prepare('SELECT id, name, email, avatar_color, is_guest, created_at FROM users WHERE id = ?')
    .get('usr_demo_lumina') as Record<string, unknown> | undefined;

  if (!row) {
    throw new Error('Demo account unavailable.');
  }
  seedInitialDataForUser('usr_demo_lumina');
  const user = rowToUser(row);
  const token = signToken({ userId: user.id, email: user.email });
  return { user, token };
}
