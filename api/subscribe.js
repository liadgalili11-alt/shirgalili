import { CONSENT_TEXT, CONSENT_VERSION, STATUS_ACTIVE, normalizeEmail, cleanText, readRecord, writeRecord, sameSite } from './_list.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  if (!sameSite(req)) return res.status(403).json({ ok: false });

  const body = typeof req.body === 'object' && req.body ? req.body : {};
  // שדה מלכודת לבוטים: אנשים לא רואים אותו ולא ממלאים אותו
  if (cleanText(body.website, 100)) return res.status(200).json({ ok: true });

  const email = normalizeEmail(body.email);
  const name = cleanText(body.name, 80);
  if (!email || !name) return res.status(400).json({ ok: false, error: 'fields' });
  if (body.consent !== true || body.consentVersion !== CONSENT_VERSION) {
    return res.status(400).json({ ok: false, error: 'consent' });
  }

  const now = new Date().toISOString();
  const source = cleanText(body.source, 120) || 'אתר';
  try {
    const prev = await readRecord(email);
    if (prev && prev.status === STATUS_ACTIVE) {
      return res.status(200).json({ ok: true, already: true });
    }
    const record = {
      email, name, source,
      subscribedAt: now,
      consentVersion: CONSENT_VERSION,
      consentText: CONSENT_TEXT,
      status: STATUS_ACTIVE,
      unsubscribedAt: null,
      history: [...(prev?.history || []), { at: now, action: 'subscribe', consentVersion: CONSENT_VERSION, source }]
    };
    await writeRecord(record);
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('subscribe failed', err?.message);
    return res.status(500).json({ ok: false });
  }
}
