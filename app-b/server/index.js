import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJsonBody = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  if (!raw) return {};
  return JSON.parse(raw);
};

const isValidIsoDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value);

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');

  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    const date = url.searchParams.get('date');
    const rooms = db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id ASC').all();

    if (!date) {
      return send(response, 200, rooms);
    }
    if (!isValidIsoDate(date)) {
      return send(response, 400, {error: 'Định dạng ngày không hợp lệ'});
    }

    const activeBookings = db
      .prepare(
        `SELECT id, room_id AS roomId, owner, title, date, start_time AS startTime, end_time AS endTime
         FROM bookings
         WHERE date = ? AND status = 'active'
         ORDER BY start_time ASC, id ASC`,
      )
      .all(date);

    const bookingsByRoom = new Map();
    for (const booking of activeBookings) {
      if (!bookingsByRoom.has(booking.roomId)) bookingsByRoom.set(booking.roomId, []);
      bookingsByRoom.get(booking.roomId).push(booking);
    }

    const result = rooms.map((room) => ({
      ...room,
      bookings: bookingsByRoom.get(room.id) || [],
    }));
    return send(response, 200, result);
  }

  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const owner = url.searchParams.get('owner');
    const baseQuery = `
      SELECT
        b.id,
        b.room_id AS roomId,
        r.name AS roomName,
        b.owner,
        b.title,
        b.date,
        b.start_time AS startTime,
        b.end_time AS endTime,
        b.status
      FROM bookings b
      JOIN rooms r ON r.id = b.room_id
    `;
    const orderClause = `
      ORDER BY CASE WHEN b.status = 'active' THEN 0 ELSE 1 END, b.date ASC, b.start_time ASC, b.id ASC
    `;

    const rows = owner
      ? db.prepare(`${baseQuery} WHERE b.owner = ? ${orderClause}`).all(owner)
      : db.prepare(`${baseQuery} ${orderClause}`).all();
    return send(response, 200, rows);
  }

  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let payload;
    try {
      payload = await readJsonBody(request);
    } catch {
      return send(response, 400, {error: 'Dữ liệu gửi lên không hợp lệ'});
    }

    const {roomId, owner, title, date, startTime, endTime} = payload;
    const numericRoomId = Number(roomId);
    const cleanOwner = typeof owner === 'string' ? owner.trim() : '';
    const cleanTitle = typeof title === 'string' ? title.trim() : '';

    if (
      !Number.isInteger(numericRoomId) ||
      numericRoomId <= 0 ||
      !cleanOwner ||
      !cleanTitle ||
      !isValidIsoDate(String(date || '')) ||
      !startTime ||
      !endTime ||
      endTime <= startTime
    ) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }

    const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(numericRoomId);
    if (!room) {
      return send(response, 404, {error: 'Không tìm thấy phòng họp'});
    }

    const clash = db
      .prepare(
        `SELECT id FROM bookings
         WHERE room_id = ? AND date = ? AND status = 'active' AND start_time < ? AND end_time > ?`,
      )
      .get(numericRoomId, date, endTime, startTime);
    if (clash) {
      return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    }

    const result = db
      .prepare(
        `INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status)
         VALUES (?, ?, ?, ?, ?, ?, 'active')`,
      )
      .run(numericRoomId, cleanOwner, cleanTitle, date, startTime, endTime);

    return send(response, 201, {ok: true, id: Number(result.lastInsertRowid)});
  }

  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if (cancelMatch && (request.method === 'PATCH' || request.method === 'POST')) {
    const bookingId = Number(cancelMatch[1]);
    const booking = db.prepare('SELECT id, owner, status FROM bookings WHERE id = ?').get(bookingId);
    if (!booking) {
      return send(response, 404, {error: 'Không tìm thấy lịch đặt phòng'});
    }
    if (booking.owner !== 'Nam') {
      return send(response, 403, {error: 'Bạn không có quyền hủy lịch này'});
    }
    if (booking.status === 'cancelled') {
      return send(response, 200, {ok: true, status: 'cancelled', message: 'Lịch này đã được hủy trước đó'});
    }

    db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(bookingId);
    return send(response, 200, {ok: true, status: 'cancelled', message: 'Đã hủy lịch đặt phòng'});
  }

  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
