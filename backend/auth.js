// ============================================================================
// ARUNODAYA LUXURY REAL ESTATE | Authentication & Cryptography Service
// Built using Node.js node:crypto (PBKDF2 + SHA-512 + Salt)
// ============================================================================

import crypto from 'node:crypto';
import { db } from './db.js';

const ITERATIONS = 10000;
const KEY_LEN = 64;
const DIGEST = 'sha512';
const TOKEN_TTL_DAYS = 7;

/**
 * Hash a plain text password using PBKDF2
 */
export function hashPassword(password, salt = null) {
  const userSalt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, userSalt, ITERATIONS, KEY_LEN, DIGEST).toString('hex');
  return { hash, salt: userSalt };
}

/**
 * Verify a plain text password against a stored hash and salt
 */
export function verifyPassword(password, storedHash, salt) {
  try {
    const { hash } = hashPassword(password, salt);
    const bufA = Buffer.from(hash, 'hex');
    const bufB = Buffer.from(storedHash, 'hex');
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch (e) {
    return false;
  }
}

/**
 * Check if a user role grants admin privileges
 */
export function isAdminRole(role) {
  if (!role) return false;
  const r = role.toLowerCase();
  return r === 'super admin' || r === 'admin';
}

/**
 * Create a persistent session in SQLite
 */
export function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString();

  const stmt = db.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)');
  stmt.run(token, userId, expiresAt);

  return { token, expiresAt };
}

/**
 * Invalidate a session (logout)
 */
export function deleteSession(token) {
  if (!token) return;
  const stmt = db.prepare('DELETE FROM sessions WHERE token = ?');
  stmt.run(token);
}

/**
 * Authenticate an incoming request by Bearer token
 * Returns user record if valid & active, or null if unauthenticated
 */
export function authenticateRequest(req) {
  const authHeader = req.headers['authorization'] || '';
  if (!authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.substring(7).trim();
  if (!token) return null;

  const stmt = db.prepare(`
    SELECT u.id, u.name, u.email, u.role, u.status, u.phone, u.must_change_password, s.expires_at
    FROM sessions s
    JOIN users u ON s.user_id = u.id
    WHERE s.token = ?
  `);

  const row = stmt.get(token);
  if (!row) return null;

  if (row.expires_at && new Date(row.expires_at) < new Date()) {
    deleteSession(token);
    return null;
  }

  if (row.status && row.status.toLowerCase() === 'suspended') {
    return null;
  }

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    status: row.status || 'Active',
    phone: row.phone,
    mustChangePassword: Boolean(row.must_change_password)
  };
}

/**
 * Enforce Admin authorization on protected endpoints
 */
export function requireAdmin(req, res) {
  const user = authenticateRequest(req);
  if (!user) {
    res.writeHead(401);
    res.end(JSON.stringify({ error: 'Authentication required. Please sign in.' }));
    return null;
  }
  if (!isAdminRole(user.role)) {
    res.writeHead(403);
    res.end(JSON.stringify({ error: 'Forbidden. Super Admin authorization required.' }));
    return null;
  }
  return user;
}
