import { STATUS_REMOVED, normalizeEmail, readRecord, writeRecord, sameSite } from './_list.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  if (!sameSite(req)) return res.status(403).json({ ok: false });

  const body = typeof req.body === 'object' && req.body ? req.body : {};
  const email = normalizeEmail(body.email);
  if (!email) return res.status(400).json({ ok: false, error: 'email' });

  try {
    const rec = await readRecord(email);
    if (rec && rec.status !== STATUS_REMOVED) {
      const now = new Date().toISOString();
      rec.status = STATUS_REMOVED;
      rec.unsubscribedAt = now;
      rec.history = [...(rec.history || []), { at: now, action: 'unsubscribe' }];
      await writeRecord(rec);
    }
    // אותה תשובה גם אם המייל לא ברשימה, כדי לא לחשוף מי רשום
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('unsubscribe failed', err?.message);
    return res.status(500).json({ ok: false });
  }
}
