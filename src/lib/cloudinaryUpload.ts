export interface CloudinaryUploadResult {
  secureUrl: string;
  publicId: string;
  bytes: number;
  format: string;
  resourceType: 'image' | 'video';
}

interface SignResponse {
  ok?: boolean;
  error?: string;
  cloudName?: string;
  apiKey?: string;
  timestamp?: number;
  folder?: string;
  resourceType?: 'image' | 'video';
  signature?: string;
}

const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 Mo
const MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100 Mo

export async function uploadToCloudinary(
  file: File,
  options: {
    resourceType: 'image' | 'video';
    folder?: string;
    onProgress?: (percent: number) => void;
  }
): Promise<CloudinaryUploadResult> {
  const { resourceType, folder = '', onProgress } = options;

  if (resourceType === 'image' && !file.type.startsWith('image/')) {
    throw new Error('Veuillez sélectionner un fichier image valide (JPG, PNG, WebP, SVG).');
  }
  if (resourceType === 'video' && !file.type.startsWith('video/')) {
    throw new Error('Veuillez sélectionner un fichier vidéo valide (MP4, MOV, WebM).');
  }
  if (resourceType === 'image' && file.size > MAX_IMAGE_BYTES) {
    throw new Error("L'image dépasse 15 Mo. Veuillez la compresser avant l'envoi.");
  }
  if (resourceType === 'video' && file.size > MAX_VIDEO_BYTES) {
    throw new Error('La vidéo dépasse 100 Mo. Veuillez utiliser une version plus légère.');
  }

  // 1. Demander une signature temporaire côté serveur (protégée par la session admin)
  let signData: SignResponse;
  try {
    const signRes = await fetch('/api/cloudinary-sign', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resourceType, folder }),
    });
    const contentType = signRes.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error(
        "L'endpoint /api/cloudinary-sign n'est pas disponible. Testez avec vercel dev ou après déploiement sur Vercel."
      );
    }
    signData = (await signRes.json()) as SignResponse;
    if (!signRes.ok || !signData.ok || !signData.signature || !signData.cloudName || !signData.apiKey) {
      throw new Error(signData.error || 'Impossible de préparer le téléversement Cloudinary.');
    }
  } catch (err) {
    if (err instanceof Error) throw err;
    throw new Error('Erreur réseau lors de la signature Cloudinary.');
  }

  // 2. Upload direct navigateur -> Cloudinary (sans limite de 4,5 Mo de Vercel)
  const endpoint = `https://api.cloudinary.com/v1_1/${signData.cloudName}/${resourceType}/upload`;
  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', signData.apiKey);
  formData.append('timestamp', String(signData.timestamp));
  formData.append('signature', signData.signature);
  if (signData.folder) {
    formData.append('folder', signData.folder);
  }

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const payload = JSON.parse(xhr.responseText || '{}') as {
          secure_url?: string;
          public_id?: string;
          bytes?: number;
          format?: string;
          error?: { message?: string };
        };
        if (xhr.status >= 200 && xhr.status < 300 && payload.secure_url) {
          onProgress?.(100);
          resolve({
            secureUrl: payload.secure_url,
            publicId: payload.public_id || '',
            bytes: payload.bytes || file.size,
            format: payload.format || '',
            resourceType,
          });
        } else {
          reject(
            new Error(
              payload.error?.message || `Échec du téléversement Cloudinary (${xhr.status}).`
            )
          );
        }
      } catch {
        reject(new Error('Réponse invalide reçue depuis Cloudinary.'));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Erreur réseau pendant le téléversement vers Cloudinary.'));
    };

    xhr.send(formData);
  });
}
