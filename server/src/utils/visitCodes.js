import { randomInt } from 'node:crypto';
import { dayKey } from './dates.js';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateVisitReference(date = new Date()) {
  const compactDate = dayKey(date).replaceAll('-', '');
  let suffix = '';
  for (let i = 0; i < 4; i += 1) suffix += ALPHABET[randomInt(ALPHABET.length)];
  return `MTSS-${compactDate}-${suffix}`;
}

export function generateBadgeNumber(date = new Date(), sequence = 1) {
  const compactDate = dayKey(date).replaceAll('-', '');
  return `B-${compactDate.slice(4)}-${String(sequence).padStart(3, '0')}`;
}
