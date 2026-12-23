// Client léger Upstash Redis via API REST (zéro dépendance npm).
// Compatible avec l'intégration Vercel Marketplace (UPSTASH_REDIS_REST_URL / TOKEN
// ou anciens noms KV_REST_API_URL / TOKEN).

export function getRedisConfig(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL?.trim() ||
    process.env.KV_REST_API_URL?.trim() ||
    '';
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ||
    process.env.KV_REST_API_TOKEN?.trim() ||
    '';

  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

export async function redisPipeline(commands: (string | number)[][]): Promise<any[] | null> {
  const cfg = getRedisConfig();
  if (!cfg) return null;

  const res = await fetch(`${cfg.url}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands),
  });

  if (!res.ok) {
    throw new Error(`Upstash Redis error (${res.status})`);
  }

  return (await res.json()) as any[];
}

export function getUtcDateKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10); // YYYY-MM-DD
}
