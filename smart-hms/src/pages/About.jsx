const amenities = [
  { icon: '📶', title: 'High-Speed WiFi', desc: 'Enterprise-grade fiber internet across all floors and common areas.' },
  { icon: '🛡️', title: '24/7 Security', desc: 'Dedicated security staff and CCTV surveillance for complete peace of mind.' },
  { icon: '🍽️', title: 'Organic Mess', desc: 'Healthy, home-cooked organic meals served three times a day.' },
  { icon: '🏋️', title: 'Modern Gym', desc: 'Fully equipped fitness center for all your wellness needs.' },
  { icon: '📚', title: 'Quiet Library', desc: 'A dedicated study space with high-speed internet and air conditioning.' },
  { icon: '🚿', title: 'Hot Water', desc: 'Solar-powered hot water systems available throughout the year.' },
]

export default function About() {
  return (
    <div className="inner">
      <div className="page-header" style={{ textAlign: 'center', marginBottom: '48px' }}>
        <h1 style={{ fontSize: '48px', marginBottom: '16px' }}>HMS Elite <span style={{ color: 'var(--p-primary)' }}>Girls Hostel</span></h1>
        <p style={{ fontSize: '18px', maxWidth: '800px', margin: '0 auto' }}>
          A secure, premium, and community-driven space for women. We provide more than just a stay—we provide a home where you can thrive.
        </p>
      </div>

      <div className="card" style={{ padding: '48px', marginBottom: '48px', border: 'none', background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)', boxShadow: 'var(--shadow-lg)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '48px', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '32px', marginBottom: '20px' }}>Our Mission</h2>
            <p style={{ fontSize: '16px', color: 'var(--text-muted)', lineHeight: '1.8' }}>
              At HMS Elite, our mission is to redefine urban student living. We believe that 
              your living environment directly impacts your productivity and well-being. 
              That's why we've meticulously designed every room and common space to offer 
              the perfect balance between private study time and vibrant social interaction.
            </p>
            <div style={{ marginTop: '24px', display: 'flex', gap: '16px' }}>
              <button className="btn btn-primary" onClick={() => window.location.href='/visitor/rooms'}>Book Your Room</button>
              <button className="btn btn-secondary">Contact Us</button>
            </div>
          </div>
          <div style={{ background: 'var(--p-primary-alpha)', borderRadius: '24px', height: '320px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '64px' }}>
            🏨
          </div>
        </div>
      </div>

      <div className="section-label">Premium Amenities</div>
      <div className="stats-grid" style={{ marginBottom: '64px' }}>
        {amenities.map(a => (
          <div key={a.title} className="card" style={{ padding: '32px', textAlign: 'center' }}>
            <div style={{ fontSize: '40px', marginBottom: '16px' }}>{a.icon}</div>
            <h3 style={{ fontSize: '18px', marginBottom: '12px' }}>{a.title}</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{a.desc}</p>
          </div>
        ))}
      </div>

      <div className="section-label">Find Us</div>
      <div className="card" style={{ padding: '32px', marginBottom: '48px', overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', alignItems: 'center' }}>
          <div>
            <h3 style={{ marginBottom: '16px' }}>📍 Primary Location</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '15px', lineHeight: '1.6', marginBottom: '24px' }}>
              <strong>HMS Elite Girls Hostel</strong><br />
              Maitidevi-30, Kathmandu, Nepal<br />
              (Near Maitikali Temple)<br /><br />
              📞 +977 1-4XXXXXX<br />
              ✉️ elite@hostel.com
            </p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button className="btn btn-sm btn-primary">Get Directions</button>
              <button className="btn btn-sm" style={{ background: 'var(--p-primary-alpha)' }}>Call Now</button>
            </div>
          </div>
          <div style={{ 
            height: '240px', 
            background: '#f1f5f9', 
            borderRadius: '16px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            fontSize: '14px',
            color: '#94a3b8',
            border: '2px dashed #cbd5e1'
          }}>
            [ Interactive Map Preview ]
          </div>
        </div>
      </div>

      <div className="card" style={{ background: 'var(--bg-sidebar)', color: 'white', padding: '48px', textAlign: 'center' }}>
        <h2 style={{ color: 'white', marginBottom: '16px' }}>Ready to join the Elite community?</h2>
        <p style={{ color: '#94a3b8', marginBottom: '32px', maxWidth: '600px', margin: '0 auto 32px' }}>
          Experience the ultimate in comfort, security, and smart living. Limited rooms available for the next academic session.
        </p>
        <button className="btn btn-primary" style={{ padding: '14px 32px', fontSize: '16px' }} onClick={() => window.location.href='/visitor/rooms'}>
          Browse Available Rooms
        </button>
      </div>
    </div>
  )
}
