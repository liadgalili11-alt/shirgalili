// ייצוא הרשימה כ-CSV לגיליון Google (IMPORTDATA). מוגן במפתח שנשמר כמשתנה סביבה ב-Vercel.
import { timingSafeEqual } from 'node:crypto';
import { allRecords, israelTime } from './_list.js';

function keyOk(given) {
  const expected = process.env.SUBSCRIBERS_EXPORT_KEY || '';
  const a = Buffer.from(String(given || ''));
  const b = Buffer.from(expected);
  return expected.length >= 24 && a.length === b.length && timingSafeEqual(a, b);
}

// מונע הרצת נוסחאות בגיליון מתוך טקסט שמישהו הקליד בטופס
function cell(v) {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  if (req.method !== 'GET') return res.status(405).end();
  if (!keyOk(req.query.key)) return res.status(404).end();

  try {
    const rows = (await allRecords()).sort((a, b) => String(a.subscribedAt).localeCompare(String(b.subscribedAt)));
    const header = ['תאריך ושעה (ישראל)', 'שם', 'מייל', 'נוסח ההסכמה שאושר', 'גרסת הנוסח', 'מקור', 'סטטוס', 'תאריך הסרה'];
    const lines = [header.map(cell).join(',')];
    for (const r of rows) {
      lines.push([israelTime(r.subscribedAt), r.name, r.email, r.consentText, r.consentVersion, r.source, r.status, israelTime(r.unsubscribedAt)].map(cell).join(','));
    }
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    return res.status(200).send(lines.join('\r\n') + '\r\n');
  } catch (err) {
    console.error('export failed', err?.message);
    return res.status(500).end();
  }
}
