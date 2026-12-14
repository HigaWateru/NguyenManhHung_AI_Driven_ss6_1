import {useState} from 'react';
import BookingForm from './BookingForm.jsx';
import RoomsScreen from './RoomsScreen.jsx';
import MyBookingsScreen from './MyBookingsScreen.jsx';

const NAV_ITEMS = [
  {id: 'book', label: 'Đặt phòng'},
  {id: 'rooms', label: 'Phòng họp'},
  {id: 'my-bookings', label: 'Lịch của tôi'},
];

export default function App() {
  const [activeTab, setActiveTab] = useState('book');
  const [prefill, setPrefill] = useState({roomId: '1', date: '2026-12-16', key: 0});

  const handleBookRoom = (roomId, date) => {
    setPrefill((prev) => ({roomId: String(roomId), date, key: prev.key + 1}));
    setActiveTab('book');
  };

  return (
    <div className="app-shell">
      <header className="top-nav-wrap">
        <div className="top-nav">
          <span className="brand-title">Đặt phòng họp</span>
          <nav className="nav-links" aria-label="Điều hướng chính">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-link ${isActive ? 'is-active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setActiveTab(item.id)}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="page-container">
        {activeTab === 'book' && (
          <section>
            <h1 className="page-title">Đặt phòng</h1>
            <BookingForm
              initialRoomId={prefill.roomId}
              initialDate={prefill.date}
              prefillKey={prefill.key}
            />
          </section>
        )}
        {activeTab === 'rooms' && <RoomsScreen onBookRoom={handleBookRoom} />}
        {activeTab === 'my-bookings' && <MyBookingsScreen />}
      </main>
    </div>
  );
}
