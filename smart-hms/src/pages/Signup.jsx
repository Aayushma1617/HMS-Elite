import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import heroImg from '../assets/hero_illustration.png'

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'visitor' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      await api.post('/auth/register', form)
      // Auto-login after successful registration
      await login(form.email, form.password)
      navigate('/visitor/rooms')
    } catch (err) {
      setError(err.response?.data?.error || 'Signup failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-form-side">
          <div className="auth-logo">
            <div className="auth-logo-icon">H</div>
            <h2 style={{ fontSize: '24px', margin: 0 }}>HMS Elite</h2>
          </div>

          <h2>Join the Elite</h2>
          <p>Create your resident account today</p>

          <form onSubmit={handleSubmit}>
            {error && <div className="alert-error">⚠️ {error}</div>}
            
            <label className="auth-label">
              Full Name
              <input 
                type="text" 
                placeholder="Aayusha Sharma" 
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </label>

            <label className="auth-label">
              Email address
              <input 
                type="email" 
                placeholder="name@example.com" 
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </label>

            <div className="form-grid">
              <label className="auth-label">
                Phone
                <input 
                  type="text" 
                  placeholder="9841..." 
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  required
                />
              </label>

              <label className="auth-label">
                Password
                <input 
                  type="password" 
                  placeholder="••••••••" 
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
              </label>
            </div>

            <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', padding: '14px', marginTop: '12px' }}>
              {loading ? 'Creating account...' : 'Start your journey'}
            </button>
          </form>

          <div className="auth-link">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>

        <div className="auth-hero-side">
          <div className="floating-flowers">
            <span className="f-flower" style={{ top: '15%', left: '12%', animationDelay: '1s' }}>🌸</span>
            <span className="f-flower" style={{ top: '25%', right: '10%', animationDelay: '3s' }}>🌺</span>
            <span className="f-flower" style={{ bottom: '10%', left: '18%', animationDelay: '5s' }}>🌼</span>
            <span className="f-flower" style={{ top: '55%', right: '12%', animationDelay: '2s' }}>🌷</span>
          </div>
          <img src={heroImg} alt="HMS Elite" />
          <div className="auth-hero-title">A Secure Safe Space</div>
          <div className="auth-hero-subtitle">Designed exclusively for women who value quality and community.</div>
        </div>
      </div>
    </div>
  )
}