import { getStore } from '@netlify/blobs';
import type { Config } from '@netlify/functions';

const STORE_NAME = 'museum-data';
const GUESTBOOK_KEY = 'guestbook-entries';

interface StoredGuestEntry {
  id: string;
  author: string;
  unit?: string;
  message: string;
  date: string;
  status: 'pending' | 'approved';
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store'
    }
  });
}

function getAdminPin(): string {
  return Netlify.env.get('ADMIN_PIN') || '2026';
}

export default async (req: Request) => {
  try {
    const store = getStore(STORE_NAME);
    const existing = (await store.get(GUESTBOOK_KEY, { type: 'json' })) as StoredGuestEntry[] | null;
    const entries: StoredGuestEntry[] = Array.isArray(existing) ? existing : [];

    if (req.method === 'GET') {
      const url = new URL(req.url);
      const pin = url.searchParams.get('adminPin');
      if (pin !== null) {
        if (pin !== getAdminPin()) {
          return json({ error: 'Mã PIN quản trị không đúng.' }, 403);
        }
        return json({ entries, isAdmin: true });
      }
      const approved = entries.filter((e) => e.status === 'approved');
      return json({ entries: approved, isAdmin: false });
    }

    if (req.method === 'POST') {
      const body = (await req.json()) as {
        author?: string;
        unit?: string;
        message?: string;
      };
      const message = (body.message || '').trim();
      if (!message || message.length < 3 || message.length > 500) {
        return json({ error: 'Nội dung lưu bút cần từ 3 đến 500 ký tự.' }, 400);
      }
      const newEntry: StoredGuestEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        author: (body.author || '').trim().slice(0, 80) || 'Khách tham quan',
        unit: (body.unit || '').trim().slice(0, 100) || undefined,
        message,
        date: new Date().toLocaleDateString('vi-VN'),
        status: 'pending'
      };
      const next = [newEntry, ...entries].slice(0, 200);
      await store.setJSON(GUESTBOOK_KEY, next);
      return json({ entry: newEntry, message: 'Đã gửi lưu bút! Đang chờ Quản lý duyệt.' }, 201);
    }

    if (req.method === 'PATCH') {
      const body = (await req.json()) as {
        id?: string;
        action?: 'approve' | 'hide';
        adminPin?: string;
      };
      if (body.adminPin !== getAdminPin()) {
        return json({ error: 'Mã PIN quản trị không đúng.' }, 403);
      }
      const next = entries.map((e) =>
        e.id === body.id
          ? { ...e, status: (body.action === 'hide' ? 'pending' : 'approved') as 'pending' | 'approved' }
          : e
      );
      await store.setJSON(GUESTBOOK_KEY, next);
      return json({ entries: next });
    }

    if (req.method === 'DELETE') {
      const body = (await req.json()) as {
        id?: string;
        adminPin?: string;
      };
      if (body.adminPin !== getAdminPin()) {
        return json({ error: 'Mã PIN quản trị không đúng.' }, 403);
      }
      const next = entries.filter((e) => e.id !== body.id);
      await store.setJSON(GUESTBOOK_KEY, next);
      return json({ entries: next });
    }

    return json({ error: 'Method not allowed' }, 405);
  } catch (err) {
    return json({ error: 'Failed to access guestbook store', detail: String(err) }, 500);
  }
};

export const config: Config = {
  path: '/api/guestbook'
};
