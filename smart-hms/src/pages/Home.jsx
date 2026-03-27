import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const features = [
  { icon: '🏠', bg: '#eff6ff', title: 'Smart Living', desc: 'Manage your stay, payments, and complaints right from your smartphone.' },
  { icon: '🚀', bg: '#ecfdf5', title: 'Fiber Internet', desc: 'Uninterrupted high-speed WiFi for all your studies and entertainment.' },
  { icon: '🔒', bg: '#fef2f2', title: 'Secure Vault', desc: 'Electronic room locks and 24/7 CCTV surveillance for your security.' },
  { icon: '🥙', bg: '#fffbeb', title: 'Gourmet Mess', desc: 'Healthy and delicious organic meals to fuel your academic success.' },
]

export default function Home() {
  const navigate = useNavigate()
  const { user } = useAuth()

  return (
    <div className="inner">
      <div style={{ 
        background: 'linear-gradient(135deg, var(--bg-sidebar) 0%, #1e1b4b 100%)', 
        borderRadius: '24px', 
        padding: '64px', 
        color: 'white',
        marginBottom: '48px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'relative', zIndex: 2, maxWidth: '600px' }}>
          <div className="badge badge-blue" style={{ marginBottom: '16px' }}>🌸 Girls Only • Prime Location</div>
          <h1 style={{ color: 'white', fontSize: '48px', fontWeight: 800, marginBottom: '24px', lineHeight: 1.1 }}>
            Elite Living for <br />
            <span style={{ color: 'var(--p-primary-light)' }}>Elite Women</span>
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '18px', marginBottom: '32px' }}>
            A secure and premium space designed for the modern woman. HMS Elite provides 
            comfort, safety, and a thriving community for your academic journey.
          </p>
          <div style={{ display: 'flex', gap: '16px' }}>
            <button className="btn btn-primary" onClick={() => {
              if (!user) navigate('/signup');
              else if (user.role === 'admin' || user.role === 'staff') navigate('/dashboard');
              else if (user.role === 'resident') navigate('/resident/dashboard');
              else navigate('/visitor/rooms');
            }}>
              {user ? 'Go to Dashboard' : 'Join the Elite community'}
            </button>
            <button className="btn" style={{ background: 'rgba(255,255,255,0.1)', color: 'white' }} onClick={() => navigate('/about')}>
              Learn More
            </button>
          </div>
        </div>
        <div style={{ 
          position: 'absolute', right: '-10%', top: '50%', transform: 'translateY(-50%)',
          fontSize: '280px', opacity: 0.1, pointerEvents: 'none'
        }}>
          💎
        </div>
      </div>

      <div className="section-label">The HMS Elite Edge</div>
      <div className="stats-grid" style={{ marginBottom: '64px' }}>
        {features.map((f, idx) => (
          <div key={idx} className="card" style={{ padding: '32px', border: 'none', background: '#fff', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: f.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', marginBottom: '20px' }}>
              {f.icon}
            </div>
            <h4 style={{ fontSize: '18px', marginBottom: '12px' }}>{f.title}</h4>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: '1.6' }}>{f.desc}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '32px' }}>
        <div className="card" style={{ padding: '40px' }}>
          <h3 style={{ marginBottom: '20px' }}>Notice Board Highlights</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[1, 2].map(n => (
              <div key={n} style={{ padding: '16px', borderRadius: '12px', background: 'var(--p-primary-alpha)', borderLeft: '4px solid var(--p-primary)' }}>
                <div style={{ fontSize: '14px', fontWeight: 700, marginBottom: '4px' }}>Summer Fest 2024 is coming!</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Posted 2 days ago • High Priority</div>
              </div>
            ))}
          </div>
          <button className="btn btn-ghost btn-sm" style={{ marginTop: '20px' }} onClick={() => navigate('/notices')}>View all notices →</button>
        </div>
        <div className="card" style={{ padding: '40px', background: '#f8fafc' }}>
            <h3 style={{ marginBottom: '16px' }}>📍 Visit Us</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Primary Location</div>
                <div style={{ fontSize: '20px', fontWeight: 800 }}>Maitidevi-30, KTM</div>
                <div style={{ height: '4px', background: '#e2e8f0', borderRadius: '4px', marginTop: '8px' }}>
                  <div style={{ height: '100%', width: '100%', background: 'var(--p-primary)', borderRadius: '4px' }}></div>
                </div>
              </div>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: '1.6' }}>
                HMS Elite is conveniently located near major colleges and the Maitikali Temple. 
                Our central location ensures easy commute for all our residents.
              </p>
              <button className="btn btn-sm btn-secondary" onClick={() => navigate('/about')}>Find on Maps</button>
            </div>
        </div>
      </div>
    </div>
  )
}
