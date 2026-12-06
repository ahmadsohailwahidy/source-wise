import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Admin } from '../models/index.js';

export async function ensureAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 12 || password.includes('REPLACE_WITH') || !process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET.includes('REPLACE_WITH')) {
    throw new Error('Set ADMIN_EMAIL, ADMIN_PASSWORD (12+ chars) and JWT_SECRET (32+ chars) in server/.env');
  }
  const admin = await Admin.findOne({ email });
  if (!admin) await Admin.create({ email, passwordHash: await bcrypt.hash(password, 12) });
  // Existing admin password is NOT reset automatically on restart.
}

export async function login(req, res) {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  const admin = await Admin.findOne({ email });
  const valid = admin && await bcrypt.compare(password, admin.passwordHash);
  if (!valid) return res.status(401).json({ error: 'Invalid email or password' });
  const token = jwt.sign({ sub: admin.id, email: admin.email }, process.env.JWT_SECRET, { expiresIn: '8h', issuer: 'sourcewise' });
  res.json({ token, email: admin.email });
}

export function requireAuth(req, res, next) {
  try {
    const token = req.header('authorization')?.match(/^Bearer (.+)$/i)?.[1];
    if (!token) return res.status(401).json({ error: 'Sign in to continue' });
    const payload = jwt.verify(token, process.env.JWT_SECRET, { issuer: 'sourcewise' });
    req.user = payload;
    next();
  } catch { res.status(401).json({ error: 'Session expired. Sign in again.' }); }
}
