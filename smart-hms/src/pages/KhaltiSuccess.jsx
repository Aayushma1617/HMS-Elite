import { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function KhaltiSuccess() {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const pidx = params.get('pidx');
    const payment_id = params.get('payment_id');

    if (!pidx || !payment_id) {
       alert("❌ Payment verification data missing.");
       navigate('/pay');
       return;
    }

    const verify = async () => {
      try {
        await api.post('/khalti/verify', { pidx, payment_id });
        alert("✅ Khalti Payment success! Record updated.");
      } catch (err) {
        console.error('Khalti Verification Error:', err);
        alert("❌ Error verifying Khalti payment. Please contact admin.");
      } finally {
        navigate('/resident/dashboard', { replace: true });
      }
    };

    verify();
  }, [params, navigate]);

  return (
    <div className="inner" style={{ textAlign:'center', marginTop:'4rem' }}>
       <div className="avatar" style={{ width: 80, height: 80, fontSize: 32, animation: 'pulseRed 1s infinite' }}>K</div>
       <h2 style={{ marginTop: 24 }}>Verifying Khalti Payment...</h2>
       <p>Please do not close this window.</p>
    </div>
  );
}
