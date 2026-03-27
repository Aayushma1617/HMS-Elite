import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/auth/users');
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const changeRole = async (userId, role) => {
    try {
      await api.patch('/auth/change-role', { userId, role });
      setMessage('Role updated successfully!');
      fetchUsers();
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      alert('Failed to update role');
    }
  };

  if (loading) return <div style={{ padding: '2rem' }}>Loading...</div>;

  return (
    <div style={{ padding: '2rem' }}>
      <h2>👥 Users Management</h2>
      <p style={{ color: '#64748b' }}>Manage visitor and resident accounts</p>

      {message && (
        <div style={{ background: '#dcfce7', border: '1px solid #86efac', color: '#166534',
          padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
          {message}
        </div>
      )}

      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1.5rem' }}>
        <thead>
          <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
            <th style={{ padding: '0.75rem', textAlign: 'left' }}>Name</th>
            <th style={{ padding: '0.75rem', textAlign: 'left' }}>Email</th>
            <th style={{ padding: '0.75rem', textAlign: 'left' }}>Current Role</th>
            <th style={{ padding: '0.75rem', textAlign: 'left' }}>Change Role</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
              <td style={{ padding: '0.75rem' }}>{u.name}</td>
              <td style={{ padding: '0.75rem' }}>{u.email}</td>
              <td style={{ padding: '0.75rem' }}>
                <span style={{ 
                  padding: '0.25rem 0.75rem', borderRadius: '999px', fontSize: '0.8rem',
                  background: u.role === 'resident' ? '#dcfce7' : '#fef9c3',
                  color: u.role === 'resident' ? '#166534' : '#854d0e'
                }}>
                  {u.role}
                </span>
              </td>
              <td style={{ padding: '0.75rem' }}>
                <select
                  value={u.role}
                  onChange={e => changeRole(u.id, e.target.value)}
                  style={{ padding: '0.4rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                  <option value="visitor">Visitor</option>
                  <option value="resident">Resident</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}