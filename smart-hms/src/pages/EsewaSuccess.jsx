import { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function EsewaSuccess() {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const dataStr = params.get('data');

    if (!dataStr) {
      console.log('Parameters missing');
      return;
    }

    const process = async () => {
      try {
        console.log('Processing eSewa success data...');
        // Standard eSewa v2 sends base64 encoded JSON in 'data' string
        const decodedStr = atob(dataStr);
        const decoded = JSON.parse(decodedStr);
        console.log('Decoded Payload:', decoded);

        // eSewa v2 includes transaction_uuid which we manually constructed 
        // as `${Date.now()}-${payment_id}` in the backend initiate route
        const uuid = decoded.transaction_uuid;
        const payment_id = uuid.split('-')[1];

        if (decoded.status === 'COMPLETE') {
          await api.post('/esewa/verify', { payment_id });
          alert("✅ Payment success! Your record is updated.");
        } else {
          alert("❌ Payment not complete. Status: " + decoded.status);
        }
      } catch (err) {
        console.error('Error processing success:', err);
        alert("❌ Error verifying payment. Please check your dashboard.");
      } finally {
        navigate('/resident/dashboard', { replace: true });
      }
    };

    process();
  }, [params, navigate]);

  return (
    <div className="inner" style={{ textAlign:'center', marginTop:'4rem' }}>
       <div className="avatar" style={{ width: 80, height: 80, fontSize: 32, animation: 'pulseRed 1s infinite' }}>H</div>
       <h2 style={{ marginTop: 24 }}>Processing eSewa Payment...</h2>
       <p>Please wait a moment while we update your status.</p>
    </div>
  );
}