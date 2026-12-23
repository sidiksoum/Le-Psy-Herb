import {
  VercelReq,
  VercelRes,
  isAuthenticated,
  readJsonBody,
} from './_session.js';

const REQUIRED_KEYS = [
  'cabinet',
  'navigation',
  'heroSlides',
  'videoShowcase',
  'cabinetSection',
  'prestationsMeta',
  'prestations',
  'astucesMeta',
  'guides',
  'rendezVous',
  'breathing',
  'contactPage',
];

const MAX_CONTENT_BYTES = 500_000;

export default async function handler(req: VercelReq, res: VercelRes) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Méthode non autorisée.' });
  }

  if (!isAuthenticated(req)) {
    return res.status(401).json({ error: 'Session expirée ou non authentifiée. Veuillez vous reconnecter.' });
  }

  const githubToken = process.env.GITHUB_TOKEN?.trim();
  const githubRepo = process.env.GITHUB_REPO?.trim();
  const githubBranch = process.env.GITHUB_BRANCH?.trim() || 'main';
  const filePath = process.env.CONTENT_FILE_PATH?.trim() || 'src/data/siteContent.json';

  if (!githubToken || !githubRepo) {
    return res.status(503).json({
      error: "Publication non configurée : ajoutez GITHUB_TOKEN et GITHUB_REPO dans les variables d'environnement Vercel.",
    });
  }

  if (!/^[^/\s]+\/[^/\s]+$/.test(githubRepo)) {
    return res.status(500).json({
      error: 'Format GITHUB_REPO invalide (attendu : proprietaire/nom-du-depot).',
    });
  }

  let body: { content?: Record<string, any> };
  try {
    body = await readJsonBody(req);
  } catch {
    return res.status(400).json({ error: 'Corps de requête JSON invalide.' });
  }

  const incoming = body?.content;
  if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
    return res.status(400).json({ error: 'Le contenu fourni est invalide.' });
  }

  const missingKeys = REQUIRED_KEYS.filter((k) => !(k in incoming));
  if (missingKeys.length > 0) {
    return res.status(400).json({
      error: `Structure du contenu incomplète (clés manquantes : ${missingKeys.join(', ')}).`,
    });
  }

  const updatedAt = new Date().toISOString();
  const payloadToCommit = {
    ...incoming,
    updatedAt,
  };

  const formattedJson = `${JSON.stringify(payloadToCommit, null, 2)}\n`;
  if (Buffer.byteLength(formattedJson, 'utf8') > MAX_CONTENT_BYTES) {
    return res.status(413).json({ error: 'Le fichier de contenu dépasse la taille maximale autorisée (500 Ko).' });
  }

  const apiUrl = `https://api.github.com/repos/${githubRepo}/contents/${filePath}`;
  const ghHeaders = {
    Authorization: `Bearer ${githubToken}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'Le-Psy-Herb-CMS',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  // 1. Récupérer le SHA actuel du fichier
  let currentSha: string | undefined;
  try {
    const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(githubBranch)}`, {
      method: 'GET',
      headers: ghHeaders,
    });
    if (getRes.ok) {
      const data = (await getRes.json()) as { sha?: string };
      currentSha = data.sha;
    } else if (getRes.status !== 404) {
      const errText = await getRes.text();
      return res.status(502).json({
        error: `Erreur GitHub lors de la lecture du fichier (${getRes.status}).`,
        details: errText.slice(0, 200),
      });
    }
  } catch {
    return res.status(502).json({ error: "Impossible de joindre l'API GitHub." });
  }

  // 2. Commiter la nouvelle version de siteContent.json
  try {
    const putRes = await fetch(apiUrl, {
      method: 'PUT',
      headers: {
        ...ghHeaders,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: `chore(cms): mise à jour du contenu depuis le dashboard (${updatedAt.slice(0, 16).replace('T', ' ')})`,
        content: Buffer.from(formattedJson, 'utf8').toString('base64'),
        branch: githubBranch,
        ...(currentSha ? { sha: currentSha } : {}),
      }),
    });

    if (!putRes.ok) {
      const errText = await putRes.text();
      return res.status(502).json({
        error: `Échec du commit GitHub (${putRes.status}). Vérifiez les permissions du token GITHUB_TOKEN.`,
        details: errText.slice(0, 250),
      });
    }

    const result = (await putRes.json()) as {
      commit?: { sha?: string; html_url?: string };
    };

    return res.status(200).json({
      ok: true,
      updatedAt,
      commitSha: result.commit?.sha,
      commitUrl: result.commit?.html_url,
    });
  } catch {
    return res.status(502).json({ error: "Erreur réseau lors de l'envoi vers GitHub." });
  }
}
