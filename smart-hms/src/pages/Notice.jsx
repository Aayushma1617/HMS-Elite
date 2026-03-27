import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Notices() {
  const [notices, setNotices] = useState([]);
  const [modal, setModal]     = useState(false);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg]         = useState(null);
  const [search, setSearch]   = useState("");
  const [form, setForm] = useState({ title:'', content:'', priority:'normal', expiry_date:'' });
  
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin' || user?.role === 'staff';

  const load = () => api.get('/notices').then(r => setNotices(r.data));
  useEffect(() => { load(); }, []);

  const notify = (text, type='success') => { setMsg({text,type}); setTimeout(()=>setMsg(null),3000); };
  const openAdd  = () => { setEditing(null); setForm({ title:'',content:'',priority:'normal',expiry_date:'' }); setModal(true); };
  const openEdit = n => { setEditing(n); setForm({ title:n.title,content:n.content,priority:n.priority,expiry_date:n.expiry_date?.split('T')[0]||'' }); setModal(true); };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      if (editing) { await api.put(`/notices/${editing.id}`, form); notify('Notice updated'); }
      else         { await api.post('/notices', form);               notify('Notice posted');  }
      setModal(false); load();
    } catch(err) { notify(err.response?.data?.error||'Error','error'); }
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this notice?')) return;
    try { await api.delete(`/notices/${id}`); notify('Notice deleted'); load(); }
    catch { notify('Error','error'); }
  };

  const priorityBadge = p => ({ low:'badge-gray', normal:'badge-blue', high:'badge-amber', urgent:'badge-red' })[p]||'badge-gray';

  return (
    <div className="inner">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Notice Board</h1>
          <p>Important announcements and updates for residents.</p>
        </div>
        {isAdmin && <button className="btn btn-primary" onClick={openAdd}>＋ Post Notice</button>}
      </div>

      {msg && <div className={`toast toast-${msg.type}`}>{msg.type==='success'?'✅':'❌'} {msg.text}</div>}

      <div className="card">
        <div className="card-header">
          <input className="search-input" placeholder="Search notices…"
            value={search} onChange={e=>setSearch(e.target.value)}
            style={{ margin: 0, width: '100%' }} />
        </div>
        
        <div style={{ padding: '24px' }}>
          {notices.length === 0 && <div className="empty-state">No notices posted yet</div>}
          <div className="notice-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px' }}>
            {notices.map(n => (
              <div key={n.id} className="card" style={{ padding: '24px', border: 'none', background: '#f8fafc', boxShadow: 'none', borderLeft: `6px solid ${n.priority === 'urgent' ? 'var(--p-danger)' : n.priority === 'high' ? 'var(--p-warning)' : 'var(--p-primary)'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                   <span className={`badge ${priorityBadge(n.priority)}`}>{n.priority}</span>
                   {isAdmin && (
                     <div style={{ display: 'flex', gap: '8px' }}>
                       <button className="btn btn-ghost btn-sm" style={{ padding: '4px 8px' }} onClick={() => openEdit(n)}>✏️</button>
                       <button className="btn btn-danger btn-sm" style={{ padding: '4px 8px' }} onClick={() => handleDelete(n.id)}>🗑</button>
                     </div>
                   )}
                </div>
                <h3 style={{ fontSize: '18px', marginBottom: '12px', color: 'var(--text-main)' }}>{n.title}</h3>
                <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: '1.6', marginBottom: '16px' }}>{n.content}</p>
                <div style={{ fontSize: '12px', color: 'var(--text-hint)', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
                   Posted: {new Date(n.created_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3>{editing ? 'Edit Notice' : 'Post New Notice'}</h3>
              <button className="close-btn" onClick={()=>setModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group full">
                    <label>Title *</label>
                    <input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required placeholder="e.g. Water supply shutdown…"/>
                  </div>
                  <div className="form-group">
                    <label>Priority</label>
                    <select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}>
                      <option value="low">Low</option>
                      <option value="normal">Normal</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Expiry Date</label>
                    <input type="date" value={form.expiry_date} onChange={e=>setForm({...form,expiry_date:e.target.value})}/>
                  </div>
                  <div className="form-group full">
                    <label>Content *</label>
                    <textarea value={form.content} onChange={e=>setForm({...form,content:e.target.value})} required placeholder="Write the announcement here…" rows="4"/>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={()=>setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editing ? 'Save Changes' : 'Post Notice'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}