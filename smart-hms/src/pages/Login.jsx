import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import heroImg from '../assets/hero_illustration.png';

export default function Login() {
  const [email, setEmail]     = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const { login }   = useAuth();
  const navigate    = useNavigate();

  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const data = await login(email, password);
      if (data.user.role === 'admin' || data.user.role === 'staff') navigate('/dashboard');
      else if (data.user.role === 'resident') navigate('/resident/dashboard');
      else navigate('/visitor/rooms');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Check credentials.');
    }
    setLoading(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-form-side">
          <div className="auth-logo">
            <div className="auth-logo-icon">H</div>
            <h2 style={{ fontSize: '24px', margin: 0 }}>HMS Elite</h2>
          </div>

          <h2>Welcome back</h2>
          <p>Sign in to your HMS Elite portal</p>

          <form onSubmit={handleSubmit}>
            {error && <div className="alert-error">⚠️ {error}</div>}
            
            <label className="auth-label">
              Email address
              <input 
                type="email" 
                placeholder="name@example.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <label className="auth-label">
              Password
              <input 
                type="password" 
                placeholder="••••••••" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>

            <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', padding: '14px' }}>
              {loading ? 'Signing in...' : 'Sign in to account'}
            </button>
          </form>

          <div className="auth-link">
            Don't have an account? <Link to="/signup">Create account</Link>
          </div>
        </div>

        <div className="auth-hero-side">
          <div className="floating-flowers">
            <span className="f-flower" style={{ top: '10%', left: '10%', animationDelay: '0s' }}>🌸</span>
            <span className="f-flower" style={{ top: '20%', right: '15%', animationDelay: '2s' }}>🌺</span>
            <span className="f-flower" style={{ bottom: '15%', left: '20%', animationDelay: '4s' }}>🌼</span>
            <span className="f-flower" style={{ top: '60%', right: '10%', animationDelay: '1s' }}>🌷</span>
          </div>
          <img src={heroImg} alt="HMS Elite" />
          <div className="auth-hero-title">Elite Living Awaits</div>
          <div className="auth-hero-subtitle">Step into a secure, premium community designed for your academic success.</div>
        </div>
      </div>
    </div>
  );
}
