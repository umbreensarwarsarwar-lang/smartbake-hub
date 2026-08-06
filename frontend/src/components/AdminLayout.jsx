import { useState, useEffect } from 'react';
import { useNavigate, Outlet, useLocation } from 'react-router-dom';

function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);

  // Sidebar items with their paths
  const sidebarItems = [
    { icon: '📊', label: 'Dashboard', path: '/admin' },
    { icon: '📦', label: 'Orders', path: '/admin/orders' },
    { icon: '🎂', label: 'Products', path: '/admin/products' },
    { icon: '📁', label: 'Categories', path: '/admin/categories' },
    { icon: '👥', label: 'Customers', path: '/admin/customers' },
    { icon: '👔', label: 'Staff Management', path: '/admin/staff' },
    { icon: '🚚', label: 'Delivery Management', path: '/admin/delivery' },
    { icon: '📦', label: 'Inventory', path: '/admin/inventory' },
    { icon: '🎫', label: 'Coupons & Offers', path: '/admin/coupons' },
    { icon: '⭐', label: 'Reviews', path: '/admin/reviews' },
    { icon: '🎉', label: 'Occasions', path: '/admin/occasions' },
    { icon: '🤖', label: 'AI Features', path: '/admin/ai' },
    { icon: '📊', label: 'Reports', path: '/admin/reports' },
    { icon: '🔔', label: 'Notifications', path: '/admin/notifications' },
    { icon: '⚙️', label: 'Website Settings', path: '/admin/settings' },
    { icon: '💳', label: 'Payment Settings', path: '/admin/payments' },
    { icon: '📋', label: 'System Logs', path: '/admin/logs' },
    { icon: '💾', label: 'Backup & Restore', path: '/admin/backup' }
  ];

  // Check admin access
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
      alert('🔒 Admin access only!');
      navigate('/dashboard');
      return;
    }
    setLoading(false);
  }, []);

  const handleSidebarClick = (item) => {
    navigate(item.path);
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #fff5f7 0%, #ffffff 50%, #fce4ec 100%)'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '10px' }}>⏳</div>
          <h2 style={{ color: '#4a1a2a' }}>Loading Admin Panel...</h2>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '260px 1fr',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f5f0eb 0%, #fdf2f5 50%, #ffffff 100%)'
    }}>
      {/* Sidebar */}
      <div style={{
        backgroundColor: '#1a1a2e',
        padding: '20px 0',
        overflowY: 'auto',
        position: 'sticky',
        top: 0,
        height: '100vh',
        color: '#fff',
        boxShadow: '4px 0 30px rgba(0,0,0,0.1)',
        zIndex: 10
      }}>
        {/* Logo */}
        <div style={{
          padding: '0 20px 20px',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          marginBottom: '15px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '36px', marginBottom: '5px' }}>🧁</div>
          <h2 style={{
            fontSize: '20px',
            fontWeight: 'bold',
            letterSpacing: '1px'
          }}>
            Smart<span style={{ color: '#d81b60' }}>Bake</span>
          </h2>
          <p style={{
            fontSize: '11px',
            opacity: 0.5,
            letterSpacing: '2px'
          }}>
            ADMIN PANEL
          </p>
        </div>

        {/* Admin User */}
        <div style={{
          padding: '10px 20px 15px',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          marginBottom: '10px',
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
            fontWeight: 'bold',
            color: '#fff'
          }}>A</div>
          <div>
            <div style={{ fontSize: '14px', fontWeight: '600' }}>Admin</div>
            <div style={{ fontSize: '11px', opacity: 0.5 }}>Super Administrator</div>
          </div>
        </div>

        {/* Menu Items */}
        <div style={{ padding: '0 10px' }}>
          {sidebarItems.map((item, index) => {
            const isActive = location.pathname === item.path;
            return (
              <div
                key={index}
                onClick={() => handleSidebarClick(item)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 16px',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  backgroundColor: isActive ? 'rgba(216, 27, 96, 0.2)' : 'transparent',
                  color: isActive ? '#fff' : 'rgba(255,255,255,0.6)',
                  marginBottom: '2px',
                  fontSize: '14px',
                  borderLeft: isActive ? '3px solid #d81b60' : '3px solid transparent'
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)';
                    e.currentTarget.style.color = '#fff';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = 'rgba(255,255,255,0.6)';
                  }
                }}
              >
                <span style={{ fontSize: '18px' }}>{item.icon}</span>
                <span>{item.label}</span>
                {isActive && (
                  <span style={{
                    marginLeft: 'auto',
                    fontSize: '9px',
                    backgroundColor: '#d81b60',
                    padding: '2px 8px',
                    borderRadius: '10px'
                  }}>
                    Active
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div style={{
          padding: '20px',
          borderTop: '1px solid rgba(255,255,255,0.05)',
          marginTop: '10px',
          fontSize: '11px',
          opacity: 0.3,
          textAlign: 'center'
        }}>
          v2.0 • SmartBake Hub
        </div>
      </div>

      {/* Main Content */}
      <div style={{
        padding: '30px',
        overflowY: 'auto'
      }}>
        <Outlet />
      </div>
    </div>
  );
}

export default AdminLayout;