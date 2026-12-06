const PROFANITY_LIST = [
  'fuck',
  'shit',
  'bitch',
  'asshole',
  'bastard',
  'сука',
  'бляд',
  'хуй',
  'пизд',
  'ебан',
  'jalab',
  'qotoq',
  'am',
];

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const PHONE_RE = /(?:\+?\d[\d\s\-()]{7,}\d)/;
const PASSPORT_RE = /\b[A-Z]{2}\s?\d{7}\b/;
const URL_RE = /(?:https?:\/\/|t\.me\/|www\.)\S+/i;

const rateBucket = new Map<string, number[]>();

export function sanitizePlainText(raw: string): string {
  return raw
    .replace(/\r\n?/g, '\n')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/[ \t]*\n[ \t]*/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function detectPiiOrProfanity(text: string): { ok: boolean; reason?: string } {
  const lower = text.toLowerCase();
  if (EMAIL_RE.test(text)) {
    return { ok: false, reason: 'Email address detected; remove personal contact details.' };
  }
  if (PHONE_RE.test(text)) {
    return { ok: false, reason: 'Phone number detected; remove personal contact details.' };
  }
  if (PASSPORT_RE.test(text)) {
    return { ok: false, reason: 'Passport/ID number detected; remove personal identification.' };
  }
  if (URL_RE.test(text)) {
    return { ok: false, reason: 'External links or promotional URLs are not allowed in submissions.' };
  }
  for (const word of PROFANITY_LIST) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`(^|\\W)${escaped}(\\W|$)`, 'i').test(lower)) {
      return { ok: false, reason: 'Inappropriate language detected.' };
    }
  }
  return { ok: true };
}

function getWordTrigrams(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\u0400-\u04FF\s']/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1);
  const grams = new Set<string>();
  if (words.length < 3) {
    if (words.length > 0) grams.add(words.join(' '));
    return grams;
  }
  for (let i = 0; i <= words.length - 3; i++) {
    grams.add(`${words[i]} ${words[i + 1]} ${words[i + 2]}`);
  }
  return grams;
}

export function computeTextSimilarity(a: string, b: string): number {
  const ga = getWordTrigrams(a);
  const gb = getWordTrigrams(b);
  if (ga.size === 0 || gb.size === 0) return 0;
  let intersection = 0;
  ga.forEach((g) => {
    if (gb.has(g)) intersection++;
  });
  const union = ga.size + gb.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function estimateReadingMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function slugifyProgramName(name: string, index = 0): string {
  const base = name
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
  return base || `program-${index + 1}`;
}

export function checkRateLimit(
  key: string,
  maxRequests = 5,
  windowMs = 60_000
): boolean {
  const now = Date.now();
  const prev = rateBucket.get(key) ?? [];
  const active = prev.filter((ts) => now - ts < windowMs);
  if (active.length >= maxRequests) {
    rateBucket.set(key, active);
    return false;
  }
  active.push(now);
  rateBucket.set(key, active);
  return true;
}
