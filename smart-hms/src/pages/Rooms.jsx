import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const empty = { room_number:'', room_type:'single', floor:'1', capacity:'1', monthly_rent:'', amenities:'', status:'available' };

export default function Rooms() {
  const [rooms, setRooms]   = useState([]);
  const [modal, setModal]   = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm]     = useState(empty);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [msg, setMsg]       = useState(null);

  const { user } = useAuth();
  const isAdmin = user?.role === 'admin' || user?.role === 'staff';

  const load = () => api.get('/rooms').then(r => setRooms(r.data));
  useEffect(() => { load(); }, []);

  const notify = (text, type='success') => { setMsg({ text, type }); setTimeout(() => setMsg(null), 3000); };
  const openAdd  = () => { setEditing(null); setForm(empty); setModal(true); };
  const openEdit = r => { setEditing(r); setForm({ ...r }); setModal(true); };
  const closeModal = () => setModal(false);

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      if (editing) { await api.put(`/rooms/${editing.id}`, form); notify('Room updated'); }
      else         { await api.post('/rooms', form);              notify('Room added');   }
      closeModal(); load();
    } catch(err) { notify(err.response?.data?.error || 'Error', 'error'); }
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this room?')) return;
    try { await api.delete(`/rooms/${id}`); notify('Room deleted'); load(); }
    catch(err) { notify(err.response?.data?.error || 'Error', 'error'); }
  };

  const statusBadge = s => s==='available'?'badge-green':s==='occupied'?'badge-amber':'badge-red';
  const typeColor   = t => ({ single:'blue', double:'sky', triple:'purple', dormitory:'amber' }[t]||'gray');

  const filtered = rooms.filter(r => {
    const matchSearch = String(r.room_number).includes(search) || r.room_type.includes(search.toLowerCase());
    const matchFilter = filter === 'all' || r.status === filter;
    return matchSearch && matchFilter;
  });

  const counts = {
    all:         rooms.length,
    available:   rooms.filter(r=>r.status==='available').length,
    occupied:    rooms.filter(r=>r.status==='occupied').length,
    maintenance: rooms.filter(r=>r.status==='maintenance').length,
  };

  return (
    <div className="inner">
      <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div>
          <h1>Rooms</h1>
          <p>View room availability and inventory levels.</p>
        </div>
        {isAdmin && <button className="btn btn-primary" onClick={openAdd}>＋ Add Room</button>}
      </div>

      {msg && <div className={`toast toast-${msg.type}`}>{msg.type==='success'?'✅':'❌'} {msg.text}</div>}

      <div className="filter-tabs">
        {Object.entries(counts).map(([k,v]) => (
          <button key={k} className={`tab ${filter===k?'active':''}`} onClick={()=>setFilter(k)}>
            {k.charAt(0).toUpperCase()+k.slice(1)} ({v})
          </button>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <input className="search-input" placeholder="Search room number or type…"
            value={search} onChange={e=>setSearch(e.target.value)} style={{ width: isAdmin?'auto':'100%' }}/>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Room</th>
                <th>Type</th>
                <th>Floor</th>
                <th>Capacity</th>
                <th>Monthly Fee</th>
                <th>Status</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={isAdmin?7:6} style={{ textAlign:'center', color:'#94a3b8', padding:'2.5rem' }}>No rooms found</td></tr>
              )}
              {filtered.map(r => (
                <tr key={r.id}>
                  <td><div style={{ fontWeight: 700 }}>Room {r.room_number}</div></td>
                  <td><span className={`badge badge-${typeColor(r.room_type)}`}>{r.room_type}</span></td>
                  <td style={{ color:'var(--text-secondary)' }}>Floor {r.floor}</td>
                  <td>{r.capacity} person{r.capacity>1?'s':''}</td>
                  <td style={{ fontWeight:700 }}>Rs {Number(r.monthly_rent).toLocaleString()}</td>
                  <td><span className={`badge ${statusBadge(r.status)}`}>{r.status}</span></td>
                  {isAdmin && (
                    <td>
                      <div style={{ display:'flex', gap:'8px' }}>
                        <button className="btn btn-ghost btn-sm" onClick={()=>openEdit(r)}>✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={()=>handleDelete(r.id)}>🗑</button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&closeModal()}>
          <div className="modal">
            <div className="modal-header">
              <h3>{editing ? 'Edit Room' : 'Add New Room'}</h3>
              <button className="close-btn" onClick={closeModal}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label>Room Number *</label>
                    <input value={form.room_number} onChange={e=>setForm({...form,room_number:e.target.value})} required placeholder="e.g. 101"/>
                  </div>
                  <div className="form-group">
                    <label>Room Type *</label>
                    <select value={form.room_type} onChange={e=>setForm({...form,room_type:e.target.value})}>
                      <option value="single">Single</option>
                      <option value="double">Double</option>
                      <option value="triple">Triple</option>
                      <option value="dormitory">Dormitory</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Floor</label>
                    <input type="number" min="0" value={form.floor} onChange={e=>setForm({...form,floor:e.target.value})}/>
                  </div>
                  <div className="form-group">
                    <label>Capacity</label>
                    <input type="number" min="1" value={form.capacity} onChange={e=>setForm({...form,capacity:e.target.value})}/>
                  </div>
                  <div className="form-group">
                    <label>Monthly Rent (Rs)</label>
                    <input type="number" min="0" value={form.monthly_rent} onChange={e=>setForm({...form,monthly_rent:e.target.value})} placeholder="5000"/>
                  </div>
                  <div className="form-group">
                    <label>Status</label>
                    <select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>
                      <option value="available">Available</option>
                      <option value="occupied">Occupied</option>
                      <option value="maintenance">Maintenance</option>
                    </select>
                  </div>
                  <div className="form-group full">
                    <label>Amenities</label>
                    <input value={form.amenities||''} onChange={e=>setForm({...form,amenities:e.target.value})} placeholder="e.g. AC, WiFi, Attached Bathroom"/>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editing ? 'Save Changes' : 'Add Room'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}