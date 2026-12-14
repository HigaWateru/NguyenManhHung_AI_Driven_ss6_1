import {useState} from 'react';

export default function BookingForm({rooms, form, onFormChange, onBooked}) {
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => {
      if (feedback) setFeedback(null);
      onFormChange({...form, [name]: event.target.value});
    },
  });

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(form),
      });
      const result = await response.json();

      if (response.ok) {
        setFeedback({type: 'success', text: 'Đã đặt phòng'});
        onFormChange({...form, title: ''});
        await onBooked();
      } else {
        setFeedback({type: 'error', text: result.error || 'Không thể đặt phòng'});
      }
    } catch {
      setFeedback({type: 'error', text: 'Lỗi kết nối máy chủ'});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="booking-form card" onSubmit={submit}>
      <h2 className="section-title">Đặt phòng</h2>

      <label className="form-field">
        <span>Phòng</span>
        <select {...field('roomId')}>
          {rooms.map((room) => (
            <option key={room.id} value={String(room.id)}>
              {room.name} ({room.capacity} người)
            </option>
          ))}
        </select>
      </label>

      <label className="form-field">
        <span>Người đặt</span>
        <input type="text" placeholder="Nhập tên người đặt" required {...field('owner')} />
      </label>

      <label className="form-field">
        <span>Nội dung</span>
        <input type="text" placeholder="VD: Họp nhóm tuần" required {...field('title')} />
      </label>

      <label className="form-field">
        <span>Ngày</span>
        <input type="date" required {...field('date')} />
      </label>

      <div className="time-row">
        <label className="form-field">
          <span>Từ</span>
          <input type="time" required {...field('startTime')} />
        </label>
        <label className="form-field">
          <span>Đến</span>
          <input type="time" required {...field('endTime')} />
        </label>
      </div>

      <button className="btn btn-primary" type="submit" disabled={submitting || rooms.length === 0}>
        {submitting ? 'Đang đặt...' : 'Đặt phòng'}
      </button>

      {feedback && (
        <p className={`feedback ${feedback.type === 'success' ? 'feedback-success' : 'feedback-error'}`} role="status">
          {feedback.text}
        </p>
      )}
    </form>
  );
}
