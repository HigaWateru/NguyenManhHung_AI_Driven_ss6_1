import {createRoot} from 'react-dom/client';
import BookingForm from './BookingForm.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <main>
    <h1>Đặt phòng họp</h1>
    <BookingForm />
  </main>,
);
