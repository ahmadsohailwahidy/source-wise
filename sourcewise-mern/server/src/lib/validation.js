import mongoose from 'mongoose';
export const isId = id => mongoose.isValidObjectId(id);
export const fields = (data, allowed) => Object.fromEntries(Object.entries(data || {}).filter(([k]) => allowed.includes(k)));
export function assertBody(body, allowed) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw Object.assign(new Error('JSON object expected'),{status:400});
  const unexpected = Object.keys(body).filter(k => !allowed.includes(k));
  if (unexpected.length) throw Object.assign(new Error(`Unknown fields: ${unexpected.join(', ')}`),{status:400});
  return fields(body, allowed);
}
export function validUrl(v) {
  if (!v) return true;
  try { return ['http:','https:'].includes(new URL(v).protocol); } catch { return false; }
}
export function validEmail(v) { return !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
export function escapeCsvCell(v) {
  const text = String(v ?? '');
  const protectedText = /^[\s]*[=+@\-\t\r]/.test(text) ? `'${text}` : text;
  return `"${protectedText.replaceAll('"','""')}"`;
}
