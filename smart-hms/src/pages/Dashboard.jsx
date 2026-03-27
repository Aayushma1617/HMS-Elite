import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function Dashboard() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/dashboard').then(r => { setData(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div>Loading dashboard…</div>;
  if (!data)   return <div>Failed to load dashboard. Is the backend running?</div>;

  const { stats, recent_residents, recent_payments } = data;

  const statCards = [
    { label: 'Total Residents', value: stats.total_residents, icon: '👤', cls: 'blue', to: '/residents' },
    { label: 'Total Rooms',     value: stats.total_rooms,     icon: '🏠', cls: 'green', to: '/rooms'  },
    { label: 'Available Rooms', value: stats.available_rooms, icon: '✅', cls: 'sky', to: '/rooms'    },
    { label: 'Occupied Rooms',  value: stats.occupied_rooms,  icon: '🔑', cls: 'amber', to: '/rooms'  },
    { label: 'Pending Dues',    value: stats.pending_payments,icon: '⏳', cls: 'red', to: '/payments'    },
    { label: 'Fees Collected',  value: `Rs ${Number(stats.total_collected).toLocaleString()}`, icon: '💰', cls: 'green', to: '/payments' },
    { label: 'Open Complaints', value: stats.open_complaints, icon: '📢', cls: 'purple', to: '/complaints' },
    { label: 'Notices Posted',  value: stats.total_notices,   icon: '📋', cls: 'blue', to: '/notices'   },
  ];

  return (
    <div className="inner">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Welcome back! Here's what's happening at the hostel today.</p>
      </div>

      <div className="stats-grid">
        {statCards.map((s, i) => (
          <div 
            className="stat-card" 
            key={i} 
            style={{ cursor: 'pointer' }}
            onClick={() => s.to && navigate(s.to)}
          >
            <div className={`stat-icon ${s.cls}`}>{s.icon}</div>
            <div className="stat-info">
              <div className="label">{s.label}</div>
              <div className="value">{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-bottom">
        {/* Recent Residents */}
        <div className="dash-panel">
          <h3>Recent Residents</h3>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Email</th><th>Joined</th></tr></thead>
              <tbody>
                {recent_residents.length === 0 && (
                  <tr><td colSpan="3" className="empty-state">No residents yet</td></tr>
                )}
                {recent_residents.map(r => (
                  <tr key={r.id}>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                        <div className="avatar">{r.name[0].toUpperCase()}</div>
                        <div style={{ fontWeight:600 }}>{r.name}</div>
                      </div>
                    </td>
                    <td style={{ color:'var(--text-secondary)' }}>{r.email}</td>
                    <td style={{ color:'var(--text-muted)', fontSize:'12px' }}>{new Date(r.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Payments */}
        <div className="dash-panel">
          <h3>Recent Payments</h3>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Resident</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                {recent_payments.length === 0 && (
                  <tr><td colSpan="3" className="empty-state">No payments yet</td></tr>
                )}
                {recent_payments.map((p, i) => (
                  <tr key={i}>
                    <td>
                      <div style={{ fontWeight:500 }}>{p.resident_name}</div>
                    </td>
                    <td style={{ fontWeight:700 }}>Rs {Number(p.amount).toLocaleString()}</td>
                    <td>
                      <span className={`badge ${p.status==='paid' ? 'badge-paid' : 'badge-pending'}`}>
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}