import { VercelReq, VercelRes, isAuthenticated } from './_session.js';
import { getRedisConfig, redisPipeline, getUtcDateKey } from './_redis.js';

function parseHashResult(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!Array.isArray(raw)) return out;
  for (let i = 0; i < raw.length; i += 2) {
    const key = String(raw[i] ?? '');
    const val = Number(raw[i + 1] ?? 0);
    if (key) out[key] = Number.isFinite(val) ? val : 0;
  }
  return out;
}

function parseZSetResult(raw: unknown): { label: string; count: number }[] {
  const out: { label: string; count: number }[] = [];
  if (!Array.isArray(raw)) return out;
  for (let i = 0; i < raw.length; i += 2) {
    const label = String(raw[i] ?? '');
    const count = Number(raw[i + 1] ?? 0);
    if (label) out.push({ label, count: Number.isFinite(count) ? count : 0 });
  }
  return out;
}

export default async function handler(req: VercelReq, res: VercelRes) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Méthode non autorisée.' });
  }

  if (!isAuthenticated(req)) {
    return res.status(401).json({
      error: 'Session expirée ou non authentifiée. Veuillez vous reconnecter.',
    });
  }

  if (!getRedisConfig()) {
    return res.status(503).json({
      configured: false,
      error:
        "Le suivi statistique temps réel n'est pas encore connecté. Activez Upstash Redis (gratuit) dans Vercel -> Storage pour collecter les visites de tous les utilisateurs.",
    });
  }

  // Parse requested range: 7, 30, 90 or 'all' (default 30 days)
  const reqUrl = new URL(req.url || '/api/stats', 'http://localhost');
  const rangeParam = reqUrl.searchParams.get('range') || '30';
  const days =
    rangeParam === '7' ? 7 : rangeParam === '90' ? 90 : rangeParam === 'all' ? 30 : 30;

  const dateKeys: string[] = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setUTCDate(today.getUTCDate() - i);
    dateKeys.push(getUtcDateKey(d));
  }

  const commands: (string | number)[][] = [
    ['HGETALL', 'psyherb:stats:totals'],
    ['HGETALL', 'psyherb:stats:pages'],
    ['HGETALL', 'psyherb:stats:devices'],
    ['HGETALL', 'psyherb:stats:whatsapp_sources'],
    ['ZREVRANGE', 'psyherb:stats:top_prestations', 0, 9, 'WITHSCORES'],
    ['ZREVRANGE', 'psyherb:stats:top_guides', 0, 9, 'WITHSCORES'],
    ...dateKeys.map((dk) => ['HGETALL', `psyherb:stats:daily:${dk}`]),
  ];

  try {
    const results = await redisPipeline(commands);
    if (!results) {
      return res.status(503).json({ configured: false, error: 'Redis indisponible.' });
    }

    const totalsAll = parseHashResult(results[0]?.result);
    const pagesAll = parseHashResult(results[1]?.result);
    const devicesAll = parseHashResult(results[2]?.result);
    const whatsappSources = parseHashResult(results[3]?.result);
    const topPrestations = parseZSetResult(results[4]?.result);
    const topGuides = parseZSetResult(results[5]?.result);

    const daily = dateKeys.map((date, idx) => {
      const h = parseHashResult(results[6 + idx]?.result);
      return {
        date,
        visits: h.visit_session || 0,
        pageViews: h.page_view || 0,
        whatsappClicks: h.whatsapp_click || 0,
        rdvClicks: h.rdv_click || 0,
        rdvSubmitted: (h.rdv_submit_whatsapp || 0) + (h.rdv_submit_email || 0),
        phoneClicks: h.phone_click || 0,
        emailClicks: h.email_click || 0,
        contactSubmitted: (h.contact_submit_whatsapp || 0) + (h.contact_submit_email || 0),
        guideOpens: h.guide_open || 0,
        guideDownloads: h.guide_download || 0,
        videoPlays: h.video_play || 0,
        breathingStarts: h.breathing_start || 0,
      };
    });

    // Aggregate period totals when range != 'all'
    const periodTotals: Record<string, number> =
      rangeParam === 'all'
        ? totalsAll
        : daily.reduce<Record<string, number>>(
            (acc, row, idx) => {
              const raw = parseHashResult(results[6 + idx]?.result);
              for (const [k, v] of Object.entries(raw)) {
                acc[k] = (acc[k] || 0) + v;
              }
              return acc;
            },
            {}
          );

    return res.status(200).json({
      configured: true,
      range: rangeParam,
      generatedAt: new Date().toISOString(),
      totals: periodTotals,
      totalsAll,
      pages: pagesAll,
      devices: devicesAll,
      whatsappSources,
      topPrestations,
      topGuides,
      daily,
    });
  } catch {
    return res.status(502).json({
      configured: true,
      error: 'Erreur lors de la lecture des statistiques depuis Redis.',
    });
  }
}
