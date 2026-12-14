import {useState} from 'react';
import BookingForm from './BookingForm.jsx';
import {formatDate, hasTimeOverlap} from './utils.js';

export default function RoomsScreen({rooms, bookings, loading, form, onFormChange, onBooked}) {
  const [filterBySelectedDate, setFilterBySelectedDate] = useState(false);

  const bookingsForRoom = (roomId) =>
    bookings.filter((booking) => {
      if (booking.room_id !== roomId) return false;
      if (filterBySelectedDate && form.date) return booking.date === form.date;
      return true;
    });

  const hasValidRange = Boolean(form.date && form.startTime && form.endTime && form.endTime > form.startTime);

  return (
    <section className="rooms-layout" aria-label="Danh sách phòng họp và đặt phòng">
      <div className="rooms-column">
        <div className="section-header">
          <div>
            <h2 className="section-title">Danh sách phòng họp</h2>
            <p className="section-subtitle">Chọn phòng phù hợp và xem các khung giờ đã có người đặt.</p>
          </div>
          <label className="filter-toggle">
            <input
              type="checkbox"
              checked={filterBySelectedDate}
              onChange={(event) => setFilterBySelectedDate(event.target.checked)}
            />
            <span>Chỉ xem ngày {formatDate(form.date)}</span>
          </label>
        </div>

        {loading ? (
          <div className="card empty-state">Đang tải danh sách phòng...</div>
        ) : rooms.length === 0 ? (
          <div className="card empty-state">Chưa có phòng họp nào.</div>
        ) : (
          <div className="room-list">
            {rooms.map((room) => {
              const roomBookings = bookingsForRoom(room.id);
              const isSelected = String(room.id) === String(form.roomId);
              const isBusy =
                hasValidRange &&
                bookings.some(
                  (booking) =>
                    booking.room_id === room.id &&
                    hasTimeOverlap(booking, form.date, form.startTime, form.endTime),
                );

              return (
                <article key={room.id} className={`card room-card ${isSelected ? 'room-card-selected' : ''}`}>
                  <div className="room-card-top">
                    <div>
                      <h3 className="room-name">{room.name}</h3>
                      <p className="room-capacity">Sức chứa: {room.capacity} người</p>
                    </div>
                    {hasValidRange && (
                      <span className={`badge ${isBusy ? 'badge-busy' : 'badge-free'}`}>
                        {isBusy ? 'Đã có lịch giờ này' : 'Trống giờ này'}
                      </span>
                    )}
                  </div>

                  <div className="room-schedule">
                    <div className="schedule-heading">
                      {filterBySelectedDate ? `Lịch ngày ${formatDate(form.date)}` : 'Lịch đã đặt'}
                    </div>
                    {roomBookings.length === 0 ? (
                      <p className="schedule-empty">Chưa có lịch đặt</p>
                    ) : (
                      <ul className="schedule-list">
                        {roomBookings.map((booking) => (
                          <li key={booking.id} className="schedule-item">
                            <span className="schedule-time">
                              {formatDate(booking.date)} · {booking.start_time} – {booking.end_time}
                            </span>
                            <span className="schedule-meta">
                              {booking.title} ({booking.owner})
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="room-card-actions">
                    <button
                      type="button"
                      className={`btn ${isSelected ? 'btn-selected' : 'btn-secondary'}`}
                      onClick={() => onFormChange({...form, roomId: String(room.id)})}
                    >
                      {isSelected ? 'Đang chọn để đặt' : 'Chọn phòng này'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <aside className="booking-column">
        <BookingForm rooms={rooms} form={form} onFormChange={onFormChange} onBooked={onBooked} />
      </aside>
    </section>
  );
}
