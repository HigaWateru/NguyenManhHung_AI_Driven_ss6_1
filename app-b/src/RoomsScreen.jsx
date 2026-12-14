import {useEffect, useState} from 'react';
import {formatDateVi} from './dateUtils.js';

const DEFAULT_DATE = '2026-12-14';

export default function RoomsScreen({onBookRoom}) {
  const [selectedDate, setSelectedDate] = useState(DEFAULT_DATE);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetch(`/api/rooms?date=${encodeURIComponent(selectedDate)}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Không thể tải danh sách phòng');
        return data;
      })
      .then((data) => {
        if (active) setRooms(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Không thể tải danh sách phòng');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedDate]);

  return (
    <section>
      <h1 className="page-title">Phòng họp</h1>
      <div className="toolbar">
        <label className="date-picker-pill">
          <span className="date-picker-label">Ngày: {formatDateVi(selectedDate)}</span>
          <input
            type="date"
            aria-label="Chọn ngày xem phòng họp"
            className="date-picker-native"
            value={selectedDate}
            onChange={(event) => {
              if (event.target.value) setSelectedDate(event.target.value);
            }}
          />
        </label>
      </div>

      {error && <p className="form-message is-error">{error}</p>}
      {loading && <p className="muted-text">Đang tải danh sách phòng...</p>}

      {!loading && !error && (
        <div className="card-grid">
          {rooms.map((room) => (
            <article key={room.id} className="card room-card">
              <div className="card-body">
                <h2 className="card-title">{room.name}</h2>
                <p className="card-meta">Sức chứa: {room.capacity} người</p>
                {room.bookings && room.bookings.length > 0 ? (
                  <div className="card-slots">
                    {room.bookings.map((booking) => (
                      <p key={booking.id} className="slot-item">
                        {booking.startTime}–{booking.endTime} đã đặt
                      </p>
                    ))}
                  </div>
                ) : (
                  <p className="card-slots">Còn trống cả ngày</p>
                )}
              </div>
              <div className="card-actions">
                <button type="button" className="btn-primary" onClick={() => onBookRoom(room.id, selectedDate)}>
                  Đặt phòng này
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
