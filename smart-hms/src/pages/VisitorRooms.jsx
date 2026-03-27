import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function VisitorRooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [success, setSuccess] = useState('');

  useEffect(() => {
    api.get('/rooms')
      .then(res => setRooms(res.data.filter(r => r.status === 'available')))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleBook = async id => {
    if(!confirm('Are you sure you want to book this room?')) return;
    try {
      const { data } = await api.post('/rooms/book', { room_id: id });
      setSuccess(data.message);
      // We don't need to refresh rooms because the status in DB is now 'occupied'
      setRooms(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      alert(err.response?.data?.error || 'Booking failed');
    }
  };

  if (loading) return <div style={{ padding: '2rem' }}>Loading...</div>;

  return (
    <div style={{ padding: '2rem' }}>
      <h2>🏠 Available Rooms</h2>
      <p style={{ color: '#64748b' }}>Browse and book available rooms</p>

      {success && (
        <div style={{ background: '#dcfce7', border: '1px solid #86efac', color: '#166534',
          padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
          {success}
        </div>
      )}

      <div className="stats-grid" style={{ marginTop: '2rem' }}>
        {rooms.length > 0 ? rooms.map(room => (
          <div key={room.id} className="card" style={{ padding: '0' }}>
            <div style={{ height: '120px', background: 'linear-gradient(45deg, #6366f1, #818cf8)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontSize:'32px' }}>
              🏠
            </div>
            <div style={{ padding: '24px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'12px' }}>
                <h3 style={{ margin:0 }}>Room {room.room_number}</h3>
                <span className="badge badge-blue">{room.room_type}</span>
              </div>
              <div style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom:'20px' }}>
                <p>Floor: {room.floor} • Capacity: {room.capacity}</p>
                <div style={{ marginTop:'8px', display:'flex', flexWrap:'wrap', gap:'6px' }}>
                  {(room.amenities || '').split(',').map(a => <span key={a} style={{ fontSize:'10px', background:'#f1f5f9', padding:'2px 8px', borderRadius:'4px' }}>{a}</span>)}
                </div>
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:'auto' }}>
                <div style={{ fontWeight:700, fontSize:'18px', color:'var(--p-primary)' }}>Rs. {room.monthly_rent}</div>
                <button
                  onClick={() => handleBook(room.id)}
                  className="btn btn-primary btn-sm">
                  Book Now
                </button>
              </div>
            </div>
          </div>
        )) : (
          <p className="empty-state">No rooms available at the moment. Please check back later.</p>
        )}
      </div>

      {success && (
        <div style={{ position: 'fixed', bottom:'40px', left:'50%', transform:'translateX(-50%)', zIndex:2000 }}>
          <div className="card" style={{ padding:'24px', border:'2px solid var(--p-success)', boxShadow:'var(--shadow-xl)', display:'flex', flexDirection:'column', alignItems:'center', gap:'16px' }}>
            <div style={{ color:'var(--p-success)', fontSize:'20px', fontWeight:700 }}>✅ {success}</div>
            <p style={{ margin:0, fontSize:'14px' }}>Your account is now being upgraded to a resident account. To finalize, please pay the initial rent.</p>
            <button className="btn btn-success" onClick={() => window.location.href = '/pay'}>
              Proceed to Payment 💳
            </button>
          </div>
        </div>
      )}

    </div>
  );
}