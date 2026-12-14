import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJsonBody = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  return JSON.parse(raw || '{}');
};

const listBookings = (searchParams) => {
  const conditions = [];
  const params = [];

  const owner = searchParams.get('owner')?.trim();
  const date = searchParams.get('date')?.trim();
  const roomId = searchParams.get('roomId')?.trim();

  if (owner) {
    conditions.push('b.owner = ?');
    params.push(owner);
  }
  if (date) {
    conditions.push('b.date = ?');
    params.push(date);
  }
  if (roomId) {
    conditions.push('b.room_id = ?');
    params.push(Number(roomId));
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return db
    .prepare(
      `SELECT b.id, b.room_id, b.owner, b.title, b.date, b.start_time, b.end_time,
              r.name AS room_name, r.capacity AS room_capacity
       FROM bookings b
       JOIN rooms r ON r.id = b.room_id
       ${whereClause}
       ORDER BY b.date ASC, b.start_time ASC, b.id ASC`,
    )
    .all(...params);
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');

  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    return send(response, 200, db.prepare('SELECT * FROM rooms ORDER BY id ASC').all());
  }

  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    return send(response, 200, listBookings(url.searchParams));
  }

  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let payload;
    try {
      payload = await readJsonBody(request);
    } catch {
      return send(response, 400, {error: 'Dữ liệu gửi lên không hợp lệ'});
    }

    const roomId = Number(payload.roomId);
    const owner = String(payload.owner ?? '').trim();
    const title = String(payload.title ?? '').trim();
    const date = String(payload.date ?? '').trim();
    const startTime = String(payload.startTime ?? '').trim();
    const endTime = String(payload.endTime ?? '').trim();

    if (!Number.isInteger(roomId) || roomId <= 0 || !owner || !title || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }

    const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(roomId);
    if (!room) {
      return send(response, 404, {error: 'Không tìm thấy phòng họp'});
    }

    const clash = db
      .prepare('SELECT id FROM bookings WHERE room_id = ? AND date = ? AND start_time < ? AND end_time > ?')
      .get(roomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});

    const result = db
      .prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?)')
      .run(roomId, owner, title, date, startTime, endTime);
    return send(response, 201, {ok: true, id: Number(result.lastInsertRowid)});
  }

  const bookingMatch = url.pathname.match(/^\/api\/bookings\/(\d+)$/);
  if (request.method === 'DELETE' && bookingMatch) {
    const bookingId = Number(bookingMatch[1]);
    const owner = url.searchParams.get('owner')?.trim();
    const result = owner
      ? db.prepare('DELETE FROM bookings WHERE id = ? AND owner = ?').run(bookingId, owner)
      : db.prepare('DELETE FROM bookings WHERE id = ?').run(bookingId);

    if (result.changes === 0) {
      return send(response, 404, {error: 'Không tìm thấy lịch đặt'});
    }
    return send(response, 200, {ok: true});
  }

  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
