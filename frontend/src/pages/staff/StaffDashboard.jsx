// frontend/src/pages/staff/StaffDashboard.jsx
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
);

// ===== SPRINKLE TEXT COMPONENT =====
const SprinkleText = ({ text, className = '', tag: Tag = 'h1' }) => {
  const letters = text.split('');
  
  return (
    <Tag className={`sprinkle-text ${className}`} style={{ margin: 0 }}>
      {letters.map((letter, index) => (
        <span 
          key={index}
          className="sprinkle-letter"
          style={{ 
            animationDelay: `${index * 0.04}s`,
            display: 'inline-block',
            color: '#4a1a2a',
          }}
        >
          {letter}
        </span>
      ))}
    </Tag>
  );
};

function StaffDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [staffName, setStaffName] = useState('Staff');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffRole, setStaffRole] = useState('');
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const dropdownRef = useRef(null);
  
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    preparingOrders: 0,
    deliveredOrders: 0,
    lowStockItems: 0,
    totalProducts: 0,
    totalReviews: 0,
    pendingReviews: 0,
    totalRevenue: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [pendingReviews, setPendingReviews] = useState([]);
  const [stockChartData, setStockChartData] = useState({
    labels: [],
    data: []
  });
  const [weeklyOrders, setWeeklyOrders] = useState({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    data: [0, 0, 0, 0, 0, 0, 0]
  });

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user || !user.role) {
      navigate('/login');
      return;
    }
    if (user.role !== 'staff' && user.role !== 'admin') {
      alert('🔒 Staff access only!');
      navigate('/dashboard');
      return;
    }
    setStaffName(user.name || 'Staff');
    setStaffEmail(user.email || 'staff@smartbake.com');
    setStaffRole(user.role === 'admin' ? 'Admin' : 'Staff Member');
    fetchStaffData();
    
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowProfileDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // ===== ✅ FIXED: FETCH STAFF DATA =====
  const fetchStaffData = async () => {
    try {
      setLoading(true);
      
      console.log('🔍 Fetching staff dashboard data...');
      
      // ✅ Use the stats API - FIXED
      const statsRes = await API.get('/admin/dashboard/stats').catch(() => ({ data: {} }));
      const statsData = statsRes.data?.data || statsRes.data || {};
      
      console.log('📊 Dashboard Stats Response:', statsData);
      
      // ✅ Update stats from API
      setStats({
        totalOrders: statsData.totalOrders || 0,
        pendingOrders: statsData.pendingOrders || 0,
        preparingOrders: statsData.preparingOrders || 0,
        deliveredOrders: statsData.deliveredOrders || 0,
        lowStockItems: statsData.lowStockItems || 0,
        totalProducts: statsData.totalProducts || 0,
        totalReviews: statsData.totalReviews || 0,
        pendingReviews: statsData.pendingReviews || 0,
        totalRevenue: statsData.totalRevenue || 0
      });

      // ✅ Set weekly orders for chart
      if (statsData.weeklyOrders) {
        setWeeklyOrders({
          labels: statsData.weeklyOrders.labels || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          data: statsData.weeklyOrders.data || [0, 0, 0, 0, 0, 0, 0]
        });
      }

      // ✅ Fetch recent orders
      const ordersRes = await API.get('/admin/orders?limit=5').catch(() => ({ data: [] }));
      const orders = ordersRes.data || [];
      setRecentOrders(orders.slice(0, 5));

      // ✅ Fetch inventory for low stock
      const inventoryRes = await API.get('/admin/inventory').catch(() => ({ data: [] }));
      const inventory = inventoryRes.data || [];
      const lowStock = inventory.filter(item => item.quantity < 10);
      setLowStockItems(lowStock.slice(0, 5));

      // ✅ Stock chart data
      const stockLabels = lowStock.slice(0, 8).map(item => item.name || 'Item');
      const stockData = lowStock.slice(0, 8).map(item => item.quantity || 0);
      setStockChartData({
        labels: stockLabels.length > 0 ? stockLabels : ['No Items'],
        data: stockData.length > 0 ? stockData : [0]
      });

      // ✅ Fetch pending reviews
      const reviewsRes = await API.get('/admin/reviews?pending=true').catch(() => ({ data: [] }));
      const reviews = reviewsRes.data || [];
      const pendingReviewsList = reviews.filter(r => !r.replied);
      setPendingReviews(pendingReviewsList.slice(0, 3));

    } catch (error) {
      console.error('❌ Error fetching staff data:', error);
      loadFallbackData();
    } finally {
      setLoading(false);
    }
  };

  // ===== FALLBACK DATA =====
  const loadFallbackData = () => {
    const fallbackLowStock = [
      { name: 'Dark Chocolate', quantity: 8 },
      { name: 'Strawberry Essence', quantity: 5 },
      { name: 'Almond Flour', quantity: 6 },
      { name: 'Vanilla Extract', quantity: 4 },
      { name: 'Butter', quantity: 7 }
    ];
    
    setStats({
      totalOrders: 28,
      pendingOrders: 5,
      preparingOrders: 8,
      deliveredOrders: 15,
      lowStockItems: 5,
      totalProducts: 37,
      totalReviews: 42,
      pendingReviews: 6,
      totalRevenue: 125000
    });
    setRecentOrders([
      { id: '#ORD-001', customer: 'Ahmed Khan', total: 2450, status: 'Pending' },
      { id: '#ORD-002', customer: 'Fatima Ali', total: 3200, status: 'Preparing' },
      { id: '#ORD-003', customer: 'Usman Raza', total: 1800, status: 'Delivered' },
      { id: '#ORD-004', customer: 'Sana Malik', total: 5600, status: 'Processing' },
      { id: '#ORD-005', customer: 'Ali Hassan', total: 2100, status: 'Pending' }
    ]);
    setLowStockItems(fallbackLowStock);
    setPendingReviews([
      { name: 'Ayesha Khan', comment: 'Amazing cake! Will order again.', rating: 5 },
      { name: 'Bilal Ahmed', comment: 'Delivery was late but cake was good.', rating: 4 },
      { name: 'Hira Noor', comment: 'Best red velvet I\'ve ever had!', rating: 5 }
    ]);
    setStockChartData({
      labels: fallbackLowStock.map(item => item.name),
      data: fallbackLowStock.map(item => item.quantity)
    });
    setWeeklyOrders({
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      data: [8, 12, 6, 15, 10, 7, 5]
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      'Pending': '#FF9800',
      'pending': '#FF9800',
      'Processing': '#2196F3',
      'processing': '#2196F3',
      'Preparing': '#9C27B0',
      'preparing': '#9C27B0',
      'Ready': '#4CAF50',
      'ready': '#4CAF50',
      'Delivered': '#4CAF50',
      'delivered': '#4CAF50',
      'Cancelled': '#f44336',
      'cancelled': '#f44336'
    };
    return colors[status] || '#5d3a4a';
  };

  const getStatusEmoji = (status) => {
    const emojis = {
      'Pending': '⏳',
      'pending': '⏳',
      'Processing': '🔄',
      'processing': '🔄',
      'Preparing': '👨‍🍳',
      'preparing': '👨‍🍳',
      'Ready': '✅',
      'ready': '✅',
      'Delivered': '🚚',
      'delivered': '🚚',
      'Cancelled': '❌',
      'cancelled': '❌'
    };
    return emojis[status] || '📦';
  };

  // ===== STOCK CHART =====
  const hasStockData = stockChartData.labels.length > 0 && 
                       stockChartData.labels[0] !== 'No Items' && 
                       stockChartData.data.some(d => d > 0);

  const stockBarData = {
    labels: stockChartData.labels,
    datasets: [{
      label: 'Stock Quantity',
      data: stockChartData.data,
      backgroundColor: stockChartData.data.map(val => 
        val < 5 ? 'rgba(244, 67, 54, 0.8)' : 
        val < 8 ? 'rgba(255, 152, 0, 0.8)' : 
        'rgba(76, 175, 80, 0.8)'
      ),
      borderColor: stockChartData.data.map(val => 
        val < 5 ? '#c62828' : 
        val < 8 ? '#e65100' : 
        '#2e7d32'
      ),
      borderWidth: 2,
      borderRadius: 8,
      barPercentage: 0.7
    }]
  };

  const stockBarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: function(context) {
            return `Stock: ${context.parsed.y} units`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { stepSize: 2 },
        grid: { display: true, drawBorder: false }
      },
      x: {
        grid: { display: false }
      }
    }
  };

  // ===== STATUS CHART =====
  const statusChartData = {
    labels: ['Pending', 'Preparing', 'Delivered'],
    datasets: [{
      data: [stats.pendingOrders, stats.preparingOrders, stats.deliveredOrders],
      backgroundColor: ['#FF9800', '#9C27B0', '#4CAF50'],
      borderWidth: 0
    }]
  };

  const statusChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { padding: 15, usePointStyle: true }
      }
    },
    cutout: '65%'
  };

  // ===== WEEKLY ORDERS CHART =====
  const weeklyChartData = {
    labels: weeklyOrders.labels,
    datasets: [{
      label: 'Orders',
      data: weeklyOrders.data,
      borderColor: '#d81b60',
      backgroundColor: 'rgba(216, 27, 96, 0.1)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#d81b60',
      pointBorderColor: '#d81b60',
      pointRadius: 4
    }]
  };

  const weeklyChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { stepSize: 5 }
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const getCustomerName = (order) => {
    if (!order) return 'Customer';
    if (typeof order.customer === 'string') return order.customer;
    if (order.customer && typeof order.customer === 'object') {
      if (order.customer.name) return order.customer.name;
    }
    if (order.user && typeof order.user === 'object') {
      if (order.user.name) return order.user.name;
    }
    return 'Customer';
  };

  const handleRefresh = () => {
    fetchStaffData();
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '60vh'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '10px' }}>⏳</div>
          <h2 style={{ color: '#4a1a2a' }}>Loading Dashboard...</h2>
          <p style={{ color: '#5d3a4a' }}>Fetching bakery data</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', maxWidth: '1400px', margin: '0 auto' }}>
      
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
            margin: 0,
            fontWeight: 'bold'
          }}>
            <SprinkleText 
              text="Welcome to Staff Dashboard" 
              className="staff-heading" 
              tag="span"
            />
          </h1>
          <p style={{ 
            color: '#6b5560', 
            fontSize: '16px', 
            margin: '4px 0 0',
            fontWeight: '500'
          }}>
            👋 Hello, <span style={{ color: '#d81b60', fontWeight: '700' }}>{staffName}</span>! 
            Here's what's happening at the bakery today.
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button
            onClick={handleRefresh}
            style={{
              padding: '8px 16px',
              backgroundColor: 'transparent',
              color: '#5d3a4a',
              border: '1px solid #fce4ec',
              borderRadius: '10px',
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#fdf2f5';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            🔄 Refresh
          </button>

          {/* ✅ Profile Dropdown */}
          <div style={{ position: 'relative' }} ref={dropdownRef}>
            <button
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '6px 12px 6px 6px',
                backgroundColor: '#ffffff',
                border: '1px solid #fce4ec',
                borderRadius: '50px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: '0 2px 10px rgba(0,0,0,0.04)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.08)';
                e.currentTarget.style.borderColor = '#d81b60';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.04)';
                e.currentTarget.style.borderColor = '#fce4ec';
              }}
            >
              <div style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #d81b60, #ad1457)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '14px',
                fontWeight: 'bold',
                color: '#fff'
              }}>
                {staffName.charAt(0).toUpperCase()}
              </div>
              <span style={{ fontSize: '13px', fontWeight: '500', color: '#4a1a2a' }}>
                {staffName}
              </span>
              <span style={{ fontSize: '10px', color: '#5d3a4a' }}>
                {showProfileDropdown ? '▲' : '▼'}
              </span>
            </button>

            {showProfileDropdown && (
              <div style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                backgroundColor: '#ffffff',
                borderRadius: '14px',
                boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
                border: '1px solid #fce4ec',
                minWidth: '220px',
                overflow: 'hidden',
                zIndex: 1000,
                animation: 'slideDown 0.2s ease'
              }}>
                <div style={{
                  padding: '14px 18px',
                  background: 'linear-gradient(135deg, #fdf2f5, #ffffff)',
                  borderBottom: '1px solid #fce4ec'
                }}>
                  <div style={{ fontWeight: '600', color: '#4a1a2a' }}>{staffName}</div>
                  <div style={{ fontSize: '12px', color: '#5d3a4a' }}>{staffEmail}</div>
                  <div style={{
                    marginTop: '4px',
                    display: 'inline-block',
                    padding: '2px 10px',
                    background: '#d81b60',
                    color: '#fff',
                    borderRadius: '10px',
                    fontSize: '9px',
                    fontWeight: '600',
                    textTransform: 'uppercase'
                  }}>
                    {staffRole}
                  </div>
                </div>
                
                <div style={{ padding: '6px 0' }}>
                  <button
                    onClick={() => { setShowProfileDropdown(false); navigate('/staff/profile'); }}
                    style={{
                      width: '100%',
                      padding: '8px 18px',
                      background: 'none',
                      border: 'none',
                      textAlign: 'left',
                      fontSize: '13px',
                      color: '#4a1a2a',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#fdf2f5'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                  >
                    <span>👤</span> My Profile
                  </button>
                  <button
                    onClick={() => { setShowProfileDropdown(false); navigate('/staff/settings'); }}
                    style={{
                      width: '100%',
                      padding: '8px 18px',
                      background: 'none',
                      border: 'none',
                      textAlign: 'left',
                      fontSize: '13px',
                      color: '#4a1a2a',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#fdf2f5'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                  >
                    <span>⚙️</span> Settings
                  </button>
                  <button
                    onClick={() => { setShowProfileDropdown(false); navigate('/staff/notifications'); }}
                    style={{
                      width: '100%',
                      padding: '8px 18px',
                      background: 'none',
                      border: 'none',
                      textAlign: 'left',
                      fontSize: '13px',
                      color: '#4a1a2a',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#fdf2f5'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                  >
                    <span>🔔</span> Notifications
                  </button>
                  <div style={{ height: '1px', backgroundColor: '#fce4ec', margin: '4px 14px' }} />
                  <button
                    onClick={handleLogout}
                    style={{
                      width: '100%',
                      padding: '8px 18px',
                      background: 'none',
                      border: 'none',
                      textAlign: 'left',
                      fontSize: '13px',
                      color: '#f44336',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#ffebee'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                  >
                    <span>🚪</span> Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ===== STATS CARDS ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: '15px',
        marginBottom: '25px'
      }}>
        <div style={{
          background: 'linear-gradient(135deg, #ffffff, #f5f0eb)',
          padding: '18px',
          borderRadius: '16px',
          borderLeft: '4px solid #2196F3',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
          transition: 'all 0.3s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-4px)';
          e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.08)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.04)';
        }}>
          <div style={{ fontSize: '28px' }}>📦</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4a1a2a' }}>{stats.totalOrders}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Total Orders</div>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #ffffff, #fff3e0)',
          padding: '18px',
          borderRadius: '16px',
          borderLeft: '4px solid #FF9800',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
          transition: 'all 0.3s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-4px)';
          e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.08)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.04)';
        }}>
          <div style={{ fontSize: '28px' }}>⏳</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#FF9800' }}>{stats.pendingOrders}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Pending Orders</div>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #ffffff, #f3e5f5)',
          padding: '18px',
          borderRadius: '16px',
          borderLeft: '4px solid #9C27B0',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
          transition: 'all 0.3s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-4px)';
          e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.08)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.04)';
        }}>
          <div style={{ fontSize: '28px' }}>👨‍🍳</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#9C27B0' }}>{stats.preparingOrders}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Preparing</div>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #ffffff, #e8f5e9)',
          padding: '18px',
          borderRadius: '16px',
          borderLeft: '4px solid #4CAF50',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
          transition: 'all 0.3s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-4px)';
          e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.08)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.04)';
        }}>
          <div style={{ fontSize: '28px' }}>🚚</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4CAF50' }}>{stats.deliveredOrders}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Delivered</div>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #ffffff, #ffebee)',
          padding: '18px',
          borderRadius: '16px',
          borderLeft: '4px solid #f44336',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
          transition: 'all 0.3s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-4px)';
          e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.08)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.04)';
        }}>
          <div style={{ fontSize: '28px' }}>⚠️</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#f44336' }}>{stats.lowStockItems}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Low Stock</div>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #ffffff, #fce4ec)',
          padding: '18px',
          borderRadius: '16px',
          borderLeft: '4px solid #FF6B6B',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
          transition: 'all 0.3s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-4px)';
          e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.08)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.04)';
        }}>
          <div style={{ fontSize: '28px' }}>⭐</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#FF6B6B' }}>{stats.pendingReviews}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Pending Reviews</div>
        </div>
      </div>

      {/* ===== CHARTS SECTION ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '20px',
        marginBottom: '25px'
      }}>

        {/* WEEKLY ORDERS CHART */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '20px',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)'
        }}>
          <h3 style={{
            fontSize: '16px',
            color: '#4a1a2a',
            fontWeight: 'bold',
            marginBottom: '15px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span style={{ fontSize: '20px' }}>📈</span>
            Weekly Orders
          </h3>
          <div style={{ height: '200px' }}>
            <Bar data={weeklyChartData} options={weeklyChartOptions} />
          </div>
        </div>

        {/* ORDER STATUS CHART */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '20px',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)'
        }}>
          <h3 style={{
            fontSize: '16px',
            color: '#4a1a2a',
            fontWeight: 'bold',
            marginBottom: '15px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span style={{ fontSize: '20px' }}>🎯</span>
            Order Status Distribution
          </h3>
          <div style={{ height: '200px', display: 'flex', justifyContent: 'center' }}>
            <Doughnut data={statusChartData} options={statusChartOptions} />
          </div>
        </div>
      </div>

      {/* ===== RECENT ORDERS & LOW STOCK ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '20px',
        marginBottom: '25px'
      }}>

        {/* Recent Orders */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '20px',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '15px'
          }}>
            <h3 style={{
              fontSize: '16px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <span style={{ fontSize: '20px' }}>📋</span>
              Recent Orders
            </h3>
            <button
              onClick={() => navigate('/staff/orders')}
              style={{
                color: '#d81b60',
                fontSize: '12px',
                fontWeight: '600',
                background: 'none',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              View All →
            </button>
          </div>

          {recentOrders.length > 0 ? (
            recentOrders.map((order, index) => {
              const customerName = getCustomerName(order);
              return (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 0',
                    borderBottom: index < recentOrders.length - 1 ? '1px solid #fce4ec' : 'none',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#fdf2f5';
                    e.currentTarget.style.paddingLeft = '8px';
                    e.currentTarget.style.borderRadius = '8px';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.paddingLeft = '0';
                    e.currentTarget.style.borderRadius = '0';
                  }}
                  onClick={() => navigate('/staff/orders')}
                >
                  <div>
                    <div style={{ fontWeight: '600', color: '#4a1a2a' }}>
                      {customerName}
                    </div>
                    <div style={{ fontSize: '11px', color: '#5d3a4a' }}>
                      {order.id || order._id || '#' + (index + 1)}
                    </div>
                  </div>
                  <div style={{
                    display: 'flex',
                    gap: '10px',
                    alignItems: 'center'
                  }}>
                    <span style={{
                      fontWeight: '600',
                      color: '#d81b60',
                      fontSize: '14px'
                    }}>
                      Rs. {(order.total || 0).toLocaleString()}
                    </span>
                    <span style={{
                      padding: '2px 10px',
                      borderRadius: '12px',
                      fontSize: '10px',
                      fontWeight: '600',
                      backgroundColor: getStatusColor(order.status) + '20',
                      color: getStatusColor(order.status)
                    }}>
                      {getStatusEmoji(order.status)} {order.status}
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div style={{ textAlign: 'center', padding: '20px', color: '#5d3a4a' }}>
              No orders yet.
            </div>
          )}
        </div>

        {/* Low Stock List */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '20px',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          borderLeft: '4px solid #f44336',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '15px'
          }}>
            <h3 style={{
              fontSize: '16px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <span style={{ fontSize: '20px' }}>⚠️</span>
              Low Stock Items
            </h3>
            <button
              onClick={() => navigate('/staff/inventory')}
              style={{
                color: '#d81b60',
                fontSize: '12px',
                fontWeight: '600',
                background: 'none',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              View All →
            </button>
          </div>

          {lowStockItems.length > 0 ? (
            lowStockItems.map((item, index) => {
              const isCritical = item.quantity < 5;
              const itemName = typeof item.name === 'string' ? item.name : 'Item';
              const quantity = typeof item.quantity === 'number' ? item.quantity : 0;
              
              return (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 0',
                    borderBottom: index < lowStockItems.length - 1 ? '1px solid #fce4ec' : 'none'
                  }}
                >
                  <span style={{ color: '#4a1a2a', fontWeight: '500' }}>
                    {itemName}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: '60px',
                      height: '6px',
                      backgroundColor: '#f5f0eb',
                      borderRadius: '3px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        width: `${Math.min((quantity / 20) * 100, 100)}%`,
                        height: '100%',
                        backgroundColor: isCritical ? '#f44336' : '#FF9800',
                        borderRadius: '3px',
                        transition: 'width 0.5s ease'
                      }} />
                    </div>
                    <span style={{
                      padding: '2px 10px',
                      borderRadius: '12px',
                      fontSize: '11px',
                      fontWeight: '600',
                      backgroundColor: isCritical ? '#ffebee' : '#fff3e0',
                      color: isCritical ? '#c62828' : '#e65100',
                      minWidth: '55px',
                      textAlign: 'center'
                    }}>
                      {quantity} units
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div style={{ textAlign: 'center', padding: '20px', color: '#4CAF50' }}>
              ✅ All items are well stocked!
            </div>
          )}
        </div>
      </div>

      {/* ===== PENDING REVIEWS ===== */}
      <div style={{
        backgroundColor: '#ffffff',
        padding: '20px',
        borderRadius: '16px',
        border: '1px solid #fce4ec',
        boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
        marginBottom: '25px'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '15px'
        }}>
          <h3 style={{
            fontSize: '16px',
            color: '#4a1a2a',
            fontWeight: 'bold',
            margin: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span style={{ fontSize: '20px' }}>⭐</span>
            Pending Reviews
          </h3>
          <button
            onClick={() => navigate('/staff/reviews')}
            style={{
              color: '#d81b60',
              fontSize: '12px',
              fontWeight: '600',
              background: 'none',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            View All →
          </button>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '15px'
        }}>
          {pendingReviews.length > 0 ? (
            pendingReviews.map((review, index) => {
              const reviewName = typeof review.name === 'string' ? review.name : 'Customer';
              const reviewComment = typeof review.comment === 'string' ? review.comment : 'No comment';
              const reviewRating = typeof review.rating === 'number' ? review.rating : 5;
              
              return (
                <div
                  key={index}
                  style={{
                    padding: '15px',
                    backgroundColor: '#fdf2f5',
                    borderRadius: '12px',
                    border: '1px solid #fce4ec',
                    transition: 'all 0.3s ease'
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
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <span style={{ fontWeight: '600', color: '#4a1a2a' }}>
                      {reviewName}
                    </span>
                    <span style={{
                      color: '#C9A227',
                      fontSize: '14px'
                    }}>
                      {'★'.repeat(reviewRating)}
                    </span>
                  </div>
                  <p style={{
                    fontSize: '13px',
                    color: '#5d3a4a',
                    margin: '8px 0 0',
                    fontStyle: 'italic'
                  }}>
                    "{reviewComment}"
                  </p>
                  <button
                    onClick={() => navigate('/staff/reviews')}
                    style={{
                      marginTop: '10px',
                      padding: '4px 16px',
                      backgroundColor: '#d81b60',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '12px',
                      fontSize: '12px',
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
                    Reply →
                  </button>
                </div>
              );
            })
          ) : (
            <div style={{ textAlign: 'center', padding: '20px', color: '#4CAF50', gridColumn: '1 / -1' }}>
              ✅ All reviews have been replied to!
            </div>
          )}
        </div>
      </div>

      {/* ===== QUICK LINKS ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '12px'
      }}>
        {[
          { icon: '📦', label: 'Orders', path: '/staff/orders', color: '#2196F3' },
          { icon: '📋', label: 'Inventory', path: '/staff/inventory', color: '#4CAF50' },
          { icon: '🚚', label: 'Delivery', path: '/staff/delivery', color: '#FF9800' },
          { icon: '⭐', label: 'Reviews', path: '/staff/reviews', color: '#FF6B6B' },
          { icon: '👤', label: 'Profile', path: '/staff/profile', color: '#9C27B0' },
          { icon: '⚙️', label: 'Settings', path: '/staff/settings', color: '#3F51B5' },
          { icon: '🔔', label: 'Notifications', path: '/staff/notifications', color: '#FF9800' }
        ].map((link, index) => (
          <button
            key={index}
            onClick={() => navigate(link.path)}
            style={{
              padding: '15px',
              backgroundColor: '#ffffff',
              border: '1px solid #fce4ec',
              borderRadius: '12px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              color: '#4a1a2a',
              transition: 'all 0.3s ease',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.04)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.08)';
              e.currentTarget.style.borderColor = link.color;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.04)';
              e.currentTarget.style.borderColor = '#fce4ec';
            }}
          >
            <span style={{ fontSize: '28px' }}>{link.icon}</span>
            <span>{link.label}</span>
          </button>
        ))}
      </div>

      {/* ===== ANIMATION KEYFRAMES ===== */}
      <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes float-letter {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
        .sprinkle-letter {
          animation: float-letter 3s ease-in-out infinite;
        }
      `}</style>

    </div>
  );
}

export default StaffDashboard;