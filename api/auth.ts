import {
  VercelReq,
  VercelRes,
  safeEqualStrings,
  createSessionToken,
  isAuthenticated,
  setSessionCookie,
  clearSessionCookie,
  readJsonBody,
} from './_session.js';

function checkCloudinaryConfigured(): boolean {
  if (
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
    process.env.CLOUDINARY_API_KEY?.trim() &&
    process.env.CLOUDINARY_API_SECRET?.trim()
  ) {
    return true;
  }
  return Boolean(process.env.CLOUDINARY_URL?.trim());
}

function checkAnalyticsConfigured(): boolean {
  return Boolean(
    (process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim()) ||
      (process.env.KV_REST_API_URL?.trim() && process.env.KV_REST_API_TOKEN?.trim())
  );
}

export default async function handler(req: VercelReq, res: VercelRes) {
  res.setHeader('Cache-Control', 'no-store');

  const adminPassword = process.env.ADMIN_PASSWORD?.trim();
  const githubConfigured = Boolean(
    process.env.GITHUB_TOKEN?.trim() && process.env.GITHUB_REPO?.trim()
  );
  const cloudinaryConfigured = checkCloudinaryConfigured();
  const analyticsConfigured = checkAnalyticsConfigured();

  // Vérifier la session actuelle
  if (req.method === 'GET') {
    return res.status(200).json({
      authenticated: isAuthenticated(req),
      authConfigured: Boolean(adminPassword),
      githubConfigured,
      cloudinaryConfigured,
      analyticsConfigured,
    });
  }

  // Déconnexion
  if (req.method === 'DELETE') {
    clearSessionCookie(req, res);
    return res.status(200).json({ ok: true, authenticated: false });
  }

  // Connexion
  if (req.method === 'POST') {
    if (!adminPassword) {
      return res.status(503).json({
        error: "La variable d'environnement ADMIN_PASSWORD n'est pas configurée sur Vercel.",
      });
    }

    let body: { password?: string };
    try {
      body = await readJsonBody(req);
    } catch {
      return res.status(400).json({ error: 'Requête JSON invalide.' });
    }

    const password = typeof body?.password === 'string' ? body.password : '';
    if (!password || !safeEqualStrings(password, adminPassword)) {
      await new Promise((r) => setTimeout(r, 450));
      return res.status(401).json({ error: 'Mot de passe incorrect.' });
    }

    const token = createSessionToken();
    if (!token) {
      return res.status(500).json({ error: 'Impossible de créer la session sécurisée.' });
    }

    setSessionCookie(req, res, token);
    return res.status(200).json({
      ok: true,
      authenticated: true,
      githubConfigured,
      cloudinaryConfigured,
      analyticsConfigured,
    });
  }

  return res.status(405).json({ error: 'Méthode non autorisée.' });
}
