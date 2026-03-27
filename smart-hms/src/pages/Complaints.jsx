import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Complaints() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin' || user?.role === 'staff';

  const [complaints, setComplaints] = useState([]);
  const [residents,  setResidents]  = useState([]);
  const [modal, setModal]           = useState(false);
  const [responseModal, setResponseModal] = useState(null);
  const [search, setSearch]         = useState('');
  const [filter, setFilter]         = useState('all');
  const [msg, setMsg]               = useState(null);

  const [form, setForm] = useState({ 
    resident_id: isAdmin ? '' : user?.id, 
    category: 'maintenance', 
    subject: '', 
    description: '' 
  });

  const [adminResponse, setAdminResponse] = useState({ status: 'in_progress', admin_response: '' });

  const load = () => {
    api.get('/complaints').then(r => {
      // If resident, only show their own complaints
      if (!isAdmin) {
        setComplaints(r.data.filter(c => c.resident_id === user.id));
      } else {
        setComplaints(r.data);
      }
    });
    if (isAdmin) {
      api.get('/residents').then(r => setResidents(r.data.filter(res => res.status === 'active')));
    }
  };

  useEffect(() => { load(); }, []);

  const notify = (text, type = 'success') => { setMsg({ text, type }); setTimeout(() => setMsg(null), 3000); };

  const handleAdd = async e => {
    e.preventDefault();
    try {
      // Ensure the correct resident ID is sent
      const payload = { ...form, resident_id: isAdmin ? form.resident_id : user.id };
      await api.post('/complaints', payload);
      notify('Complaint filed successfully');
      setModal(false);
      setForm({ resident_id: isAdmin ? '' : user?.id, category: 'maintenance', subject: '', description: '' });
      load();
    } catch (err) {
      notify(err.response?.data?.error || 'Error filing complaint', 'error');
    }
  };

  const handleUpdateStatus = async e => {
    e.preventDefault();
    try {
      await api.put(`/complaints/${responseModal.id}/status`, adminResponse);
      notify('Status updated');
      setResponseModal(null);
      load();
    } catch { notify('Error updating status', 'error'); }
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this complaint?')) return;
    try { await api.delete(`/complaints/${id}`); notify('Complaint deleted'); load(); }
    catch { notify('Error deleting complaint', 'error'); }
  };

  const statusBadge = s => ({ open: 'badge-red', in_progress: 'badge-amber', resolved: 'badge-green', closed: 'badge-gray' })[s] || 'badge-gray';
  const catBadge = c => ({ maintenance: 'badge-blue', noise: 'badge-red', cleanliness: 'badge-green', security: 'badge-purple', food: 'badge-amber', other: 'badge-gray' })[c] || 'badge-gray';

  const filtered = complaints.filter(c => {
    const q = search.toLowerCase();
    const matchSearch = (c.resident_name || '').toLowerCase().includes(q) || (c.subject || '').toLowerCase().includes(q);
    const matchFilter = filter === 'all' || c.status === filter;
    return matchSearch && matchFilter;
  });

  return (
    <div className="inner">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>{isAdmin ? 'Manage Complaints' : 'My Complaints'}</h1>
          <p>{isAdmin ? 'Track and resolve resident issues.' : 'File and track your complaints.'}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal(true)}>＋ File Complaint</button>
      </div>

      {msg && <div className={`toast toast-${msg.type}`}>{msg.type === 'success' ? '✅' : '❌'} {msg.text}</div>}

      <div className="card">
        <div className="card-header">
          <input className="search-input" placeholder="Search by subject…"
            value={search} onChange={e => setSearch(e.target.value)} style={{ width: isAdmin ? '320px' : '100%', margin: 0 }} />

          {isAdmin && (
            <div className="filter-tabs" style={{ margin: 0, marginLeft: '12px' }}>
              {['all', 'open', 'in_progress', 'resolved', 'closed'].map(f => (
                <button key={f} className={`tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
                  {f.replace('_', ' ')}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {isAdmin && <th>Resident</th>}
                <th>Category</th>
                <th>Subject</th>
                <th>Filed On</th>
                <th>Status</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && <tr><td colSpan={isAdmin ? 6 : 4} className="empty-state">No complaints yet</td></tr>}
              {filtered.map(c => (
                <tr key={c.id}>
                  {isAdmin && (
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div className="avatar">{(c.resident_name || '?')[0].toUpperCase()}</div>
                        <div style={{ fontWeight: 600 }}>{c.resident_name}</div>
                      </div>
                    </td>
                  )}
                  <td><span className={`badge ${catBadge(c.category)}`}>{c.category}</span></td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{c.subject}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{c.description}</div>
                    {c.admin_response && (
                      <div style={{ marginTop: '8px', padding: '8px', background: '#f8fafc', borderRadius: '8px', borderLeft: '3px solid var(--p-primary)', fontSize: '13px' }}>
                        <strong>Admin:</strong> {c.admin_response}
                      </div>
                    )}
                  </td>
                  <td style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(c.created_at).toLocaleDateString()}</td>
                  <td><span className={`badge ${statusBadge(c.status)}`}>{c.status.replace('_', ' ')}</span></td>
                  {isAdmin && (
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn btn-ghost btn-sm"
                          onClick={() => { setResponseModal(c); setAdminResponse({ status: c.status, admin_response: c.admin_response || '' }); }}>
                          💬 Respond
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.id)}>🗑</button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* File Complaint Modal */}
      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3>File a Complaint</h3>
              <button className="close-btn" onClick={() => setModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAdd}>
              <div className="modal-body">
                <div className="form-grid">
                  {isAdmin ? (
                    <div className="form-group full">
                      <label>Resident *</label>
                      <select value={form.resident_id} onChange={e => setForm({ ...form, resident_id: e.target.value })} required>
                        <option value="">— Select Resident —</option>
                        {residents.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                      </select>
                    </div>
                  ) : (
                    <div className="form-group full">
                      <label>Reporting as</label>
                      <input value={user?.name || 'Loading...'} disabled style={{ background: '#f8fafc', color: '#94a3b8' }} />
                    </div>
                  )}
                  <div className="form-group">
                    <label>Category</label>
                    <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                      {['maintenance', 'noise', 'cleanliness', 'security', 'food', 'other'].map(c => (
                        <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Subject *</label>
                    <input value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} required placeholder="Brief summary…" />
                  </div>
                  <div className="form-group full">
                    <label>Description *</label>
                    <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required placeholder="Describe the issue in detail…" rows="3" />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">File Complaint</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin Response Modal */}
      {responseModal && isAdmin && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setResponseModal(null)}>
          <div className="modal">
            <div className="modal-header">
              <h3>Respond to Complaint</h3>
              <button className="close-btn" onClick={() => setResponseModal(null)}>✕</button>
            </div>
            <form onSubmit={handleUpdateStatus}>
              <div className="modal-body">
                <div style={{ background: '#f5f3ff', borderRadius: '12px', padding: '16px', marginBottom: '20px' }}>
                  <div style={{ fontWeight: 700, marginBottom: '4px', color: '#4338ca' }}>{responseModal.subject}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: 1.6 }}>{responseModal.description}</div>
                  <div style={{ marginTop: '10px', color: 'var(--text-muted)', fontSize: '11px', fontWeight: 600 }}>BY {responseModal.resident_name.toUpperCase()}</div>
                </div>
                <div className="form-grid">
                  <div className="form-group full">
                    <label>Update Status</label>
                    <select value={adminResponse.status} onChange={e => setAdminResponse({ ...adminResponse, status: e.target.value })}>
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                  <div className="form-group full">
                    <label>Admin Response</label>
                    <textarea value={adminResponse.admin_response}
                      onChange={e => setAdminResponse({ ...adminResponse, admin_response: e.target.value })}
                      placeholder="Write your response to the resident…" rows="3" />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setResponseModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Update Status</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}