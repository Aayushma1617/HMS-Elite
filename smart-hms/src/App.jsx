import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import ResidentDashboard from './pages/ResidentDashboard'
import VisitorRooms from './pages/VisitorRooms'
import Sidebar    from './components/Sidebar'
import Home       from './pages/Home'
import About      from './pages/About'
import Dashboard  from './pages/Dashboard'
import Login      from './pages/Login'
import Signup     from './pages/Signup'
import Residents  from './pages/Residents'
import Rooms      from './pages/Rooms'
import Payments   from './pages/Payments'
import Complaints from './pages/Complaints'
import Notice     from './pages/Notice'
import Documents  from './pages/Documents'
import Users from './pages/Users'
import EsewaSuccess from './pages/EsewaSuccess'
import KhaltiSuccess from './pages/KhaltiSuccess'
import Pay from './pages/Pay'

function PrivateRoute({ children, roles }) {
  const { user, loading } = useAuth();
  
  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', background:'#f8fafc' }}>
      <div className="avatar" style={{ width:'60px', height:'60px', fontSize:'24px' }}>H</div>
    </div>
  );

  if (!user) return <Navigate to="/login" replace />;
  
  const userRole = (user.role || 'visitor').toLowerCase();

  if (roles && !roles.includes(userRole)) {
    console.warn(`Access Denied: User role "${userRole}" not in authorized list [${roles}]`);
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}

function AppLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-area">
        <div className="page-content">{children}</div>
      </div>
    </div>
  )
}

function Unauthorized() {
  return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      <h2>⛔ Access Denied</h2>
      <p>You don't have permission to view this page.</p>
      <a href="/login">Go back to login</a>
    </div>
  );
}

function HomeRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', background:'#f8fafc' }}>
        <div className="avatar" style={{ width:'60px', height:'60px', fontSize:'24px' }}>Loading...</div>
      </div>
    );
  }

  if (user) {
    switch (user.role) {
      case 'admin':
      case 'staff':
        return <Navigate to="/dashboard" replace />;
      case 'resident':
        return <Navigate to="/resident/dashboard" replace />;
      case 'visitor':
        return <Navigate to="/visitor/rooms" replace />;
      default:
        return <Navigate to="/login" replace />;
    }
  }

  return <Home />;
}


export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login"    element={<Login />} />
          <Route path="/signup"   element={<Signup />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Admin & Staff only */}
          <Route path="/dashboard"  element={<PrivateRoute roles={['admin','staff']}><AppLayout><Dashboard /></AppLayout></PrivateRoute>} />
          <Route path="/residents"  element={<PrivateRoute roles={['admin','staff']}><AppLayout><Residents /></AppLayout></PrivateRoute>} />
          <Route path="/payments"   element={<PrivateRoute roles={['admin','staff']}><AppLayout><Payments /></AppLayout></PrivateRoute>} />

          {/* Admin, Staff & Resident */}
          <Route path="/complaints" element={<PrivateRoute roles={['admin','staff','resident']}><AppLayout><Complaints /></AppLayout></PrivateRoute>} />
          <Route path="/notices"    element={<PrivateRoute roles={['admin','staff','resident']}><AppLayout><Notice /></AppLayout></PrivateRoute>} />

          {/* All roles */}
          <Route path="/rooms"      element={<PrivateRoute roles={['admin','staff','resident','visitor']}><AppLayout><Rooms /></AppLayout></PrivateRoute>} />
          <Route path="/documents"  element={<PrivateRoute roles={['admin','staff','resident','visitor']}><AppLayout><Documents /></AppLayout></PrivateRoute>} />
          <Route path="/about"      element={<PrivateRoute roles={['admin','staff','resident','visitor']}><AppLayout><About /></AppLayout></PrivateRoute>} />

          <Route path="/" element={<HomeRedirect />} />
          <Route path="/resident/dashboard" element={<PrivateRoute roles={['resident']}><AppLayout><ResidentDashboard /></AppLayout></PrivateRoute>} />
          <Route path="/visitor/rooms" element={<PrivateRoute roles={['visitor','admin','staff']}><AppLayout><VisitorRooms /></AppLayout></PrivateRoute>} />
          <Route path="/payment/esewa-success" element={<EsewaSuccess />} />
          <Route path="/payment/khalti-success" element={<KhaltiSuccess />} />
          <Route path="/pay" element={<PrivateRoute roles={['admin','staff','resident','visitor']}><AppLayout><Pay /></AppLayout></PrivateRoute>} />
          <Route path="/users" element={<PrivateRoute roles={['admin','staff']}><AppLayout><Users /></AppLayout></PrivateRoute>} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}