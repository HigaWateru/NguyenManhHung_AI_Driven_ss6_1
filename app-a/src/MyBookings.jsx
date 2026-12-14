import {useState} from 'react';
import {formatDate} from './utils.js';

export default function MyBookings({bookings, loading, currentUser, onCancelled, onGoToRooms}) {
  const [confirmingId, setConfirmingId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const handleCancel = async (booking) => {
    setCancellingId(booking.id);
    setFeedback(null);

    try {
      const response = await fetch(`/api/bookings/${booking.id}`, {method: 'DELETE'});
      const result = await response.json();

      if (response.ok) {
        setConfirmingId(null);
        setFeedback({type: 'success', text: `Đã hủy lịch "${booking.title}"`});
        await onCancelled();
      } else {
        setFeedback({type: 'error', text: result.error || 'Không thể hủy lịch'});
      }
    } catch {
      setFeedback({type: 'error', text: 'Lỗi kết nối máy chủ'});
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <section className="my-bookings-section" aria-label="Lịch của tôi">
      <div className="section-header">
        <div>
          <h2 className="section-title">Lịch của tôi</h2>
          <p className="section-subtitle">
            {currentUser
              ? `Đang hiển thị ${bookings.length} lịch đã đặt của ${currentUser}.`
              : 'Nhập tên người dùng ở thanh trên để xem lịch đã đặt.'}
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onGoToRooms}>
          + Đặt phòng mới
        </button>
      </div>

      {feedback && (
        <p className={`feedback ${feedback.type === 'success' ? 'feedback-success' : 'feedback-error'}`} role="status">
          {feedback.text}
        </p>
      )}

      {loading ? (
        <div className="card empty-state">Đang tải lịch đã đặt...</div>
      ) : bookings.length === 0 ? (
        <div className="card empty-state">
          <p>Bạn chưa có lịch đặt phòng nào.</p>
          <button type="button" className="btn btn-primary" onClick={onGoToRooms}>
            Xem phòng họp
          </button>
        </div>
      ) : (
        <div className="booking-list">
          {bookings.map((booking) => {
            const isConfirming = confirmingId === booking.id;
            const isCancelling = cancellingId === booking.id;

            return (
              <article key={booking.id} className="card booking-item">
                <div className="booking-info">
                  <div className="booking-top">
                    <h3 className="booking-title">{booking.title}</h3>
                    <span className="badge badge-room">
                      {booking.room_name} · {booking.room_capacity} người
                    </span>
                  </div>
                  <div className="booking-details">
                    <span>Ngày: {formatDate(booking.date)}</span>
                    <span>
                      Giờ: {booking.start_time} – {booking.end_time}
                    </span>
                    <span>Người đặt: {booking.owner}</span>
                  </div>
                </div>

                <div className="booking-actions">
                  {isConfirming ? (
                    <div className="confirm-group">
                      <span className="confirm-text">Hủy lịch này?</span>
                      <button
                        type="button"
                        className="btn btn-danger"
                        disabled={isCancelling}
                        onClick={() => handleCancel(booking)}
                      >
                        {isCancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        disabled={isCancelling}
                        onClick={() => setConfirmingId(null)}
                      >
                        Giữ lại
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-danger-outline"
                      onClick={() => {
                        setFeedback(null);
                        setConfirmingId(booking.id);
                      }}
                    >
                      Hủy lịch
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
