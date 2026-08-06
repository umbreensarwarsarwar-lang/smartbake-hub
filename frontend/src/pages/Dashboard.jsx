// frontend/src/pages/Dashboard.jsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({
    totalOrders: 0,
    deliveredOrders: 0,
    processingOrders: 0,
    pendingOrders: 0,
    cancelledOrders: 0,
    totalSpent: 0,
    averageOrderValue: 0,
    wishlistItems: 0
  });
  const [wishlistCount, setWishlistCount] = useState(0);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [notification, setNotification] = useState(null);

  // ===== FETCH DASHBOARD DATA =====
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch all data in parallel
        const [profileRes, ordersRes, statsRes, wishlistRes] = await Promise.all([
          API.get('/user/profile'),
          API.get('/user/orders'),
          API.get('/user/stats'),
          API.get('/wishlist')
        ]);

        console.log('📦 Profile:', profileRes.data);
        console.log('📦 Orders:', ordersRes.data);
        console.log('📦 Stats:', statsRes.data);
        console.log('📦 Wishlist:', wishlistRes.data);

        // Set user data
        let userData = {};
        if (profileRes.data && profileRes.data.data) {
          userData = profileRes.data.data;
        } else if (profileRes.data && profileRes.data.success) {
          userData = profileRes.data.data;
        } else {
          userData = profileRes.data;
        }
        setUser(userData);

        // Set orders
        let ordersData = [];
        if (ordersRes.data && ordersRes.data.data) {
          ordersData = ordersRes.data.data;
        } else if (ordersRes.data && ordersRes.data.success) {
          ordersData = ordersRes.data.data;
        } else if (Array.isArray(ordersRes.data)) {
          ordersData = ordersRes.data;
        }
        setOrders(ordersData);

        // Set stats
        let statsData = {};
        if (statsRes.data && statsRes.data.data) {
          statsData = statsRes.data.data;
        } else if (statsRes.data && statsRes.data.success) {
          statsData = statsRes.data.data;
        } else {
          statsData = statsRes.data;
        }
        setStats({
          totalOrders: statsData.totalOrders || 0,
          deliveredOrders: statsData.deliveredOrders || 0,
          processingOrders: statsData.processingOrders || 0,
          pendingOrders: statsData.pendingOrders || 0,
          cancelledOrders: statsData.cancelledOrders || 0,
          totalSpent: statsData.totalSpent || 0,
          averageOrderValue: statsData.averageOrderValue || 0,
          wishlistItems: wishlistCount
        });

        // Set wishlist count
        let wishlistData = [];
        if (wishlistRes.data && wishlistRes.data.data) {
          wishlistData = wishlistRes.data.data.items || [];
        } else if (wishlistRes.data && wishlistRes.data.items) {
          wishlistData = wishlistRes.data.items;
        } else if (Array.isArray(wishlistRes.data)) {
          wishlistData = wishlistRes.data;
        }
        const count = wishlistData.length || 0;
        setWishlistCount(count);
        setStats(prev => ({ ...prev, wishlistItems: count }));

      } catch (error) {
        console.error('❌ Error fetching dashboard data:', error);
        
        if (error.response?.status === 401) {
          navigate('/login');
          return;
        }

        // Load from localStorage as fallback
        loadFromLocalStorage();
        
        setNotification({
          type: 'error',
          message: '⚠️ Using cached data. Please check your connection.'
        });
        setTimeout(() => setNotification(null), 3000);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate]);

  // ===== LOAD FROM LOCAL STORAGE (Fallback) =====
  const loadFromLocalStorage = () => {
    try {
      // Load user
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }

      // Load wishlist count
      const savedWishlist = localStorage.getItem('wishlist');
      if (savedWishlist) {
        const items = JSON.parse(savedWishlist);
        setWishlistCount(items.length || 0);
      }
    } catch (e) {
      console.error('Error loading from localStorage:', e);
    }
  };

  // ===== GET INITIALS =====
  const getInitials = (name) => {
    if (!name) return 'U';
    const parts = name.split(' ');
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  };

  // ===== GET AVATAR COLOR =====
  const getAvatarColor = (name) => {
    if (!name) return '#d81b60';
    const colors = ['#d81b60', '#e91e63', '#9C27B0', '#2196F3', '#4CAF50', '#FF9800', '#f44336', '#3F51B5'];
    let index = 0;
    for (let i = 0; i < name.length; i++) {
      index += name.charCodeAt(i);
    }
    return colors[index % colors.length];
  };

  // ===== GET STATUS COLOR =====
  const getStatusColor = (status) => {
    const colors = {
      'Delivered': '#4CAF50',
      'Processing': '#FF9800',
      'Cancelled': '#f44336',
      'Preparing': '#2196F3',
      'Out for Delivery': '#9C27B0',
      'Pending': '#9E9E9E'
    };
    return colors[status] || '#9E9E9E';
  };

  // ===== GET STATUS ICON =====
  const getStatusIcon = (status) => {
    const icons = {
      'Delivered': '✅',
      'Processing': '🔄',
      'Cancelled': '❌',
      'Preparing': '⏳',
      'Out for Delivery': '🚚',
      'Pending': '📦'
    };
    return icons[status] || '📦';
  };

  // ===== FORMAT DATE =====
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // ===== MENU ITEMS =====
  const menuItems = [
    { icon: '📊', label: 'Dashboard', path: '/dashboard', active: true },
    { icon: '📦', label: 'My Orders', path: '/my-orders' },
    { icon: '📍', label: 'Track Order', path: '/my-orders' },
    { icon: '❤️', label: 'Wishlist', path: '/wishlist' },
    { icon: '🛒', label: 'View Cart', path: '/cart' },
    { icon: '📦', label: 'Dessert Box', path: '/desserts' },
    { icon: '🎨', label: 'Cake Customizer', path: '/customize' },
    { icon: '🧠', label: 'Personality Test', path: '/personality-test' },
    { icon: '🤖', label: 'AI Recommendations', path: '/recommendations' },
    { icon: '🎉', label: 'Occasions', path: '/occasions' },
    { icon: '🔔', label: 'Reminders', path: '/reminders' },
    { icon: '📍', label: 'My Addresses', path: '/addresses' },
    { icon: '💳', label: 'Payment Methods', path: '/payments' },
    { icon: '👤', label: 'My Profile', path: '/profile' },
    { icon: '⚙️', label: 'Settings', path: '/settings' },
    { icon: '🚪', label: 'Logout', path: '/logout' },
  ];

  // ===== QUICK ACTIONS =====
  const quickActions = [
    { icon: '🎂', label: 'Order a Cake', path: '/customize', color: '#d81b60' },
    { icon: '📦', label: 'Dessert Box', path: '/desserts', color: '#FF9800' },
    { icon: '🎨', label: 'Customize Cake', path: '/customize', color: '#9C27B0' },
    { icon: '🧠', label: 'Personality Test', path: '/personality-test', color: '#2196F3' },
    { icon: '🎉', label: 'Occasions', path: '/occasions', color: '#4CAF50' },
    { icon: '🤖', label: 'AI Recommendations', path: '/recommendations', color: '#d81b60' },
    { icon: '🛒', label: 'View Cart', path: '/cart', color: '#9C27B0' },
    { icon: '❤️', label: 'Wishlist', path: '/wishlist', color: '#e91e63' },
  ];

  // ===== HANDLE MENU CLICK =====
  const handleMenuClick = (item) => {
    if (item.label === 'Logout') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
      return;
    }
    if (item.path) {
      navigate(item.path);
    } else {
      setNotification({
        type: 'info',
        message: `📍 "${item.label}" page coming soon!`
      });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // ===== LOADING STATE =====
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
          <h2 style={{ color: '#4a1a2a' }}>Loading Dashboard...</h2>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '250px 1fr',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fff5f7 0%, #ffffff 50%, #fce4ec 100%)'
    }}>

      {/* ===== SIDEBAR ===== */}
      <div style={{
        backgroundColor: '#ffffff',
        padding: '25px 0',
        borderRight: '1px solid #fce4ec',
        overflowY: 'auto',
        position: 'sticky',
        top: 0,
        height: '100vh',
        boxShadow: '2px 0 20px rgba(0,0,0,0.03)'
      }}>
        {/* Brand Logo */}
        <div style={{
          padding: '0 20px 20px',
          borderBottom: '1px solid #fce4ec',
          marginBottom: '15px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '42px', marginBottom: '5px' }}>🧁</div>
          <h2 style={{
            fontSize: '20px',
            color: '#4a1a2a',
            fontWeight: 'bold',
            letterSpacing: '1px'
          }}>
            Smart<span style={{ color: '#d81b60' }}>Bake</span>
          </h2>
          <p style={{
            fontSize: '11px',
            color: '#5d3a4a',
            opacity: 0.7
          }}>
            AI-Powered Bakery
          </p>
        </div>

        {/* User Info */}
        <div style={{
          padding: '0 20px 15px',
          borderBottom: '1px solid #fce4ec',
          marginBottom: '10px'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: getAvatarColor(user?.name),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
              color: '#fff',
              fontWeight: 'bold'
            }}>
              {getInitials(user?.name)}
            </div>
            <div>
              <div style={{
                fontSize: '14px',
                fontWeight: 'bold',
                color: '#4a1a2a'
              }}>
                {user?.name || 'User'}
              </div>
              <div style={{
                fontSize: '11px',
                color: '#5d3a4a'
              }}>
                {user?.email || 'user@email.com'}
              </div>
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <div style={{ padding: '0 10px' }}>
          {menuItems.map((item, index) => {
            const isActive = item.active;
            return (
              <div
                key={index}
                onClick={() => handleMenuClick(item)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 16px',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  backgroundColor: isActive ? '#d81b60' : 'transparent',
                  color: isActive ? '#ffffff' : '#4a1a2a',
                  marginBottom: '2px'
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = '#fce4ec';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                <span style={{ fontSize: '18px' }}>{item.icon}</span>
                <span style={{
                  fontSize: '14px',
                  fontWeight: isActive ? '600' : '500'
                }}>
                  {item.label}
                </span>
                {isActive && (
                  <span style={{
                    marginLeft: 'auto',
                    fontSize: '10px',
                    backgroundColor: 'rgba(255,255,255,0.2)',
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
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div style={{
        padding: '30px 30px 20px',
        overflowY: 'auto'
      }}>

        {/* ===== NOTIFICATION ===== */}
        {notification && (
          <div style={{
            padding: '12px 20px',
            backgroundColor: notification.type === 'success' ? '#e8f5e9' : 
                            notification.type === 'info' ? '#e3f2fd' : '#ffebee',
            color: notification.type === 'success' ? '#2e7d32' : 
                   notification.type === 'info' ? '#0d47a1' : '#c62828',
            borderRadius: '12px',
            marginBottom: '20px',
            border: `1px solid ${notification.type === 'success' ? '#4CAF50' : 
                                   notification.type === 'info' ? '#2196F3' : '#f44336'}`
          }}>
            {notification.message}
          </div>
        )}

        {/* ===== HEADER ===== */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '25px',
          flexWrap: 'wrap',
          gap: '15px'
        }}>
          <div>
            <h1 style={{
              fontSize: '28px',
              color: '#4a1a2a',
              fontWeight: 'bold'
            }}>
              👋 Welcome to <span style={{ color: '#d81b60' }}>SmartBake Hub</span>
            </h1>
            <p style={{
              color: '#5d3a4a',
              fontSize: '15px',
              marginTop: '2px'
            }}>
              Your AI-powered bakery dashboard
            </p>
          </div>
          
          {/* ===== PROFILE ICON WITH DROPDOWN ===== */}
          <div style={{
            position: 'relative'
          }}>
            <div
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                backgroundColor: '#ffffff',
                padding: '6px 12px 6px 6px',
                borderRadius: '30px',
                border: '1px solid #fce4ec',
                boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#d81b60';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#fce4ec';
              }}
            >
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: getAvatarColor(user?.name),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
                color: '#fff',
                fontWeight: 'bold'
              }}>
                {getInitials(user?.name)}
              </div>
              <span style={{
                fontSize: '14px',
                color: '#4a1a2a',
                fontWeight: '500'
              }}>
                {user?.name || 'User'}
              </span>
              <span style={{
                fontSize: '12px',
                color: '#5d3a4a'
              }}>
                ▼
              </span>
            </div>

            {/* ===== DROPDOWN MENU ===== */}
            {showProfileDropdown && (
              <div style={{
                position: 'absolute',
                top: '50px',
                right: '0',
                backgroundColor: '#ffffff',
                borderRadius: '16px',
                border: '1px solid #fce4ec',
                boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
                minWidth: '220px',
                padding: '8px 0',
                zIndex: 100,
                animation: 'slideDown 0.2s ease'
              }}
              onMouseLeave={() => setShowProfileDropdown(false)}
              >
                {/* User Info in Dropdown */}
                <div style={{
                  padding: '12px 16px',
                  borderBottom: '1px solid #fce4ec',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    backgroundColor: getAvatarColor(user?.name),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '18px',
                    color: '#fff',
                    fontWeight: 'bold'
                  }}>
                    {getInitials(user?.name)}
                  </div>
                  <div>
                    <div style={{
                      fontSize: '14px',
                      fontWeight: 'bold',
                      color: '#4a1a2a'
                    }}>
                      {user?.name || 'User'}
                    </div>
                    <div style={{
                      fontSize: '11px',
                      color: '#5d3a4a'
                    }}>
                      {user?.email || 'user@email.com'}
                    </div>
                  </div>
                </div>

                {/* Dropdown Items */}
                <div
                  onClick={() => {
                    setShowProfileDropdown(false);
                    navigate('/profile');
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 16px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    color: '#4a1a2a'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#fdf2f5';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <span style={{ fontSize: '18px' }}>👤</span>
                  <span>My Profile</span>
                </div>

                <div
                  onClick={() => {
                    setShowProfileDropdown(false);
                    navigate('/my-orders');
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 16px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    color: '#4a1a2a'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#fdf2f5';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <span style={{ fontSize: '18px' }}>📦</span>
                  <span>My Orders</span>
                </div>

                <div
                  onClick={() => {
                    setShowProfileDropdown(false);
                    navigate('/addresses');
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 16px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    color: '#4a1a2a'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#fdf2f5';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <span style={{ fontSize: '18px' }}>📍</span>
                  <span>My Addresses</span>
                </div>

                <div
                  onClick={() => {
                    setShowProfileDropdown(false);
                    navigate('/payments');
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 16px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    color: '#4a1a2a'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#fdf2f5';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <span style={{ fontSize: '18px' }}>💳</span>
                  <span>Payment Methods</span>
                </div>

                <div
                  onClick={() => {
                    setShowProfileDropdown(false);
                    navigate('/wishlist');
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 16px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    color: '#4a1a2a'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#fdf2f5';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <span style={{ fontSize: '18px' }}>❤️</span>
                  <span>Wishlist</span>
                </div>

                <div style={{
                  borderTop: '1px solid #fce4ec',
                  marginTop: '4px',
                  paddingTop: '4px'
                }}>
                  <div
                    onClick={() => {
                      setShowProfileDropdown(false);
                      localStorage.removeItem('token');
                      localStorage.removeItem('user');
                      navigate('/login');
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '10px 16px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      color: '#f44336'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#ffebee';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <span style={{ fontSize: '18px' }}>🚪</span>
                    <span>Logout</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ===== QUICK ACTIONS ===== */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '20px',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          marginBottom: '25px',
          boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)'
        }}>
          <h3 style={{
            fontSize: '16px',
            color: '#4a1a2a',
            marginBottom: '15px',
            fontWeight: 'bold'
          }}>
            ⚡ Quick Actions
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
            gap: '10px'
          }}>
            {quickActions.map((action, index) => {
              return (
                <button
                  key={index}
                  onClick={() => navigate(action.path)}
                  style={{
                    padding: '10px 15px',
                    backgroundColor: '#fdf2f5',
                    border: '1px solid #fce4ec',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '13px',
                    fontWeight: '500',
                    color: '#4a1a2a'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#fce4ec';
                    e.currentTarget.style.transform = 'translateY(-3px)';
                    e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.06)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#fdf2f5';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <span>{action.icon}</span> {action.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* ===== STATS CARDS ===== */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '15px',
          marginBottom: '25px'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            padding: '18px',
            borderRadius: '16px',
            border: '1px solid #fce4ec',
            boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 8px 30px rgba(216, 27, 96, 0.08)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 20px rgba(216, 27, 96, 0.04)';
          }}>
            <div style={{ fontSize: '32px' }}>📦</div>
            <div style={{ fontSize: '26px', fontWeight: 'bold', color: '#4a1a2a' }}>{stats.totalOrders}</div>
            <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Total Orders</div>
            <button
              onClick={() => navigate('/my-orders')}
              style={{
                color: '#d81b60',
                fontSize: '12px',
                fontWeight: '600',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                marginTop: '5px',
                transition: 'color 0.3s ease'
              }}
              onMouseEnter={(e) => { e.target.style.color = '#ad1457'; }}
              onMouseLeave={(e) => { e.target.style.color = '#d81b60'; }}
            >
              View all orders →
            </button>
          </div>

          <div style={{
            backgroundColor: '#ffffff',
            padding: '18px',
            borderRadius: '16px',
            border: '1px solid #fce4ec',
            boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 8px 30px rgba(216, 27, 96, 0.08)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 20px rgba(216, 27, 96, 0.04)';
          }}>
            <div style={{ fontSize: '32px' }}>✅</div>
            <div style={{ fontSize: '26px', fontWeight: 'bold', color: '#4CAF50' }}>{stats.deliveredOrders}</div>
            <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Orders Delivered</div>
          </div>

          <div style={{
            backgroundColor: '#ffffff',
            padding: '18px',
            borderRadius: '16px',
            border: '1px solid #fce4ec',
            boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 8px 30px rgba(216, 27, 96, 0.08)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 20px rgba(216, 27, 96, 0.04)';
          }}>
            <div style={{ fontSize: '32px' }}>🔄</div>
            <div style={{ fontSize: '26px', fontWeight: 'bold', color: '#FF9800' }}>{stats.processingOrders + stats.pendingOrders}</div>
            <div style={{ fontSize: '13px', color: '#5d3a4a' }}>In Progress</div>
            <button
              onClick={() => navigate('/my-orders')}
              style={{
                color: '#d81b60',
                fontSize: '12px',
                fontWeight: '600',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                marginTop: '5px',
                transition: 'color 0.3s ease'
              }}
              onMouseEnter={(e) => { e.target.style.color = '#ad1457'; }}
              onMouseLeave={(e) => { e.target.style.color = '#d81b60'; }}
            >
              Track orders →
            </button>
          </div>

          <div style={{
            backgroundColor: '#ffffff',
            padding: '18px',
            borderRadius: '16px',
            border: '1px solid #fce4ec',
            boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 8px 30px rgba(216, 27, 96, 0.08)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 20px rgba(216, 27, 96, 0.04)';
          }}>
            <div style={{ fontSize: '32px' }}>❤️</div>
            <div style={{ fontSize: '26px', fontWeight: 'bold', color: '#e91e63' }}>{stats.wishlistItems}</div>
            <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Wishlist Items</div>
            <button
              onClick={() => navigate('/wishlist')}
              style={{
                color: '#d81b60',
                fontSize: '12px',
                fontWeight: '600',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                marginTop: '5px',
                transition: 'color 0.3s ease'
              }}
              onMouseEnter={(e) => { e.target.style.color = '#ad1457'; }}
              onMouseLeave={(e) => { e.target.style.color = '#d81b60'; }}
            >
              Go to wishlist →
            </button>
          </div>

          <div style={{
            backgroundColor: '#ffffff',
            padding: '18px',
            borderRadius: '16px',
            border: '1px solid #fce4ec',
            boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 8px 30px rgba(216, 27, 96, 0.08)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 20px rgba(216, 27, 96, 0.04)';
          }}>
            <div style={{ fontSize: '32px' }}>💰</div>
            <div style={{ fontSize: '26px', fontWeight: 'bold', color: '#4a1a2a' }}>
              Rs. {stats.totalSpent?.toLocaleString() || 0}
            </div>
            <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Total Spent</div>
          </div>
        </div>

        {/* ===== RECENT ORDERS ===== */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '25px',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)',
          marginBottom: '25px'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px'
          }}>
            <h3 style={{
              fontSize: '18px',
              color: '#4a1a2a',
              fontWeight: 'bold'
            }}>
              📋 Recent Orders
            </h3>
            <button
              onClick={() => navigate('/my-orders')}
              style={{
                color: '#d81b60',
                fontSize: '14px',
                fontWeight: '600',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                transition: 'color 0.3s ease'
              }}
              onMouseEnter={(e) => { e.target.style.color = '#ad1457'; }}
              onMouseLeave={(e) => { e.target.style.color = '#d81b60'; }}
            >
              View All →
            </button>
          </div>

          {orders && orders.length > 0 ? (
            orders.slice(0, 5).map((order, index) => {
              const orderId = order.orderId || order.orderNumber || '#' + order._id?.slice(-6) || 'N/A';
              const itemsCount = order.items?.length || 0;
              const orderStatus = order.status || 'Processing';
              const orderTotal = order.total || 0;
              const orderDate = order.createdAt || order.created_at;

              return (
                <div
                  key={order._id || index}
                  style={{
                    padding: '12px 0',
                    borderBottom: index < 4 && index < orders.length - 1 ? '1px solid #fce4ec' : 'none',
                    transition: 'all 0.3s ease',
                    cursor: 'pointer'
                  }}
                  onClick={() => navigate('/my-orders')}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#fdf2f5';
                    e.currentTarget.style.paddingLeft = '10px';
                    e.currentTarget.style.borderRadius = '8px';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.paddingLeft = '0';
                    e.currentTarget.style.borderRadius = '0';
                  }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '10px'
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        flexWrap: 'wrap'
                      }}>
                        <span style={{
                          fontSize: '15px',
                          fontWeight: '600',
                          color: '#4a1a2a'
                        }}>
                          {orderId}
                        </span>
                        <span style={{
                          fontSize: '11px',
                          padding: '2px 10px',
                          borderRadius: '12px',
                          color: '#fff',
                          backgroundColor: getStatusColor(orderStatus)
                        }}>
                          {getStatusIcon(orderStatus)} {orderStatus}
                        </span>
                      </div>
                      <div style={{
                        fontSize: '12px',
                        color: '#5d3a4a',
                        marginTop: '2px'
                      }}>
                        {formatDate(orderDate)} • {itemsCount} Items
                      </div>
                    </div>
                    <div style={{
                      fontSize: '18px',
                      fontWeight: 'bold',
                      color: '#d81b60'
                    }}>
                      Rs. {orderTotal.toLocaleString() || 0}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div style={{
              textAlign: 'center',
              padding: '30px 20px',
              color: '#5d3a4a'
            }}>
              <div style={{ fontSize: '40px', marginBottom: '10px' }}>📭</div>
              <p>No orders yet. Start shopping! 🛒</p>
              <button
                onClick={() => navigate('/products')}
                style={{
                  marginTop: '10px',
                  padding: '8px 25px',
                  backgroundColor: '#d81b60',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = '#ad1457';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = '#d81b60';
                }}
              >
                Browse Products
              </button>
            </div>
          )}
        </div>

        {/* ===== FEATURES QUICK ACCESS ===== */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '25px',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)',
          marginBottom: '25px'
        }}>
          <h3 style={{
            fontSize: '18px',
            color: '#4a1a2a',
            fontWeight: 'bold',
            marginBottom: '15px'
          }}>
            🚀 Explore Features
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
            gap: '10px'
          }}>
            {[
              { icon: '🎨', label: 'Customize Cake', path: '/customize' },
              { icon: '🧠', label: 'Personality Test', path: '/personality-test' },
              { icon: '🤖', label: 'AI Recommendations', path: '/recommendations' },
              { icon: '📦', label: 'Dessert Box', path: '/desserts' },
              { icon: '🎉', label: 'Occasions', path: '/occasions' },
              { icon: '❤️', label: 'Wishlist', path: '/wishlist' },
              { icon: '📍', label: 'My Addresses', path: '/addresses' },
              { icon: '💳', label: 'Payment Methods', path: '/payments' },
            ].map((feature, index) => {
              return (
                <button
                  key={index}
                  onClick={() => navigate(feature.path)}
                  style={{
                    padding: '10px 15px',
                    backgroundColor: '#fdf2f5',
                    border: '1px solid #fce4ec',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '13px',
                    fontWeight: '500',
                    color: '#4a1a2a'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#fce4ec';
                    e.currentTarget.style.transform = 'translateY(-3px)';
                    e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.06)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#fdf2f5';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <span>{feature.icon}</span> {feature.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* ===== TRUST BADGES ===== */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: '15px',
          padding: '20px',
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          textAlign: 'center',
          boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)'
        }}>
          <div>
            <div style={{ fontSize: '28px' }}>🥚</div>
            <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>100% Eggless</div>
            <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Pure & Delicious</div>
          </div>
          <div>
            <div style={{ fontSize: '28px' }}>🎂</div>
            <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Freshly Baked</div>
            <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Made with Love</div>
          </div>
          <div>
            <div style={{ fontSize: '28px' }}>🚚</div>
            <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>On-time Delivery</div>
            <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Right to your doorstep</div>
          </div>
          <div>
            <div style={{ fontSize: '28px' }}>🔒</div>
            <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Secure Payments</div>
            <div style={{ fontSize: '11px', color: '#5d3a4a' }}>100% Safe & Secure</div>
          </div>
          <div>
            <div style={{ fontSize: '28px' }}>🕐</div>
            <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>24/7 Support</div>
            <div style={{ fontSize: '11px', color: '#5d3a4a' }}>We are here for you</div>
          </div>
        </div>

        {/* ===== FOOTER ===== */}
        <div style={{
          marginTop: '25px',
          padding: '20px',
          textAlign: 'center',
          color: '#5d3a4a',
          fontSize: '13px',
          borderTop: '1px solid #fce4ec'
        }}>
          © 2024 SmartBake Hub. All rights reserved. 🧁
        </div>
      </div>

      {/* ===== ANIMATIONS ===== */}
      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

    </div>
  );
}

export default Dashboard;