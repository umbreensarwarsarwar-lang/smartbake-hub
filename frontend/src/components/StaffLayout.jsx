// frontend/src/components/StaffLayout.jsx
import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';

function StaffLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [staffName, setStaffName] = useState('Staff');

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
      setStaffName(user.name || 'Staff');
    }
  }, []);

  const menuItems = [
    { icon: '📊', label: 'Dashboard', path: '/staff' },
    { icon: '📦', label: 'Orders', path: '/staff/orders' },
    { icon: '📋', label: 'Inventory', path: '/staff/inventory' },
    { icon: '🚚', label: 'Delivery', path: '/staff/delivery' },
    { icon: '⭐', label: 'Reviews', path: '/staff/reviews' },
    { icon: '🔔', label: 'Notifications', path: '/staff/notifications' },
  ];

  const isActive = (path) => {
    if (path === '/staff' && location.pathname === '/staff') return true;
    if (path !== '/staff' && location.pathname.startsWith(path)) return true;
    return false;
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      background: '#f5f0eb'
    }}>
      {/* ===== SIDEBAR ===== */}
      <div style={{
        width: isSidebarOpen ? '260px' : '70px',
        backgroundColor: '#3B1F2B',
        color: '#FBF3EC',
        transition: 'all 0.3s ease',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        top: 0,
        left: 0,
        height: '100vh',
        zIndex: 100,
        overflow: 'hidden',
        boxShadow: '4px 0 20px rgba(0,0,0,0.1)'
      }}>
        {/* Logo */}
        <div style={{
          padding: '20px 15px',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: isSidebarOpen ? 'space-between' : 'center',
          minHeight: '70px'
        }}>
          {isSidebarOpen ? (
            <>
              <span style={{ fontSize: '22px', fontWeight: '700' }}>
                🧁 SmartBake
              </span>
              <span style={{
                fontSize: '11px',
                backgroundColor: '#d81b60',
                padding: '2px 10px',
                borderRadius: '10px',
                fontWeight: '600'
              }}>
                STAFF
              </span>
            </>
          ) : (
            <span style={{ fontSize: '28px' }}>🧁</span>
          )}
        </div>

        {/* Staff Info */}
        {isSidebarOpen && (
          <div style={{
            padding: '15px 20px',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: '#d81b60',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
              fontWeight: 'bold'
            }}>
              {staffName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: '14px', fontWeight: '600' }}>{staffName}</div>
              <div style={{ fontSize: '11px', opacity: 0.6 }}>Staff Member</div>
            </div>
          </div>
        )}

        {/* Menu Items */}
        <nav style={{
          flex: 1,
          padding: '15px 10px',
          overflowY: 'auto'
        }}>
          {menuItems.map((item, index) => (
            <button
              key={index}
              onClick={() => navigate(item.path)}
              style={{
                width: '100%',
                padding: '12px 15px',
                backgroundColor: isActive(item.path) ? 'rgba(216,27,96,0.2)' : 'transparent',
                border: 'none',
                borderRadius: '10px',
                color: isActive(item.path) ? '#fff' : 'rgba(255,255,255,0.7)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                fontSize: '14px',
                fontWeight: isActive(item.path) ? '600' : '400',
                transition: 'all 0.3s ease',
                marginBottom: '4px',
                fontFamily: 'inherit',
                justifyContent: isSidebarOpen ? 'flex-start' : 'center'
              }}
              onMouseEnter={(e) => {
                if (!isActive(item.path)) {
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)';
                  e.currentTarget.style.color = '#fff';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive(item.path)) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = 'rgba(255,255,255,0.7)';
                }
              }}
            >
              <span style={{ fontSize: '20px' }}>{item.icon}</span>
              {isSidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        {/* Bottom Section */}
        <div style={{
          padding: '15px',
          borderTop: '1px solid rgba(255,255,255,0.08)'
        }}>
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            style={{
              width: '100%',
              padding: '10px',
              backgroundColor: 'rgba(255,255,255,0.05)',
              border: 'none',
              borderRadius: '8px',
              color: 'rgba(255,255,255,0.7)',
              cursor: 'pointer',
              fontSize: '18px',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)';
            }}
          >
            {isSidebarOpen ? '◀' : '▶'}
          </button>
          
          <button
            onClick={handleLogout}
            style={{
              width: '100%',
              padding: '10px',
              marginTop: '8px',
              backgroundColor: 'rgba(244,67,54,0.15)',
              border: 'none',
              borderRadius: '8px',
              color: '#ff6b6b',
              cursor: 'pointer',
              fontSize: isSidebarOpen ? '14px' : '18px',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: isSidebarOpen ? 'flex-start' : 'center',
              gap: '10px',
              fontFamily: 'inherit'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(244,67,54,0.25)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(244,67,54,0.15)';
            }}
          >
            <span>🚪</span>
            {isSidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div style={{
        marginLeft: isSidebarOpen ? '260px' : '70px',
        flex: 1,
        padding: '20px 30px',
        transition: 'all 0.3s ease',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f5f0eb 0%, #fdf2f5 50%, #ffffff 100%)'
      }}>
        <Outlet />
      </div>
    </div>
  );
}

export default StaffLayout;