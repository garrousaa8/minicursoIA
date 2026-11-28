import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { RequestError } from './validation.js';

const derive = promisify(scrypt);
const sessionLifetimeMs = 8 * 60 * 60 * 1000;
const attemptWindowMs = 15 * 60 * 1000;
const maxAttempts = 8;
const dummy = '0'.repeat(32) + ':' + '0'.repeat(128);
const scryptOptions = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const digest = (value) => createHash('sha256').update(value).digest('hex');

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return salt + ':' + (await derive(password, salt, 64, scryptOptions)).toString('hex');
}

async function verify(password, stored) {
  const [salt, hex] = stored.split(':');
  const expected = Buffer.from(hex, 'hex');
  const derived = await derive(password, salt, 64, scryptOptions);
  return expected.length === derived.length && timingSafeEqual(expected, derived);
}

export function authService(db, production) {
  const cookieName = production ? '__Host-vitrine_session' : 'vitrine_session';
  const cookie = { httpOnly: true, secure: production, sameSite: 'strict', path: '/' };
  const findAdmin = db.prepare('SELECT id, password_hash FROM admin_users WHERE email = ?');
  const insert = db.prepare('INSERT INTO sessions (token_hash, admin_id, expires_at) VALUES (?, ?, ?)');
  const active = db.prepare('SELECT admin_id FROM sessions WHERE token_hash = ? AND revoked_at IS NULL AND expires_at > ?');
  const revoke = db.prepare('UPDATE sessions SET revoked_at = ? WHERE token_hash = ? AND revoked_at IS NULL');
  const cleanup = db.prepare('DELETE FROM sessions WHERE expires_at <= ?');
  const attempts = new Map();
  let nextSweep = 0;

  function requireSession(req, res, next) {
    const pair = (req.headers.cookie ?? '').split(';').map(part => part.trim()).find(part => part.startsWith(cookieName + '='));
    const token = pair?.slice(cookieName.length + 1);
    const hash = token && /^[a-f0-9]{64}$/.test(token) ? digest(token) : null;
    const session = hash ? active.get(hash, new Date().toISOString()) : null;
    if (!session) throw new RequestError(401, 'UNAUTHENTICATED', 'Entre para continuar.');
    res.set('Cache-Control', 'no-store');
    res.locals.sessionHash = hash;
    next();
  }

  async function login({ email, password }, ip, res) {
    const now = Date.now();
    if (now >= nextSweep) {
      for (const [key, slot] of attempts) if (slot.until <= now) attempts.delete(key);
      nextSweep = now + attemptWindowMs;
    }
    const keys = ['ip:' + ip, 'email:' + email];
    const slots = keys.map(key => {
      const previous = attempts.get(key);
      return previous && previous.until > now ? previous : { count: 0, until: now + attemptWindowMs };
    });
    if (slots.some(slot => slot.count >= maxAttempts) || attempts.size >= 20_000) {
      res.set('Retry-After', String(attemptWindowMs / 1000));
      throw new RequestError(429, 'RATE_LIMITED', 'Muitas tentativas. Tente novamente mais tarde.');
    }
    keys.forEach((key, index) => {
      slots[index].count += 1;
      attempts.set(key, slots[index]);
    });
    const admin = findAdmin.get(email);
    const valid = await verify(password, admin?.password_hash ?? dummy);
    if (!valid || !admin) throw new RequestError(401, 'INVALID_CREDENTIALS', 'E-mail ou senha inválidos.');
    keys.forEach(key => attempts.delete(key));
    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(now + sessionLifetimeMs).toISOString();
    cleanup.run(new Date(now).toISOString());
    insert.run(digest(token), admin.id, expiresAt);
    res.cookie(cookieName, token, { ...cookie, maxAge: sessionLifetimeMs });
    res.set('Cache-Control', 'no-store').json({ data: { expires_at: expiresAt } });
  }

  function logout(res) {
    revoke.run(new Date().toISOString(), res.locals.sessionHash);
    res.clearCookie(cookieName, cookie).status(204).end();
  }

  return { requireSession, login, logout };
}
