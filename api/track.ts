import { VercelReq, VercelRes, readJsonBody } from './_session.js';
import { getRedisConfig, redisPipeline, getUtcDateKey } from './_redis.js';

const ALLOWED_EVENTS = new Set([
  'visit_session',
  'page_view',
  'whatsapp_click',
  'rdv_click',
  'rdv_submit_whatsapp',
  'rdv_submit_email',
  'phone_click',
  'email_click',
  'contact_submit_whatsapp',
  'contact_submit_email',
  'prestation_view',
  'guide_open',
  'guide_download',
  'guide_share',
  'video_play',
  'video_unmute',
  'breathing_start',
]);

const ALLOWED_PAGES = new Set([
  'home',
  'cabinet',
  'prestations',
  'rendez-vous',
  'astuces',
  'contact',
]);

const ALLOWED_DEVICES = new Set(['mobile', 'desktop']);

function sanitizeLabel(input: unknown): string {
  if (typeof input !== 'string') return '';
  return input
    .trim()
    .replace(/[\r\n\t]+/g, ' ')
    .slice(0, 120);
}

export default async function handler(req: VercelReq, res: VercelRes) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Méthode non autorisée.' });
  }

  // Silently accept when Upstash Redis isn't configured yet so site UX is never impacted
  if (!getRedisConfig()) {
    return res.status(200).json({ ok: true, stored: false });
  }

  let body: {
    event?: string;
    page?: string;
    label?: string;
    device?: string;
  };
  try {
    body = await readJsonBody(req);
  } catch {
    return res.status(400).json({ error: 'Requête JSON invalide.' });
  }

  const event = typeof body?.event === 'string' ? body.event : '';
  if (!ALLOWED_EVENTS.has(event)) {
    return res.status(400).json({ error: 'Événement non reconnu.' });
  }

  const page = typeof body?.page === 'string' && ALLOWED_PAGES.has(body.page) ? body.page : '';
  const device = typeof body?.device === 'string' && ALLOWED_DEVICES.has(body.device) ? body.device : '';
  const label = sanitizeLabel(body?.label);
  const dateKey = getUtcDateKey();

  const commands: (string | number)[][] = [
    ['HINCRBY', 'psyherb:stats:totals', event, 1],
    ['HINCRBY', `psyherb:stats:daily:${dateKey}`, event, 1],
    // Keep daily granular keys for 400 days
    ['EXPIRE', `psyherb:stats:daily:${dateKey}`, 60 * 60 * 24 * 400],
  ];

  if (event === 'page_view' && page) {
    commands.push(['HINCRBY', 'psyherb:stats:pages', page, 1]);
  }

  if (event === 'visit_session' && device) {
    commands.push(['HINCRBY', 'psyherb:stats:devices', device, 1]);
  }

  if (event === 'prestation_view' && label) {
    commands.push(['ZINCRBY', 'psyherb:stats:top_prestations', 1, label]);
  }

  if ((event === 'guide_open' || event === 'guide_download') && label) {
    commands.push(['ZINCRBY', 'psyherb:stats:top_guides', 1, label]);
  }

  if (event === 'whatsapp_click' && label) {
    commands.push(['HINCRBY', 'psyherb:stats:whatsapp_sources', label, 1]);
  }

  try {
    await redisPipeline(commands);
    return res.status(200).json({ ok: true, stored: true });
  } catch {
    return res.status(502).json({ error: "Impossible d'enregistrer la statistique." });
  }
}
