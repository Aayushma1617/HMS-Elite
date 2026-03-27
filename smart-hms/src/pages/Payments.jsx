import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function Payments() {
  const [payments,  setPayments]  = useState([]);
  const [residents, setResidents] = useState([]);
  const [modal, setModal]         = useState(false);
  const [search, setSearch]       = useState('');
  const [filter, setFilter]       = useState('all');
  const [msg, setMsg]             = useState(null);

  const [form, setForm] = useState({
    resident_id:'', amount:'', payment_type:'rent',
    payment_method:'cash', due_date:'', description:''
  });

  const load = () => {
    api.get('/payments').then(r => setPayments(r.data));
    api.get('/residents').then(r => setResidents(r.data.filter(r=>r.status==='active')));
  };

  useEffect(() => { load(); }, []);

  const notify = (text, type='success') => {
    setMsg({ text, type });
    setTimeout(()=>setMsg(null), 3000);
  };

  const handleAdd = async e => {
    e.preventDefault();
    try {
      await api.post('/payments', form);
      notify('Payment record created');
      setModal(false);
      load();
    } catch(err) {
      notify(err.response?.data?.error||'Error', 'error');
    }
  };

  const statusBadge = s => s==='paid'?'badge-green':s==='pending'?'badge-amber':'badge-red';
  const typeBadge   = t => ({
    rent:'badge-blue', deposit:'badge-purple',
    utility:'badge-sky', fine:'badge-red', other:'badge-gray'
  }[t]||'badge-gray');

  const filtered = payments.filter(p => {
    const q = search.toLowerCase();
    const matchSearch = (p.resident_name||'').toLowerCase().includes(q) || (p.room_number||'').includes(q);
    const matchFilter = filter==='all' || p.status===filter;
    return matchSearch && matchFilter;
  });

  const totalCollected = payments.filter(p=>p.status==='paid').reduce((s,p)=>s+Number(p.amount),0);
  const totalPending   = payments.filter(p=>p.status==='pending').reduce((s,p)=>s+Number(p.amount),0);

  return (
    <div className="inner">
      <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div>
          <h1>Payments & Fees</h1>
          <p>Track rent, deposits, utilities and dues for all residents.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal(true)}>
          + Add Payment Record
        </button>
      </div>

      {msg && (
        <div className={`toast toast-${msg.type}`}>
          {msg.type==='success'?'✅':'❌'} {msg.text}
        </div>
      )}

      {/* STATS */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon green">💰</div>
          <div className="stat-info">
            <div className="label">Total Collected</div>
            <div className="value">Rs {totalCollected.toLocaleString()}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon amber">⏳</div>
          <div className="stat-info">
            <div className="label">Pending Dues</div>
            <div className="value">Rs {totalPending.toLocaleString()}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon blue">📄</div>
          <div className="stat-info">
            <div className="label">Total Records</div>
            <div className="value">{payments.length}</div>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="card">
        <div className="card-header">
          <input
            className="search-input"
            placeholder="Search resident or room…"
            value={search}
            onChange={e=>setSearch(e.target.value)}
          />

          <div className="filter-tabs" style={{ marginLeft: '12px' }}>
            {['all','pending','paid','overdue'].map(f=>(
              <button key={f}
                className={`tab ${filter===f?'active':''}`}
                onClick={()=>setFilter(f)}>
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Resident</th>
                <th>Room</th>
                <th>Amount</th>
                <th>Type</th>
                <th>Method</th>
                <th>Due Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {filtered.length===0 && (
                <tr>
                  <td colSpan="7" style={{ textAlign:'center', padding:'2rem' }}>
                    No payment records found
                  </td>
                </tr>
              )}

              {filtered.map(p => (
                <tr key={p.id}>
                  <td>{p.resident_name}</td>
                  <td>{p.room_number ? `Room ${p.room_number}` : '—'}</td>
                  <td>Rs {Number(p.amount).toLocaleString()}</td>
                  <td><span className={`badge ${typeBadge(p.payment_type)}`}>{p.payment_type}</span></td>
                  <td>{p.payment_method||'—'}</td>
                  <td>{p.due_date ? new Date(p.due_date).toLocaleDateString() : '—'}</td>
                  <td><span className={`badge ${statusBadge(p.status)}`}>{p.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL FOR ADDING PAYMENT */}
      {modal && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3>Add Payment Record</h3>
              <button className="close-btn" onClick={() => setModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAdd}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group full">
                    <label>Resident *</label>
                    <select value={form.resident_id} onChange={e=>setForm({...form,resident_id:e.target.value})} required>
                      <option value="">— Select Resident —</option>
                      {residents.map(r=><option key={r.id} value={r.id}>{r.name} (Room {r.room_number||'N/A'})</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Amount (Rs) *</label>
                    <input type="number" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} required placeholder="5000" />
                  </div>
                  <div className="form-group">
                    <label>Payment Type</label>
                    <select value={form.payment_type} onChange={e=>setForm({...form,payment_type:e.target.value})}>
                      <option value="rent">Rent</option>
                      <option value="deposit">Security Deposit</option>
                      <option value="utility">Utility Bill</option>
                      <option value="fine">Fine / Penalty</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Due Date</label>
                    <input type="date" value={form.due_date} onChange={e=>setForm({...form,due_date:e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Expected Method</label>
                    <select value={form.payment_method} onChange={e=>setForm({...form,payment_method:e.target.value})}>
                      <option value="esewa">eSewa</option>
                      <option value="khalti">Khalti</option>
                      <option value="cash">Cash / Offline</option>
                    </select>
                  </div>
                  <div className="form-group full">
                    <label>Description</label>
                    <textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Notes (e.g. Rent for March 2024)" rows="2" />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Record</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}