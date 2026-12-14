import {useCallback, useEffect, useMemo, useState} from 'react';
import MyBookings from './MyBookings.jsx';
import RoomsScreen from './RoomsScreen.jsx';

const INITIAL_FORM = {
  roomId: '1',
  owner: 'Nam',
  title: '',
  date: '2026-12-16',
  startTime: '09:00',
  endTime: '10:00',
};

export default function App() {
  const [activeTab, setActiveTab] = useState('rooms');
  const [currentUser, setCurrentUser] = useState('Nam');
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState(INITIAL_FORM);

  const loadData = useCallback(async () => {
    setLoadError('');
    try {
      const [roomsRes, bookingsRes] = await Promise.all([fetch('/api/rooms'), fetch('/api/bookings')]);
      if (!roomsRes.ok || !bookingsRes.ok) {
        throw new Error('Không thể tải dữ liệu');
      }
      const [roomsData, bookingsData] = await Promise.all([roomsRes.json(), bookingsRes.json()]);
      setRooms(roomsData);
      setBookings(bookingsData);
      setForm((prev) => {
        if (roomsData.length > 0 && !roomsData.some((room) => String(room.id) === String(prev.roomId))) {
          return {...prev, roomId: String(roomsData[0].id)};
        }
        return prev;
      });
    } catch {
      setLoadError('Không thể kết nối máy chủ để tải dữ liệu phòng họp.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleUserChange = (nextUser) => {
    setCurrentUser(nextUser);
    setForm((prev) => ({...prev, owner: nextUser}));
  };

  const myBookings = useMemo(() => {
    const normalized = currentUser.trim().toLowerCase();
    if (!normalized) return [];
    return bookings.filter((booking) => booking.owner.trim().toLowerCase() === normalized);
  }, [bookings, currentUser]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-top">
          <div>
            <h1 className="app-title">Đặt phòng họp</h1>
            <p className="app-subtitle">Xem phòng trống, đặt lịch và quản lý lịch họp cá nhân</p>
          </div>
          <label className="user-switcher">
            <span>Người dùng</span>
            <input
              type="text"
              list="user-suggestions"
              value={currentUser}
              onChange={(event) => handleUserChange(event.target.value)}
              placeholder="Nhập tên..."
            />
            <datalist id="user-suggestions">
              <option value="Nam" />
              <option value="Hà" />
            </datalist>
          </label>
        </div>

        <nav className="tabs" aria-label="Điều hướng màn hình">
          <button
            type="button"
            className={`tab-button ${activeTab === 'rooms' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('rooms')}
          >
            Phòng họp
          </button>
          <button
            type="button"
            className={`tab-button ${activeTab === 'my-bookings' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('my-bookings')}
          >
            Lịch của tôi
            <span className="tab-count">{myBookings.length}</span>
          </button>
        </nav>
      </header>

      <main className="app-main">
        {loadError && (
          <div className="feedback feedback-error" role="alert">
            {loadError}
          </div>
        )}

        {activeTab === 'rooms' ? (
          <RoomsScreen
            rooms={rooms}
            bookings={bookings}
            loading={loading}
            form={form}
            onFormChange={(nextForm) => {
              setForm(nextForm);
              if (nextForm.owner !== currentUser) {
                setCurrentUser(nextForm.owner);
              }
            }}
            onBooked={loadData}
          />
        ) : (
          <MyBookings
            bookings={myBookings}
            loading={loading}
            currentUser={currentUser.trim()}
            onCancelled={loadData}
            onGoToRooms={() => setActiveTab('rooms')}
          />
        )}
      </main>
    </div>
  );
}
