import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Pay() {
  const { user } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await api.get('/payments/my-payments');
      setPayments(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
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

  const handleKhalti = async (payment) => {
    try {
       const res = await api.post('/khalti/initiate', {
          amount: payment.amount,
          payment_id: payment.id,
          resident_name: user.name,
          email: user.email,
          phone: user.phone
       });
       if (res.data && res.data.payment_url) {
          window.location.href = res.data.payment_url;
       } else {
          alert("❌ Error initiating Khalti: No URL returned.");
       }
    } catch (err) {
       console.error(err);
       alert("❌ Khalti initiation failed.");
    }
  };

  if (loading) return <div className="inner">Loading payments...</div>;

  const pendingPayments = payments.filter(p => p.status === 'pending');

  return (
    <div className="inner">
      <div className="page-header">
        <h1>My Payments</h1>
        <p>Choose your preferred payment gateway to clear dues.</p>
      </div>

      {pendingPayments.length > 0 && (
        <div className="card">
          <div className="card-header"><h3>⏳ Pending Dues</h3></div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Due Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {pendingPayments.map(p => (
                  <tr key={p.id}>
                    <td><span className="badge badge-amber">{p.payment_type}</span></td>
                    <td style={{ fontWeight: 700 }}>Rs {Number(p.amount).toLocaleString()}</td>
                    <td>{p.due_date ? new Date(p.due_date).toLocaleDateString() : '—'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button className="btn btn-success btn-sm" style={{ padding: '8px 12px' }} onClick={() => handleEsewa(p)}>
                          💚 eSewa
                        </button>
                        <button className="btn btn-primary btn-sm" style={{ padding: '8px 12px', background: '#5d2e8e' }} onClick={() => handleKhalti(p)}>
                          💜 Khalti
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="card" style={{ marginTop: '24px' }}>
        <div className="card-header"><h3>📜 Payment History</h3></div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 && (
                <tr><td colSpan="5" className="empty-state">No payment records found</td></tr>
              )}
              {payments.map(p => (
                <tr key={p.id}>
                  <td>{p.created_at ? new Date(p.created_at).toLocaleDateString() : '—'}</td>
                  <td><span className="badge badge-gray">{p.payment_type}</span></td>
                  <td>Rs {Number(p.amount).toLocaleString()}</td>
                  <td>{p.payment_method || '—'}</td>
                  <td>
                    <span className={`badge ${p.status === 'paid' ? 'badge-green' : 'badge-red'}`}>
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
  );
}
