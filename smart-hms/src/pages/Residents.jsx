import React, { useEffect, useState } from 'react';
import api from '../services/api';

const empty = { name:'', email:'', phone:'', room_id:'', check_in_date:'', emergency_contact:'', address:'', status:'active' };

export default function Residents() {
  const [residents, setResidents] = useState([]);
  const [rooms, setRooms]         = useState([]);
  const [modal, setModal]         = useState(false);
  const [editing, setEditing]     = useState(null);
  const [form, setForm]           = useState(empty);
  const [search, setSearch]       = useState('');
  const [msg, setMsg]             = useState(null);
  const [files, setFiles]         = useState({});

  const load = () => {
    api.get('/residents').then(r => setResidents(r.data));
    api.get('/rooms/available').then(r => setRooms(r.data));
  };

  useEffect(() => { load(); }, []);

  const notify = (text, type='success') => { setMsg({ text, type }); setTimeout(() => setMsg(null), 3000); };

  const openAdd  = () => { setEditing(null); setForm(empty); setFiles({}); setModal(true); };
  const openEdit = r => { setEditing(r); setForm({ ...r, room_id: r.room_id||'' }); setFiles({}); setModal(true); };
  const closeModal = () => setModal(false);

  const handleSubmit = async e => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k,v]) => fd.append(k, v||''));
    if (files.photo)    fd.append('photo',    files.photo);
    if (files.id_proof) fd.append('id_proof', files.id_proof);
    try {
      if (editing) {
        await api.put(`/residents/${editing.id}`, fd, { headers:{'Content-Type':'multipart/form-data'} });
        notify('Resident updated');
      } else {
        await api.post('/residents', fd, { headers:{'Content-Type':'multipart/form-data'} });
        notify('Resident added');
      }
      closeModal(); load();
    } catch(err) { notify(err.response?.data?.error || 'Error', 'error'); }
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this resident?')) return;
    try { await api.delete(`/residents/${id}`); notify('Resident deleted'); load(); }
    catch(err) { notify(err.response?.data?.error || 'Error', 'error'); }
  };

  const filtered = residents.filter(r =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.email.toLowerCase().includes(search.toLowerCase()) ||
    (r.phone||'').includes(search)
  );

  const statusBadge = s => s==='active' ? 'badge-green' : s==='checked_out' ? 'badge-gray' : 'badge-red';

  return (
    <div className="inner">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Residents</h1>
          <p>Manage all hostel residents — add, edit, check-out and view documents.</p>
        </div>
        <button className="btn btn-primary" style={{ padding: '12px 24px' }} onClick={openAdd}>
          ＋ New Resident
        </button>
      </div>

      {msg && (
        <div className={`toast toast-${msg.type}`}>
          {msg.type==='success'?'✅':'❌'} {msg.text}
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <input className="search-input" placeholder="Search by name, email or phone…"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Resident</th><th>Phone</th><th>Room</th><th>Check-in</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan="6" className="empty-state">
                  {search ? 'No results found' : 'No residents added yet'}
                </td></tr>
              )}
              {filtered.map(r => (
                <tr key={r.id}>
                  <td>
                    <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                      <div className="avatar">{r.name[0].toUpperCase()}</div>
                      <div>
                        <div style={{ fontWeight:600 }}>{r.name}</div>
                        <div style={{ fontSize:'12px', color:'var(--text-secondary)' }}>{r.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>{r.phone}</td>
                  <td>{r.room_number ? <span className="badge badge-blue">Room {r.room_number}</span> : <span style={{color:'var(--text-hint)'}}>—</span>}</td>
                  <td style={{ fontSize:'12px', color:'var(--text-secondary)' }}>{r.check_in_date ? new Date(r.check_in_date).toLocaleDateString() : '—'}</td>
                  <td><span className={`badge ${statusBadge(r.status)}`}>{r.status}</span></td>
                  <td>
                    <div style={{ display:'flex', gap:'8px' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(r)}>✏️ Edit</button>
                      <button className="btn btn-danger btn-sm"  onClick={() => handleDelete(r.id)}>🗑</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && closeModal()}>
          <div className="modal">
            <div className="modal-header">
              <h3>{editing ? 'Edit Resident' : 'Add New Resident'}</h3>
              <button className="close-btn" onClick={closeModal}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required placeholder="e.g. Aayush Sharma"/>
                  </div>
                  <div className="form-group">
                    <label>Email *</label>
                    <input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required placeholder="email@example.com"/>
                  </div>
                  <div className="form-group">
                    <label>Phone *</label>
                    <input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} required placeholder="98XXXXXXXX"/>
                  </div>
                  <div className="form-group">
                    <label>Assign Room</label>
                    <select value={form.room_id} onChange={e=>setForm({...form,room_id:e.target.value})}>
                      <option value="">— No Room —</option>
                      {rooms.map(r=><option key={r.id} value={r.id}>Room {r.room_number} ({r.room_type}) - Rs {r.monthly_rent}</option>)}
                      {editing?.room_id && !rooms.find(r=>r.id===editing.room_id) && (
                        <option value={editing.room_id}>Room {editing.room_number} (current)</option>
                      )}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Check-in Date</label>
                    <input type="date" value={form.check_in_date?.split('T')[0]||''} onChange={e=>setForm({...form,check_in_date:e.target.value})}/>
                  </div>
                  <div className="form-group">
                    <label>Emergency Contact</label>
                    <input value={form.emergency_contact||''} onChange={e=>setForm({...form,emergency_contact:e.target.value})} placeholder="Name - Phone"/>
                  </div>
                  {editing && (
                    <div className="form-group">
                      <label>Status</label>
                      <select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>
                        <option value="active">Active</option>
                        <option value="checked_out">Checked Out</option>
                        <option value="suspended">Suspended</option>
                      </select>
                    </div>
                  )}
                  <div className="form-group full">
                    <label>Address</label>
                    <textarea value={form.address||''} onChange={e=>setForm({...form,address:e.target.value})} placeholder="Full address…" rows="2"/>
                  </div>
                  <div className="form-group">
                    <label>Photo (max 5MB)</label>
                    <input type="file" accept="image/*" onChange={e=>setFiles({...files,photo:e.target.files[0]})}/>
                  </div>
                  <div className="form-group">
                    <label>ID Proof (max 5MB)</label>
                    <input type="file" accept="image/*,.pdf" onChange={e=>setFiles({...files,id_proof:e.target.files[0]})}/>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editing ? 'Save Changes' : 'Add Resident'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
