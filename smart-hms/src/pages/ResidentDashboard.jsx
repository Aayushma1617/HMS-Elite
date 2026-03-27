import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function ResidentDashboard() {
  const { user } = useAuth();
  const [room, setRoom] = useState(null);
  const [payments, setPayments] = useState([]);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [passForm, setPassForm] = useState({ oldPassword: '', newPassword: '' });
  const [passMsg, setPassMsg] = useState(null);
  const [passLoading, setPassLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch room info (optional - might 404 if no room assigned)
        api.get('/residents/my-room')
          .then(res => setRoom(res.data))
          .catch(err => console.log('Room not assigned yet'));

        // Fetch payments
        api.get('/payments/my-payments')
          .then(res => setPayments(res.data))
          .catch(err => console.error('Payments fetch error:', err));

        // Fetch notices
        api.get('/notices')
          .then(res => setNotices(res.data))
          .catch(err => console.error('Notices fetch error:', err));

      } catch (err) {
        console.error('Data fetching error:', err);
      } finally {
        setTimeout(() => setLoading(false), 300); // Small delay for smoothness
      }
    };
    fetchData();
  }, []);

  const handleEsewa = async (payment) => {
    try {
      const res = await api.post('/esewa/initiate', {
        amount: payment.amount,
        payment_id: payment.id
      });

      const data = res.data;
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = "https://rc-epay.esewa.com.np/api/epay/main/v2/form";

      Object.entries(data).forEach(([key, value]) => {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = key;
        input.value = value;
        form.appendChild(input);
      });

      document.body.appendChild(form);
      form.submit();
    } catch (err) {
      alert('eSewa payment failed ❌');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPassLoading(true);
    setPassMsg(null);
    try {
      await api.put('/auth/change-password', passForm);
      setPassMsg({ text: 'Password changed successfully! ✅', type: 'success' });
      setPassForm({ oldPassword: '', newPassword: '' });
    } catch (err) {
      setPassMsg({ text: err.response?.data?.error || 'Failed to change password ❌', type: 'error' });
    } finally {
      setPassLoading(false);
    }
  };

  if (loading) return <div className="inner"><div className="empty-state">Loading your dashboard…</div></div>;

  return (
    <div className="inner">
      <div className="page-header">
        <h1>Welcome, {user?.name} 👋</h1>
        <p>Here's an overview of your stay at the hostel.</p>
      </div>

      <div className="dashboard-bottom" style={{ gridTemplateColumns: '1.2fr 1fr' }}>
        <div style={{ display:'flex', flexDirection:'column', gap:'20px' }}>
          {/* Room Info */}
          <div className="card">
            <div className="card-header"><h3>🏠 My Room</h3></div>
            <div style={{ padding: '24px' }}>
              {room ? (
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
                  <div className="stat-info">
                    <div className="label">Room Number</div>
                    <div className="value" style={{ fontSize:'24px' }}>{room.room_number}</div>
                  </div>
                  <div className="stat-info">
                    <div className="label">Room Type</div>
                    <div className="value">{room.room_type}</div>
                  </div>
                  <div className="stat-info">
                    <div className="label">Floor</div>
                    <div className="value">{room.floor}</div>
                  </div>
                  <div className="stat-info">
                    <div className="label">Amenities</div>
                    <div className="value" style={{ fontSize:'13px', color:'var(--text-secondary)' }}>{room.amenities || 'Standard facilities'}</div>
                  </div>
                </div>
              ) : (
                <div className="empty-state" style={{ padding: '20px' }}>No room assigned yet. Contact admin.</div>
              )}
            </div>
          </div>

          {/* Recent Payments */}
          <div className="card">
            <div className="card-header"><h3>💰 Recent Payments</h3></div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Amount</th><th>Type</th><th>Status</th><th>Date</th><th style={{ textAlign:'right' }}>Action</th></tr>
                </thead>
                <tbody>
                  {payments.length === 0 && (
                    <tr><td colSpan="3" className="empty-state">No payments found</td></tr>
                  )}
                  {payments.slice(0, 5).map(p => (
                    <tr key={p.id}>
                      <td style={{ fontWeight: 700 }}>Rs {Number(p.amount).toLocaleString()}</td>
                      <td><span className="badge badge-gray">{p.payment_type}</span></td>
                      <td>
                        <span className={`badge ${p.status==='paid' ? 'badge-paid' : 'badge-pending'}`}>
                          {p.status}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontSize:'12px' }}>{new Date(p.created_at).toLocaleDateString()}</td>
                      <td style={{ textAlign:'right' }}>
                        {p.status === 'pending' && (
                          <button 
                            className="btn btn-primary btn-sm" 
                            style={{ background: 'var(--p-mint-dark)', color: '#fff', padding: '2px 8px' }}
                            onClick={() => handleEsewa(p)}
                          >
                            Pay
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Recent Notices */}
        <div className="card">
          <div className="card-header"><h3>📋 Recent Notices</h3></div>
          <div style={{ padding: '0 20px 20px' }}>
            {notices.length === 0 && <div className="empty-state">No notices yet.</div>}
            <div className="notice-list">
              {notices.slice(0, 4).map(n => (
                <div key={n.id} className="notice-card" style={{ borderLeftWidth: '2px', padding: '16px' }}>
                   <span className={`badge ${n.priority==='urgent'?'badge-red':n.priority==='high'?'badge-amber':'badge-blue'}`} 
                         style={{ marginBottom: '8px' }}>{n.priority}</span>
                  <div style={{ fontWeight: 700, marginBottom: '4px' }}>{n.title}</div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: 1.5 }}>{n.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Change Password */}
        <div className="card">
          <div className="card-header"><h3>🔐 Change Password</h3></div>
          <div style={{ padding: '24px' }}>
            {passMsg && (
              <div className={`alert-${passMsg.type === 'success' ? 'success' : 'error'}`} style={{ marginBottom: '16px', padding: '10px', borderRadius: '8px', fontSize: '13px' }}>
                {passMsg.text}
              </div>
            )}
            <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group">
                <label>Current Password</label>
                <input 
                  type="password" 
                  value={passForm.oldPassword} 
                  onChange={e => setPassForm({ ...passForm, oldPassword: e.target.value })}
                  placeholder="Enter current password"
                  required
                />
              </div>
              <div className="form-group">
                <label>New Password</label>
                <input 
                  type="password" 
                  value={passForm.newPassword} 
                  onChange={e => setPassForm({ ...passForm, newPassword: e.target.value })}
                  placeholder="Enter new password"
                  required
                />
              </div>
              <button className="btn btn-primary" type="submit" disabled={passLoading} style={{ marginTop: '8px' }}>
                {passLoading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}