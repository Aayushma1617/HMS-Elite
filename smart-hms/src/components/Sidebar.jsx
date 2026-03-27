import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const adminLinks = [
  { to: '/dashboard',  icon: '📊', label: 'Dashboard'  },
  { to: '/rooms',      icon: '🏠', label: 'Rooms'      },
  { to: '/residents',  icon: '👤', label: 'Residents'  },
  { to: '/complaints', icon: '📢', label: 'Complaints' },
  { to: '/notices',    icon: '📋', label: 'Notice'     },
  { to: '/documents',  icon: '📄', label: 'Documents'  },
  { to: '/payments',   icon: '💰', label: 'Fee'   },
  { to: '/users', icon: '👥', label: 'Users' },
];

const residentLinks = [
  { to: '/resident/dashboard', icon: '📊', label: 'Dashboard'  },
  { to: '/rooms',              icon: '🏠', label: 'Rooms'      },
  { to: '/complaints',         icon: '📢', label: 'Complaints' },
  { to: '/notices',            icon: '📋', label: 'Notice'     },
  { to: '/documents',          icon: '📄', label: 'Documents'  },
  { to: '/pay',                icon: '💳', label: 'Payment'    },
];

const visitorLinks = [
  { to: '/about',     icon: '🏨', label: 'HMS Elite' },
  { to: '/visitor/rooms', icon: '🏠', label: 'Rooms & Booking' },
  { to: '/documents', icon: '📄', label: 'Documents'    },
  { to: '/pay',       icon: '💳', label: 'Pay Rent'     },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const links =
    user?.role === 'admin' || user?.role === 'staff' ? adminLinks :
    user?.role === 'resident' ? residentLinks : visitorLinks;

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h2>HMS<span> Elite</span></h2>
        <p>{user?.role === 'admin' || user?.role === 'staff' ? 'Girls Hostel Management' : user?.role === 'resident' ? 'Resident Portal' : 'Girls Hostel Portal'}</p>
      </div>

      <nav>
        {links.map(l => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.to === '/dashboard' || l.to === '/resident/dashboard'}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <span className="nav-icon">{l.icon}</span>
            {l.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div style={{ marginBottom: '0.8rem', fontSize: '0.8rem', color: '#64748b' }}>
          <div style={{ color: '#94a3b8', fontWeight: 600 }}>{user?.name}</div>
          <div>{user?.email}</div>
          <div style={{ textTransform: 'capitalize', color: '#7c3aed' }}>{user?.role}</div>
        </div>
        <button className="logout-btn" onClick={handleLogout}>⬅ Logout</button>
      </div>
    </aside>
  );
}