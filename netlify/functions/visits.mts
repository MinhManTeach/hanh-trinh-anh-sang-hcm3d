import { getStore } from '@netlify/blobs';
import type { Config } from '@netlify/functions';

const STORE_NAME = 'museum-data';
const VISITS_KEY = 'visitor-count';

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store'
    }
  });
}

export default async (req: Request) => {
  try {
    const store = getStore(STORE_NAME);
    const current = (await store.get(VISITS_KEY, { type: 'json' })) as { count?: number } | null;
    let count = typeof current?.count === 'number' ? current.count : 0;

    if (req.method === 'POST') {
      count += 1;
      await store.setJSON(VISITS_KEY, { count });
      return json({ count });
    }

    if (req.method === 'GET') {
      return json({ count });
    }

    return json({ error: 'Method not allowed' }, 405);
  } catch (err) {
    return json({ error: 'Failed to access visitor store', detail: String(err) }, 500);
  }
};

export const config: Config = {
  path: '/api/visits'
};
