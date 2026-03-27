import { useState, useEffect } from 'react'
import api from '../services/api'

export default function Documents() {
  const [docs,      setDocs]      = useState([])
  const [residents, setResidents] = useState([])
  const [modal, setModal]         = useState(false)
  const [form, setForm]           = useState({ residentId:'', docType:'Citizenship', file:null })
  const [uploading, setUploading] = useState(false)
  const [error, setError]         = useState('')

  const fetch = () => Promise.all([api.get('/documents'), api.get('/residents')]).then(([d,r]) => {
    setDocs(d.data); setResidents(r.data)
  })
  useEffect(() => { fetch() }, [])

  const save = async e => {
    e.preventDefault(); setUploading(true); setError('')
    try {
      const fd = new FormData()
      fd.append('residentId', form.residentId)
      fd.append('docType',    form.docType)
      fd.append('file',       form.file)
      await api.post('/documents/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      setModal(false); fetch()
    } catch (err) { setError(err.response?.data?.message || 'Upload failed') }
    finally { setUploading(false) }
  }

  const del = async id => {
    if (!confirm('Delete this document?')) return
    await api.delete(`/documents/${id}`); fetch()
  }

  const BASE = import.meta.env.VITE_API_URL?.replace('/api','') || 'http://localhost:5000'

  return (
    <div className="inner">
      <div className="page-header">
        <h1>Documents</h1>
        <button className="btn btn-primary" onClick={() => { setForm({ residentId: '', docType: 'Citizenship', file: null }); setError(''); setModal(true) }}>
          ＋ Upload Document
        </button>
      </div>

      <div className="upload-zone">
        <strong>Upload ID proofs &amp; photos</strong>
        <p>Supports JPG, PNG, PDF — max 5 MB per file</p>
      </div>

      <div className="table-wrap">
        <table>
          <thead><tr><th>Resident</th><th>Room</th><th>Type</th><th>File</th><th>Uploaded</th><th>Action</th></tr></thead>
          <tbody>
            {docs.map(d => (
              <tr key={d.id}>
                <td>{d.residentId?.name}</td>
                <td>{d.residentId?.room_number ? `Room ${d.residentId.room_number}` : '—'}</td>
                <td>{d.docType}</td>
                <td>
                  <a className="doc-link" href={`${BASE}/uploads/documents/${d.filename}`} target="_blank" rel="noreferrer">
                    {d.originalName}
                  </a>
                </td>
                <td>{d.createdAt?.slice(0,10)}</td>
                <td><button className="btn btn-danger btn-sm" onClick={()=>del(d.id)}>Delete</button></td>
              </tr>
            ))}
            {docs.length === 0 && <tr><td colSpan={6} className="empty-state">No documents uploaded yet</td></tr>}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3>Upload Document</h3>
              <button className="close-btn" onClick={() => setModal(false)}>✕</button>
            </div>
            <form onSubmit={save}>
              <div className="modal-body">
                {error && <div className="alert-error">{error}</div>}
                <div className="form-grid">
                  <div className="form-group">
                    <label>Resident *</label>
                    <select value={form.residentId} onChange={e => setForm(p => ({ ...p, residentId: e.target.value }))} required>
                      <option value="">Select resident</option>
                      {residents.map(r => <option key={r.id} value={r.id}>{r.name} {r.room_number ? `– Room ${r.room_number}` : ''}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Document Type</label>
                    <select value={form.docType} onChange={e => setForm(p => ({ ...p, docType: e.target.value }))}>
                      <option>Citizenship</option><option>Passport</option><option>Driving License</option>
                      <option>Photo</option><option>Other</option>
                    </select>
                  </div>
                  <div className="form-group full">
                    <label>File (JPG, PNG, PDF) *</label>
                    <input type="file" accept=".jpg,.jpeg,.png,.pdf"
                      onChange={e => setForm(p => ({ ...p, file: e.target.files[0] }))} required />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={uploading}>
                  {uploading ? 'Uploading…' : 'Upload Document'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}