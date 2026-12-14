import {useCallback, useEffect, useState} from 'react';
import {formatDateVi} from './dateUtils.js';

export default function MyBookingsScreen() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({text: '', isError: false});
  const [pendingCancel, setPendingCancel] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/bookings?owner=Nam');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Không thể tải lịch của tôi');
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      setFeedback({text: err.message || 'Không thể tải lịch của tôi', isError: true});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const confirmCancel = async () => {
    if (!pendingCancel) return;
    setSubmitting(true);
    setFeedback({text: '', isError: false});
    try {
      const response = await fetch(`/api/bookings/${pendingCancel.id}/cancel`, {
        method: 'PATCH',
      });
      const result = await response.json();
      if (!response.ok) {
        setFeedback({text: result.error || 'Không thể hủy lịch đặt phòng', isError: true});
      } else {
        setFeedback({text: result.message || 'Đã hủy lịch đặt phòng', isError: false});
        await loadBookings();
      }
    } catch {
      setFeedback({text: 'Không thể kết nối máy chủ', isError: true});
    } finally {
      setSubmitting(false);
      setPendingCancel(null);
    }
  };

  return (
    <section>
      <h1 className="page-title">Lịch của tôi</h1>

      {feedback.text && (
        <p className={`form-message ${feedback.isError ? 'is-error' : 'is-success'}`} role="status">
          {feedback.text}
        </p>
      )}

      {loading && <p className="muted-text">Đang tải lịch của bạn...</p>}

      {!loading && bookings.length === 0 && <p className="muted-text">Bạn chưa có lịch đặt phòng nào.</p>}

      {!loading && bookings.length > 0 && (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isActive = booking.status === 'active';
            return (
              <article key={booking.id} className="card booking-card">
                <div className="card-body">
                  <h2 className="card-title">{booking.title}</h2>
                  <p className="card-meta">{booking.roomName}</p>
                  <p className="card-meta">
                    {formatDateVi(booking.date)} · {booking.startTime}–{booking.endTime}
                  </p>
                  <div className="badge-row">
                    <span className={`status-badge ${isActive ? 'is-active' : 'is-cancelled'}`}>
                      {isActive ? 'Đã đặt' : 'Đã hủy'}
                    </span>
                  </div>
                </div>
                {isActive && (
                  <div className="card-actions">
                    <button type="button" className="btn-outline-danger" onClick={() => setPendingCancel(booking)}>
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {pendingCancel && (
        <div className="modal-backdrop" role="presentation">
          <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="cancel-dialog-title">
            <h2 id="cancel-dialog-title" className="modal-title">
              Xác nhận hủy lịch
            </h2>
            <p className="modal-text">
              Bạn có chắc muốn hủy lịch &ldquo;{pendingCancel.title}&rdquo; ({pendingCancel.roomName},{' '}
              {formatDateVi(pendingCancel.date)} · {pendingCancel.startTime}–{pendingCancel.endTime}) không?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                disabled={submitting}
                onClick={() => setPendingCancel(null)}
              >
                Quay lại
              </button>
              <button type="button" className="btn-primary" disabled={submitting} onClick={confirmCancel}>
                {submitting ? 'Đang hủy...' : 'Xác nhận hủy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
