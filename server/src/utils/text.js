import { randomBytes } from 'node:crypto';

export function escapeRegex(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function buildSearchRegex(value) {
  const term = String(value || '').trim();
  if (!term) return null;
  return new RegExp(escapeRegex(term), 'i');
}

export function maskPersonName(fullName = '') {
  const parts = String(fullName).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Visitor';
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1].charAt(0).toUpperCase()}.`;
}

export function randomToken(bytes = 32) {
  return randomBytes(bytes).toString('hex');
}
