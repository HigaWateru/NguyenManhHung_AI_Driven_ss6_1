import {useEffect, useState} from 'react';
import {formatDateVi} from './dateUtils.js';

const empty = {roomId: '1', owner: 'Nam', title: '', date: '2026-12-16', startTime: '09:00', endTime: '10:00'};

export default function BookingForm({initialRoomId, initialDate, prefillKey}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(() => ({
    ...empty,
    roomId: initialRoomId ? String(initialRoomId) : empty.roomId,
    date: initialDate || empty.date,
  }));
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    fetch('/api/rooms')
      .then((response) => response.json())
      .then((data) => {
        if (Array.isArray(data)) setRooms(data);
      });
  }, []);

  useEffect(() => {
    if (!prefillKey) return;
    setForm((prev) => ({
      ...prev,
      roomId: initialRoomId ? String(initialRoomId) : prev.roomId,
      date: initialDate || prev.date,
    }));
    setMessage('');
    setIsError(false);
  }, [prefillKey, initialRoomId, initialDate]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm({...form, [name]: event.target.value}),
  });

  const submit = async (event) => {
    event.preventDefault();
    setMessage('');
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (response.ok) {
        setIsError(false);
        setMessage('Đã đặt phòng');
      } else {
        setIsError(true);
        setMessage(result.error || 'Không thể đặt phòng');
      }
    } catch {
      setIsError(true);
      setMessage('Không thể kết nối máy chủ');
    }
  };

  return (
    <form className="booking-form card" onSubmit={submit}>
      <label className="form-field">
        <span>Phòng</span>
        <select {...field('roomId')}>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name}
            </option>
          ))}
        </select>
      </label>
      <label className="form-field">
        <span>Nội dung</span>
        <input {...field('title')} placeholder="Nhập nội dung cuộc họp" />
      </label>
      <label className="form-field">
        <span>Ngày</span>
        <div className="form-date-wrap">
          <span className="form-date-display">{formatDateVi(form.date)}</span>
          <input type="date" className="date-picker-native" {...field('date')} />
        </div>
      </label>
      <div className="form-time-row">
        <label className="form-field">
          <span>Từ</span>
          <input type="time" {...field('startTime')} />
        </label>
        <label className="form-field">
          <span>Đến</span>
          <input type="time" {...field('endTime')} />
        </label>
      </div>
      <button type="submit" className="btn-primary">
        Đặt phòng
      </button>
      {message && (
        <p className={`form-message ${isError ? 'is-error' : 'is-success'}`} role="status">
          {message}
        </p>
      )}
    </form>
  );
}
