import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const navigate = useNavigate();

  // ===== USER DATA (will come from backend later) =====
  const user = {
    name: 'SmartBake Hub',
    email: 'info@smartbakehub.com',
    phone: '+92-300-1234567',
    avatar: '🎂'
  };

  // ===== SIDEBAR MENU ITEMS =====
  const menuItems = [
    { icon: '📊', label: 'Dashboard', path: '/dashboard', active: true },
    { icon: '📦', label: 'My Orders', path: '/my-orders' },
    { icon: '📍', label: 'Track Order', path: '/track/1' },
    { icon: '❤️', label: 'Wishlist', path: '/wishlist' },
    { icon: '🛒', label: 'View Cart', path: '/cart' },
    { icon: '📦', label: 'Dessert Box', path: '/dessert-box' },
    { icon: '🎨', label: 'Cake Customizer', path: '/customize' },
    { icon: '🧠', label: 'Personality Test', path: '/personality-test' },
    { icon: '🤖', label: 'AI Recommendations', path: '/recommendations' },
    { icon: '🎉', label: 'Occasions', path: '/occasions' },
    { icon: '🎁', label: 'Combos', path: '/combos' },
    { icon: '🔔', label: 'Reminders', path: '/reminders' },
    { icon: '📍', label: 'My Addresses', path: '/addresses' },
    { icon: '💳', label: 'Payment Methods', path: '/payments' },
    { icon: '👤', label: 'My Profile', path: '/profile' },
    { icon: '⚙️', label: 'Settings', path: '/settings' },
    { icon: '🚪', label: 'Logout', path: '/logout' },
  ];

  // ===== QUICK ACTIONS =====
  const quickActions = [
    { icon: '🎂', label: 'Order a Cake', path: '/customize' },
    { icon: '📦', label: 'Build Dessert Box', path: '/dessert-box' },
    { icon: '🎨', label: 'Customize Cake', path: '/customize' },
    { icon: '🧠', label: 'Personality Test', path: '/personality-test' },
    { icon: '🎉', label: 'Occasions', path: '/occasions' },
    { icon: '🎁', label: 'Combos & Offers', path: '/combos' },
    { icon: '🔔', label: 'Set Reminder', path: '/reminders' },
  ];

  // ===== RECENT ORDERS =====
  const recentOrders = [
    { id: '#SBH1256', name: 'Chocolate Truffle Cake', date: '12 May 2024', items: 2, price: 2450 },
    { id: '#SBH1255', name: 'Pink Rose Cake', date: '08 May 2024', items: 1, price: 1899 },
    { id: '#SBH1254', name: 'Dessert Box (Medium)', date: '05 May 2024', items: 12, price: 2199 },
  ];

  // ===== WALLET DATA =====
  const wallet = {
    balance: 850,
    coupons: 2
  };

  // ===== REMINDERS =====
  const reminders = [
    { icon: '🎂', title: 'Birthday Reminder', detail: 'For Mom' },
    { icon: '💕', title: 'Anniversary', detail: 'For Ayesha & Ali' },
  ];

  // ===== AI RECOMMENDATIONS =====
  const recommendations = [
    { name: 'Red Velvet Cake', price: 2200 },
    { name: 'Blueberry Cheesecake', price: 2700 },
    { name: 'Ferrero Rocher Cake', price: 2750 },
  ];

  // ===== HANDLE MENU CLICK =====
  const handleMenuClick = (item) => {
    if (item.label === 'Logout') {
      alert('🚪 Logging out...');
      navigate('/login');
      return;
    }

    if (item.path) {
      navigate(item.path);
    } else {
      alert(`📍 ${item.label} page coming soon!`);
    }
  };

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '250px 1fr',
      minHeight: '100vh',
      background: '#fdf2f5'
    }}>

      {/* ===== SIDEBAR ===== */}
      <div style={{
        backgroundColor: '#ffffff',
        padding: '25px 0',
        borderRight: '1px solid #fce4ec',
        overflowY: 'auto',
        position: 'sticky',
        top: 0,
        height: '100vh'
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

        {/* Menu Items */}
        <div style={{ padding: '0 10px' }}>
          {menuItems.map((item, index) => (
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
                backgroundColor: item.active ? '#d81b60' : 'transparent',
                color: item.active ? '#ffffff' : '#4a1a2a',
                marginBottom: '2px'
              }}
              onMouseEnter={(e) => {
                if (!item.active) {
                  e.currentTarget.style.backgroundColor = '#fce4ec';
                }
              }}
              onMouseLeave={(e) => {
                if (!item.active) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }
              }}
            >
              <span style={{ fontSize: '18px' }}>{item.icon}</span>
              <span style={{
                fontSize: '14px',
                fontWeight: item.active ? '600' : '500'
              }}>
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div style={{
        padding: '30px 30px 20px',
        overflowY: 'auto'
      }}>

        {/* Header */}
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
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <span style={{
              fontSize: '32px'
            }}>
              🎂
            </span>
            <span style={{
              fontSize: '14px',
              color: '#5d3a4a',
              fontWeight: '500'
            }}>
              {user.name}
            </span>
          </div>
        </div>

        {/* ===== QUICK ACTIONS ===== */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '20px',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          marginBottom: '25px'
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
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '10px'
          }}>
            {quickActions.map((action, index) => (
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
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#fdf2f5';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <span>{action.icon}</span> {action.label}
              </button>
            ))}
          </div>
        </div>

        {/* ===== MY ACTIVITY OVERVIEW ===== */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '15px',
          marginBottom: '25px'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            padding: '18px',
            borderRadius: '16px',
            border: '1px solid #fce4ec'
          }}>
            <div style={{ fontSize: '28px' }}>📦</div>
            <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4a1a2a' }}>18</div>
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
                marginTop: '5px'
              }}
            >
              View all orders →
            </button>
          </div>

          <div style={{
            backgroundColor: '#ffffff',
            padding: '18px',
            borderRadius: '16px',
            border: '1px solid #fce4ec'
          }}>
            <div style={{ fontSize: '28px' }}>✅</div>
            <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4CAF50' }}>14</div>
            <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Orders Delivered</div>
          </div>

          <div style={{
            backgroundColor: '#ffffff',
            padding: '18px',
            borderRadius: '16px',
            border: '1px solid #fce4ec'
          }}>
            <div style={{ fontSize: '28px' }}>🔄</div>
            <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#FF9800' }}>3</div>
            <div style={{ fontSize: '13px', color: '#5d3a4a' }}>In Progress</div>
            <button
              onClick={() => navigate('/track/1')}
              style={{
                color: '#d81b60',
                fontSize: '12px',
                fontWeight: '600',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                marginTop: '5px'
              }}
            >
              Track orders →
            </button>
          </div>

          <div style={{
            backgroundColor: '#ffffff',
            padding: '18px',
            borderRadius: '16px',
            border: '1px solid #fce4ec'
          }}>
            <div style={{ fontSize: '28px' }}>❤️</div>
            <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#e91e63' }}>3</div>
            <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Wishlist Items</div>
            <button
              onClick={() => alert('❤️ Wishlist coming soon!')}
              style={{
                color: '#d81b60',
                fontSize: '12px',
                fontWeight: '600',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                marginTop: '5px'
              }}
            >
              Go to wishlist →
            </button>
          </div>
        </div>

        {/* ===== RECENT ORDERS + RIGHT SIDEBAR ===== */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 350px',
          gap: '25px',
          alignItems: 'start'
        }}>

          {/* Recent Orders */}
          <div style={{
            backgroundColor: '#ffffff',
            padding: '25px',
            borderRadius: '16px',
            border: '1px solid #fce4ec'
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
                  cursor: 'pointer'
                }}
              >
                View All →
              </button>
            </div>

            {recentOrders.map((order, index) => (
              <div
                key={index}
                style={{
                  padding: '12px 0',
                  borderBottom: index < recentOrders.length - 1 ? '1px solid #fce4ec' : 'none'
                }}
              >
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div>
                    <div style={{
                      fontSize: '15px',
                      fontWeight: '600',
                      color: '#4a1a2a'
                    }}>
                      {order.name}
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: '#5d3a4a'
                    }}>
                      {order.id} • {order.date} • {order.items} Items
                    </div>
                  </div>
                  <div style={{
                    fontSize: '18px',
                    fontWeight: 'bold',
                    color: '#d81b60'
                  }}>
                    Rs. {order.price.toLocaleString()}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Right Sidebar: Wallet + Reminders + AI */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
          }}>

            {/* Wallet */}
            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid #fce4ec'
            }}>
              <h3 style={{
                fontSize: '16px',
                color: '#4a1a2a',
                fontWeight: 'bold',
                marginBottom: '15px'
              }}>
                💳 My Wallet
              </h3>
              <div style={{
                backgroundColor: '#fdf2f5',
                padding: '15px',
                borderRadius: '12px',
                textAlign: 'center',
                marginBottom: '10px'
              }}>
                <div style={{
                  fontSize: '28px',
                  fontWeight: 'bold',
                  color: '#d81b60'
                }}>
                  Rs. {wallet.balance.toLocaleString()}
                </div>
                <div style={{
                  fontSize: '13px',
                  color: '#5d3a4a'
                }}>
                  Available Balance
                </div>
              </div>
              <div style={{
                fontSize: '14px',
                color: '#4a1a2a',
                textAlign: 'center'
              }}>
                🎉 You have <strong style={{ color: '#d81b60' }}>{wallet.coupons}</strong> Coupons!
              </div>
            </div>

            {/* Reminders */}
            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid #fce4ec'
            }}>
              <h3 style={{
                fontSize: '16px',
                color: '#4a1a2a',
                fontWeight: 'bold',
                marginBottom: '15px'
              }}>
                🔔 Upcoming Reminders
              </h3>
              {reminders.map((reminder, index) => (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 0',
                    borderBottom: index < reminders.length - 1 ? '1px solid #fce4ec' : 'none'
                  }}
                >
                  <span style={{ fontSize: '24px' }}>{reminder.icon}</span>
                  <div>
                    <div style={{
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#4a1a2a'
                    }}>
                      {reminder.title}
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: '#5d3a4a'
                    }}>
                      {reminder.detail}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* AI Recommendations */}
            <div style={{
              backgroundColor: '#d81b60',
              padding: '20px',
              borderRadius: '16px',
              color: '#fff'
            }}>
              <h3 style={{
                fontSize: '16px',
                fontWeight: 'bold',
                marginBottom: '15px'
              }}>
                🤖 AI Recommendations
              </h3>
              {recommendations.map((item, index) => (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '8px 0',
                    borderBottom: index < recommendations.length - 1 ? '1px solid rgba(255,255,255,0.15)' : 'none'
                  }}
                >
                  <span style={{ fontSize: '14px' }}>{item.name}</span>
                  <span style={{
                    fontSize: '14px',
                    fontWeight: 'bold'
                  }}>
                    Rs. {item.price.toLocaleString()}
                  </span>
                </div>
              ))}
              <button
                onClick={() => navigate('/recommendations')}
                style={{
                  marginTop: '12px',
                  padding: '8px 20px',
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.3)',
                  borderRadius: '20px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: '500',
                  width: '100%',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.3)'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.2)'}
              >
                View All Recommendations →
              </button>
            </div>
          </div>
        </div>

        {/* ===== TRUST BADGES ===== */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '15px',
          marginTop: '30px',
          padding: '20px',
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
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
          © 2024 SmartBake Hub. All rights reserved.
        </div>
      </div>
    </div>
  );
}

export default Dashboard;