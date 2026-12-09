const json = (data, status = 200) => new Response(JSON.stringify(data), {json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});
const now = () => Date.now();

export async function onRequest({ request, env, params }) {
  if (!env.DB) return json({ error: 'D1 바인딩 DB를 찾을 수 없습니다.' }, 500);
  // Pages catch-all params may be supplied as a string or an array depending
  // on the routing shape. Parse the actual request path first so nested routes
  // such as /api/rooms/AB12/state always resolve consistently.
  const pathname = new URL(request.url).pathname;
  const prefix = '/api/rooms/';
  let tail = pathname.startsWith(prefix) ? pathname.slice(prefix.length) : '';
  if (!tail && params && params.path) {
    tail = Array.isArray(params.path) ? params.path.join('/') : String(params.path);
  }
  const parts = tail.split('/').filter(Boolean);
  const code = (parts[0] || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12);
  const action = parts[1] || '';
  if (!code || !['state', 'presence', 'chat'].includes(action)) return json({ error: '잘못된 API 주소입니다.' }, 404);
  const db = env.DB;
  const ts = now();

  if (action === 'state' && request.method === 'GET') {
    await db.prepare('DELETE FROM room_members WHERE room_code = ? AND updated_at < ?').bind(code, ts - 25000).run();
    const rows = await db.prepare('SELECT peer, user_id, presence_json FROM room_members WHERE room_code = ? AND updated_at >= ? ORDER BY created_at ASC')
      .bind(code, ts - 25000).all();
    const peers = (rows.results || []).map(row => ({
      peer: row.peer,
      by: row.user_id,
      presence: (() => { try { return JSON.parse(row.presence_json || '{}'); } catch { return {}; } })()
    }));
    return json({ peers });
  }

  if (action === 'presence' && request.method === 'POST') {
    let body;
    try { body = await request.json(); } catch { return json({ error: '요청 내용을 읽을 수 없습니다.' }, 400); }
    const peer = String(body.peer || '').slice(0, 100);
    const userId = String(body.by || '').slice(0, 100);
    const patch = body.patch && typeof body.patch === 'object' && !Array.isArray(body.patch) ? body.patch : {};
    if (!peer || !userId) return json({ error: '참여자 정보가 없습니다.' }, 400);

    await db.prepare('INSERT OR IGNORE INTO rooms (room_code, created_at, updated_at) VALUES (?, ?, ?)').bind(code, ts, ts).run();
    await db.prepare('DELETE FROM room_members WHERE room_code = ? AND updated_at < ?').bind(code, ts - 25000).run();
    const existing = await db.prepare('SELECT presence_json FROM room_members WHERE room_code = ? AND peer = ?').bind(code, peer).first();
    if (!existing) {
      const count = await db.prepare('SELECT COUNT(*) AS n FROM room_members WHERE room_code = ? AND updated_at >= ?').bind(code, ts - 25000).first();
      if ((count?.n || 0) >= 5) return json({ error: '방이 가득 찼어요. 한 방에는 최대 5명까지 들어올 수 있어요.' }, 409);
    }
    let presence = {};
    try { presence = JSON.parse(existing?.presence_json || '{}'); } catch {}
    for (const [key, value] of Object.entries(patch)) {
      if (value === null) delete presence[key];
      else presence[key] = value;
    }
    await db.prepare(`INSERT INTO room_members (room_code, peer, user_id, presence_json, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(room_code, peer) DO UPDATE SET user_id=excluded.user_id, presence_json=excluded.presence_json, updated_at=excluded.updated_at`)
      .bind(code, peer, userId, JSON.stringify(presence), ts, ts).run();
    await db.prepare('UPDATE rooms SET updated_at = ? WHERE room_code = ?').bind(ts, code).run();
    return json({ ok: true });
  }

  if (action === 'presence' && request.method === 'DELETE') {
    let body = {};
    try { body = await request.json(); } catch {}
    const peer = String(body.peer || '').slice(0, 100);
    if (peer) await db.prepare('DELETE FROM room_members WHERE room_code = ? AND peer = ?').bind(code, peer).run();
    return json({ ok: true });
  }

  if (action === 'chat' && request.method === 'POST') {
    let body;
    try { body = await request.json(); } catch { return json({ error: '요청 내용을 읽을 수 없습니다.' }, 400); }
    const peer = String(body.peer || '').slice(0, 100);
    const payload = body.payload;
    if (!peer || !payload || typeof payload.m !== 'string') return json({ error: '채팅 내용이 올바르지 않습니다.' }, 400);
    const safe = { n: String(payload.n || '친구').slice(0, 10), c: Number(payload.c) || 0, m: payload.m.slice(0, 200), t: Number(payload.t) || ts, u: String(payload.u || '').slice(0, 100) };
    await db.prepare('DELETE FROM room_messages WHERE created_at < ?').bind(ts - 600000).run();
    await db.prepare('INSERT INTO room_messages (room_code, peer, payload_json, created_at) VALUES (?, ?, ?, ?)')
      .bind(code, peer, JSON.stringify(safe), ts).run();
    return json({ ok: true });
  }

  if (action === 'chat' && request.method === 'GET') {
    const after = Math.max(0, Number(new URL(request.url).searchParams.get('after')) || 0);
    const since = Math.max(0, Number(new URL(request.url).searchParams.get('since')) || ts - 600000);
    const rows = await db.prepare('SELECT id, payload_json FROM room_messages WHERE room_code = ? AND id > ? AND created_at >= ? ORDER BY id ASC LIMIT 100')
      .bind(code, after, since).all();
    return json({ messages: (rows.results || []).map(row => {
      let payload = {}; try { payload = JSON.parse(row.payload_json || '{}'); } catch {}
      return { id: row.id, payload };
    }) });
  }
  return json({ error: '지원하지 않는 요청입니다.' }, 405);
}
