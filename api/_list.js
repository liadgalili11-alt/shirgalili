// רשימת התפוצה של שיר גלילי: אחסון הנרשמים ב-Vercel Blob (חנות פרטית).
// כל נרשם/ת נשמר/ת כקובץ JSON אחד לפי גיבוב של כתובת המייל.
// נרשמים מגרסת preview נשמרים בנפרד מהאתר החי.
import { createHash } from 'node:crypto';
import { put, get, list } from '@vercel/blob';

// הנוסח המדויק שמופיע ליד תיבת ההסכמה באתר (index.html, #nl-consent-text).
// כל שינוי בנוסח באתר מחייב גרסה חדשה כאן, כדי שהגיליון יתעד מה בדיוק אושר.
export const CONSENT_VERSION = 'v1-2026-12-14';
export const CONSENT_TEXT =
  'אני מסכים/ה לקבל משיר גלילי, מאמנת רגשית לילדים ובני נוער, עדכונים במייל: ' +
  'תכנים וטיפים להורים, וגם הודעות פרסומיות על מפגשים, סדנאות ושירותים. ' +
  'ידוע לי שאפשר להסיר את עצמי מהרשימה בכל עת, דרך קישור ההסרה שבכל מייל ' +
  'או בפנייה ל-shirgalili22@gmail.com.';

export const STATUS_ACTIVE = 'רשום/ה';
export const STATUS_REMOVED = 'הוסר/ה';

const ENV = process.env.VERCEL_ENV === 'production' ? 'live' : 'preview';
const PREFIX = `${ENV}/subscribers/`;
const EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]{2,}$/;

export function normalizeEmail(raw) {
  const email = String(raw || '').trim().toLowerCase();
  return email.length <= 254 && EMAIL_RE.test(email) ? email : null;
}

export function cleanText(raw, max) {
  return String(raw || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

function pathFor(email) {
  return PREFIX + createHash('sha256').update(email).digest('hex').slice(0, 32) + '.json';
}

export async function readRecord(email) {
  const res = await get(pathFor(email), { access: 'private', useCache: false });
  if (!res || res.statusCode !== 200 || !res.stream) return null;
  return JSON.parse(await new Response(res.stream).text());
}

export async function writeRecord(record) {
  await put(pathFor(record.email), JSON.stringify(record), {
    access: 'private',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
    cacheControlMaxAge: 60
  });
}

export async function allRecords() {
  const out = [];
  let cursor;
  do {
    const page = await list({ prefix: PREFIX, cursor, limit: 1000 });
    for (const b of page.blobs) {
      const res = await get(b.pathname, { access: 'private', useCache: false });
      if (res && res.statusCode === 200 && res.stream) out.push(JSON.parse(await new Response(res.stream).text()));
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return out;
}

// בקשות מדפדפן מותרות רק מהאתר עצמו
export function sameSite(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const host = new URL(origin).hostname;
    return host === req.headers.host?.split(':')[0] || host === 'shirgalili.vercel.app';
  } catch { return false; }
}

export function israelTime(iso) {
  if (!iso) return '';
  return new Intl.DateTimeFormat('he-IL', {
    timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false
  }).format(new Date(iso)).replace(',', '');
}
