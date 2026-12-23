import crypto from 'node:crypto';
import {
  VercelReq,
  VercelRes,
  isAuthenticated,
  readJsonBody,
} from './_session.js';

function getCloudinaryCredentials(): {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
} | null {
  let cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim() || '';
  let apiKey = process.env.CLOUDINARY_API_KEY?.trim() || '';
  let apiSecret = process.env.CLOUDINARY_API_SECRET?.trim() || '';

  // Support fallback parsing of CLOUDINARY_URL=cloudinary://api_key:api_secret@cloud_name
  const cloudinaryUrl = process.env.CLOUDINARY_URL?.trim();
  if ((!cloudName || !apiKey || !apiSecret) && cloudinaryUrl) {
    try {
      const parsed = new URL(cloudinaryUrl);
      if (parsed.protocol === 'cloudinary:') {
        apiKey = apiKey || decodeURIComponent(parsed.username);
        apiSecret = apiSecret || decodeURIComponent(parsed.password);
        cloudName = cloudName || parsed.hostname;
      }
    } catch {
      // ignore invalid URL
    }
  }

  if (!cloudName || !apiKey || !apiSecret) return null;
  return { cloudName, apiKey, apiSecret };
}

export default async function handler(req: VercelReq, res: VercelRes) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Méthode non autorisée.' });
  }

  if (!isAuthenticated(req)) {
    return res.status(401).json({
      error: 'Session expirée ou non authentifiée. Veuillez vous reconnecter.',
    });
  }

  const creds = getCloudinaryCredentials();
  if (!creds) {
    return res.status(503).json({
      error:
        "Cloudinary n'est pas configuré. Ajoutez CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY et CLOUDINARY_API_SECRET dans les variables d'environnement Vercel.",
    });
  }

  let body: { resourceType?: string; folder?: string };
  try {
    body = await readJsonBody(req);
  } catch {
    body = {};
  }

  const resourceType = body?.resourceType === 'video' ? 'video' : 'image';
  const rawFolder = typeof body?.folder === 'string' ? body.folder.trim() : '';
  const safeSubfolder = rawFolder.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
  const folder = safeSubfolder ? `le-psy-herb/${safeSubfolder}` : 'le-psy-herb';

  const timestamp = Math.floor(Date.now() / 1000);

  // Parameters signed in alphabetical order as required by Cloudinary
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}`;
  const signature = crypto
    .createHash('sha1')
    .update(`${paramsToSign}${creds.apiSecret}`)
    .digest('hex');

  return res.status(200).json({
    ok: true,
    cloudName: creds.cloudName,
    apiKey: creds.apiKey,
    timestamp,
    folder,
    resourceType,
    signature,
  });
}
