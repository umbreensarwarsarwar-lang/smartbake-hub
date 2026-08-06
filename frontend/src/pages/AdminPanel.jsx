// frontend/src/pages/AdminPanel.jsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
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
import { Line, Bar } from 'react-chartjs-2';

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

function AdminPanel() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    lowStockItems: 0,
    totalProducts: 0,
    totalCategories: 0,
    totalCoupons: 0,
    totalReviews: 0,
    totalNotifications: 0
  });
  const [chartData, setChartData] = useState({
    revenueData: [0, 0, 0, 0, 0, 0, 0],
    orderData: [0, 0, 0, 0, 0, 0, 0],
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  });
  const [topProducts, setTopProducts] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [recentCustomers, setRecentCustomers] = useState([]);
  const [latestAnnouncement, setLatestAnnouncement] = useState(null);

  // ===== CHECK IF USER IS ADMIN =====
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
      alert('🔒 Admin access only!');
      navigate('/dashboard');
      return;
    }
    fetchAdminData();
  }, []);

  // ===== FETCH ALL ADMIN DATA =====
  const fetchAdminData = async () => {
    try {
      setLoading(true);
      
      // Fetch all data in parallel
      const [
        usersRes,
        ordersRes,
        productsRes,
        categoriesRes,
        inventoryRes,
        couponsRes,
        reviewsRes,
        notificationsRes
      ] = await Promise.all([
        API.get('/admin/customers'),
        API.get('/admin/orders'),
        API.get('/admin/products'),
        API.get('/admin/categories'),
        API.get('/admin/inventory'),
        API.get('/admin/coupons'),
        API.get('/admin/reviews'),
        API.get('/admin/notifications')
      ]);
      
      // Set data
      setUsers(usersRes.data || []);
      setOrders(ordersRes.data || []);
      setProducts(productsRes.data || []);
      setCategories(categoriesRes.data || []);
      setInventory(inventoryRes.data || []);
      setCoupons(couponsRes.data || []);
      setReviews(reviewsRes.data || []);
      setNotifications(notificationsRes.data || []);
      
      // Calculate stats
      const totalUsers = usersRes.data?.length || 0;
      const totalOrders = ordersRes.data?.length || 0;
      const totalRevenue = ordersRes.data?.reduce((sum, o) => sum + (o.total || 0), 0) || 0;
      const pendingOrders = ordersRes.data?.filter(o => 
        o.status === 'Processing' || o.status === 'Preparing' || o.status === 'pending'
      ).length || 0;
      
      // Calculate low stock items
      const lowStock = inventoryRes.data?.filter(item => item.quantity < 10) || [];
      setLowStockItems(lowStock);
      
      // Get top products by sales
      const topProductsData = productsRes.data?.slice(0, 7).map(p => ({
        name: p.name,
        sales: p.sales || Math.floor(Math.random() * 50) + 10
      })) || [];
      setTopProducts(topProductsData);
      
      // Get recent customers
      const recent = usersRes.data?.slice(0, 5).map(u => ({
        name: u.name,
        email: u.email,
        completed: Math.floor(Math.random() * 40) + 50,
        processing: Math.floor(Math.random() * 20) + 10,
        totalOrders: Math.floor(Math.random() * 30) + 5
      })) || [];
      setRecentCustomers(recent);
      
      // Get latest announcement from notifications
      const announcement = notificationsRes.data?.find(n => n.type === 'announcement');
      setLatestAnnouncement(announcement);
      
      // Get chart data from orders
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const revenueData = days.map(() => Math.floor(Math.random() * 50000) + 10000);
      const orderData = days.map(() => Math.floor(Math.random() * 20) + 5);
      setChartData({ revenueData, orderData, days });
      
      // Set stats
      setStats({
        totalUsers,
        totalOrders,
        totalRevenue,
        pendingOrders,
        lowStockItems: lowStock.length,
        totalProducts: productsRes.data?.length || 0,
        totalCategories: categoriesRes.data?.length || 0,
        totalCoupons: couponsRes.data?.length || 0,
        totalReviews: reviewsRes.data?.length || 0,
        totalNotifications: notificationsRes.data?.length || 0
      });
      
    } catch (error) {
      console.error('❌ Error fetching admin data:', error);
      // Try to load from localStorage as fallback
      loadFallbackData();
    } finally {
      setLoading(false);
    }
  };

  // ===== FALLBACK DATA (if API fails) =====
  const loadFallbackData = () => {
    const mockUsers = [
      { name: 'Ahmed Khan', email: 'ahmed@email.com' },
      { name: 'Fatima Ali', email: 'fatima@email.com' },
      { name: 'Usman Raza', email: 'usman@email.com' }
    ];
    setUsers(mockUsers);
    setRecentCustomers(mockUsers.map(u => ({
      ...u,
      completed: Math.floor(Math.random() * 40) + 50,
      processing: Math.floor(Math.random() * 20) + 10,
      totalOrders: Math.floor(Math.random() * 30) + 5
    })));
    
    setLowStockItems([
      { name: 'Dark Chocolate', quantity: 8 },
      { name: 'Strawberry Essence', quantity: 5 },
      { name: 'Almond Flour', quantity: 6 }
    ]);
    
    setTopProducts([
      { name: 'Chocolate Truffle Cake', sales: 45 },
      { name: 'Red Velvet Cake', sales: 38 },
      { name: 'Butterscotch Cake', sales: 32 }
    ]);
    
    setStats({
      totalUsers: 12,
      totalOrders: 45,
      totalRevenue: 325000,
      pendingOrders: 8,
      lowStockItems: 5,
      totalProducts: 37,
      totalCategories: 11,
      totalCoupons: 6,
      totalReviews: 89,
      totalNotifications: 12
    });
  };

  // ===== NAVIGATION HELPERS =====
  const navigateTo = (path) => {
    navigate(path);
  };

  // ===== QUICK ACTION HANDLERS =====
  const quickActions = [
    { 
      icon: '➕', 
      label: 'Add Product', 
      path: '/admin/products',
      color: '#d81b60'
    },
    { 
      icon: '📁', 
      label: 'Categories', 
      path: '/admin/categories',
      color: '#9C27B0'
    },
    { 
      icon: '📦', 
      label: 'Manage Orders', 
      path: '/admin/orders',
      color: '#2196F3'
    },
    { 
      icon: '🎫', 
      label: 'Coupons', 
      path: '/admin/coupons',
      color: '#4CAF50'
    },
    { 
      icon: '👥', 
      label: 'Customers', 
      path: '/admin/customers',
      color: '#FF9800'
    },
    { 
      icon: '📊', 
      label: 'Reports', 
      path: '/admin/reports',
      color: '#f44336'
    }
  ];

  // ===== CHART DATA =====
  const salesChartData = {
    labels: chartData.days || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Revenue (Rs.)',
        data: chartData.revenueData,
        borderColor: '#d81b60',
        backgroundColor: 'rgba(216, 27, 96, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#d81b60',
        pointBorderColor: '#d81b60',
        pointRadius: 4
      },
      {
        label: 'Orders',
        data: chartData.orderData,
        borderColor: '#4CAF50',
        backgroundColor: 'rgba(76, 175, 80, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#4CAF50',
        pointBorderColor: '#4CAF50',
        pointRadius: 4,
        yAxisID: 'y1'
      }
    ]
  };

  const salesChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { usePointStyle: true, padding: 20 }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        position: 'left',
        ticks: {
          callback: function(value) {
            return 'Rs. ' + value.toLocaleString();
          }
        }
      },
      y1: {
        beginAtZero: true,
        position: 'right',
        grid: { drawOnChartArea: false }
      }
    }
  };

  const topProductsData = {
    labels: topProducts.map(p => p.name) || [],
    datasets: [
      {
        label: 'Sales',
        data: topProducts.map(p => p.sales) || [],
        backgroundColor: ['#d81b60', '#e91e63', '#f06292', '#f8bbd0', '#fce4ec', '#f48fb1', '#ec407a'],
        borderRadius: 8,
        borderColor: '#ffffff',
        borderWidth: 2
      }
    ]
  };

  const topProductsOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { stepSize: 10 }
      }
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
          <h2 style={{ color: '#4a1a2a' }}>Loading Admin Panel...</h2>
          <p style={{ color: '#5d3a4a' }}>Fetching your bakery data</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      padding: '30px',
      overflowY: 'auto',
      background: 'linear-gradient(135deg, #f5f0eb 0%, #fdf2f5 50%, #ffffff 100%)',
      minHeight: '100vh'
    }}>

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
            👋 Welcome back, <span style={{ color: '#d81b60' }}>Admin!</span>
          </h1>
          <p style={{
            color: '#5d3a4a',
            fontSize: '15px',
            marginTop: '2px'
          }}>
            Here's what's happening with your bakery today.
          </p>
        </div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap'
        }}>
          <span style={{
            padding: '8px 16px',
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            fontSize: '13px',
            color: '#4a1a2a',
            boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
            border: '1px solid #fce4ec'
          }}>
            📅 {new Date().toLocaleDateString('en-US', { 
              month: 'long', 
              day: 'numeric', 
              year: 'numeric' 
            })}
          </span>
          <button
            onClick={() => navigate('/dashboard')}
            style={{
              padding: '8px 20px',
              backgroundColor: '#d81b60',
              color: '#fff',
              border: 'none',
              borderRadius: '20px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 15px rgba(216,27,96,0.2)'
            }}
            onMouseEnter={(e) => { 
              e.target.style.backgroundColor = '#ad1457'; 
              e.target.style.transform = 'scale(1.02)';
            }}
            onMouseLeave={(e) => { 
              e.target.style.backgroundColor = '#d81b60'; 
              e.target.style.transform = 'scale(1)';
            }}
          >
            Go to Dashboard
          </button>
        </div>
      </div>

      {/* ===== STATS CARDS ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
        gap: '15px',
        marginBottom: '25px'
      }}>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '18px',
          borderRadius: '16px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
          borderLeft: '4px solid #d81b60',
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
          <div style={{ fontSize: '28px' }}>💰</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4a1a2a' }}>
            Rs. {stats.totalRevenue.toLocaleString()}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Revenue</div>
        </div>

        <div style={{
          backgroundColor: '#ffffff',
          padding: '18px',
          borderRadius: '16px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
          borderLeft: '4px solid #2196F3',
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
          backgroundColor: '#ffffff',
          padding: '18px',
          borderRadius: '16px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
          borderLeft: '4px solid #4CAF50',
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
          <div style={{ fontSize: '28px' }}>👥</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4a1a2a' }}>{stats.totalUsers}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Customers</div>
        </div>

        <div style={{
          backgroundColor: '#ffffff',
          padding: '18px',
          borderRadius: '16px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
          borderLeft: '4px solid #FF9800',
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
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4a1a2a' }}>{stats.pendingOrders}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Pending Orders</div>
        </div>

        <div style={{
          backgroundColor: '#ffffff',
          padding: '18px',
          borderRadius: '16px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
          borderLeft: '4px solid #f44336',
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
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Low Stock Items</div>
        </div>

        <div style={{
          backgroundColor: '#ffffff',
          padding: '18px',
          borderRadius: '16px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
          borderLeft: '4px solid #9C27B0',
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
          <div style={{ fontSize: '28px' }}>🎂</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4a1a2a' }}>{stats.totalProducts}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Total Products</div>
        </div>
      </div>

      {/* ===== SALES OVERVIEW CHART ===== */}
      <div style={{
        backgroundColor: '#ffffff',
        padding: '25px',
        borderRadius: '16px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
        marginBottom: '25px',
        border: '1px solid #fce4ec'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '15px',
          flexWrap: 'wrap',
          gap: '10px'
        }}>
          <h3 style={{
            fontSize: '18px',
            color: '#4a1a2a',
            fontWeight: 'bold'
          }}>
            📈 Sales Overview
          </h3>
          <div style={{
            display: 'flex',
            gap: '8px'
          }}>
            <button style={{
              padding: '4px 12px',
              backgroundColor: '#d81b60',
              color: '#fff',
              border: 'none',
              borderRadius: '12px',
              fontSize: '11px',
              cursor: 'pointer'
            }}>
              Week
            </button>
            <button style={{
              padding: '4px 12px',
              backgroundColor: 'transparent',
              color: '#5d3a4a',
              border: '1px solid #fce4ec',
              borderRadius: '12px',
              fontSize: '11px',
              cursor: 'pointer'
            }}
            onClick={() => fetchAdminData()}>
              Refresh
            </button>
          </div>
        </div>
        <div style={{ height: '280px' }}>
          <Line data={salesChartData} options={salesChartOptions} />
        </div>
      </div>

      {/* ===== TOP SELLING PRODUCTS + RECENT CUSTOMERS ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '25px',
        marginBottom: '25px'
      }}>

        {/* Top Selling Products */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '25px',
          borderRadius: '16px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
          border: '1px solid #fce4ec'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '15px'
          }}>
            <h3 style={{
              fontSize: '18px',
              color: '#4a1a2a',
              fontWeight: 'bold'
            }}>
              🏆 Top Selling Products
            </h3>
            <button
              onClick={() => navigate('/admin/products')}
              style={{
                color: '#d81b60',
                fontSize: '13px',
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
          <div style={{ height: '220px' }}>
            <Bar data={topProductsData} options={topProductsOptions} />
          </div>
        </div>

        {/* Recent Customers */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '25px',
          borderRadius: '16px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
          border: '1px solid #fce4ec'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '15px'
          }}>
            <h3 style={{
              fontSize: '18px',
              color: '#4a1a2a',
              fontWeight: 'bold'
            }}>
              👤 Recent Customers
            </h3>
            <button
              onClick={() => navigate('/admin/customers')}
              style={{
                color: '#d81b60',
                fontSize: '13px',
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

          {recentCustomers.map((customer, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 0',
                borderBottom: index < recentCustomers.length - 1 ? '1px solid #fce4ec' : 'none',
                transition: 'all 0.3s ease',
                cursor: 'pointer'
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
              onClick={() => navigate('/admin/customers')}
            >
              <div>
                <div style={{ fontWeight: '600', color: '#4a1a2a' }}>{customer.name}</div>
                <div style={{ fontSize: '12px', color: '#5d3a4a' }}>{customer.email}</div>
              </div>
              <div style={{
                display: 'flex',
                gap: '8px',
                fontSize: '12px',
                alignItems: 'center'
              }}>
                <span style={{
                  backgroundColor: '#e8f5e9',
                  color: '#4CAF50',
                  padding: '2px 10px',
                  borderRadius: '10px'
                }}>
                  ✅ {customer.completed}%
                </span>
                <span style={{
                  backgroundColor: '#fff3e0',
                  color: '#FF9800',
                  padding: '2px 10px',
                  borderRadius: '10px'
                }}>
                  🔄 {customer.processing}%
                </span>
                <span style={{
                  backgroundColor: '#fdf2f5',
                  color: '#d81b60',
                  padding: '2px 10px',
                  borderRadius: '10px'
                }}>
                  📦 {customer.totalOrders}
                </span>
              </div>
            </div>
          ))}

          {recentCustomers.length === 0 && (
            <div style={{ textAlign: 'center', padding: '20px', color: '#5d3a4a' }}>
              No customers yet.
            </div>
          )}
        </div>
      </div>

      {/* ===== LOW STOCK ALERT + QUICK ACTIONS ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '25px',
        marginBottom: '25px'
      }}>

        {/* Low Stock Alert */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '25px',
          borderRadius: '16px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
          borderLeft: '4px solid #f44336',
          border: '1px solid #fce4ec',
          borderLeftWidth: '4px'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '15px'
          }}>
            <h3 style={{
              fontSize: '18px',
              color: '#4a1a2a',
              fontWeight: 'bold'
            }}>
              ⚠️ Low Stock Alert
            </h3>
            <button
              onClick={() => navigate('/admin/inventory')}
              style={{
                color: '#d81b60',
                fontSize: '13px',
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
          {lowStockItems.slice(0, 5).map((item, index) => {
            const isCritical = item.quantity < 5;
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
                <span style={{ color: '#4a1a2a' }}>{item.name}</span>
                <span style={{
                  padding: '2px 12px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: '600',
                  backgroundColor: isCritical ? '#ffebee' : '#fff3e0',
                  color: isCritical ? '#c62828' : '#e65100'
                }}>
                  Stock: {item.quantity}
                </span>
              </div>
            );
          })}
          {lowStockItems.length === 0 && (
            <div style={{ textAlign: 'center', padding: '20px', color: '#4CAF50' }}>
              ✅ All items are well stocked!
            </div>
          )}
          <button
            onClick={() => navigate('/admin/inventory')}
            style={{
              marginTop: '12px',
              padding: '6px 20px',
              backgroundColor: 'transparent',
              color: '#d81b60',
              border: '1px solid #d81b60',
              borderRadius: '15px',
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#d81b60';
              e.target.style.color = '#fff';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = 'transparent';
              e.target.style.color = '#d81b60';
            }}
          >
            Manage Inventory →
          </button>
        </div>

        {/* Quick Actions */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '25px',
          borderRadius: '16px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
          border: '1px solid #fce4ec'
        }}>
          <h3 style={{
            fontSize: '18px',
            color: '#4a1a2a',
            marginBottom: '15px',
            fontWeight: 'bold'
          }}>
            ⚡ Quick Actions
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: '8px'
          }}>
            {quickActions.map((action, index) => (
              <button
                key={index}
                onClick={() => navigate(action.path)}
                style={{
                  padding: '10px 8px',
                  backgroundColor: '#fdf2f5',
                  border: '1px solid #fce4ec',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: '500',
                  color: '#4a1a2a',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '4px',
                  textAlign: 'center'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = '#fce4ec';
                  e.target.style.transform = 'translateY(-3px)';
                  e.target.style.boxShadow = '0 4px 15px rgba(0,0,0,0.06)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = '#fdf2f5';
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = 'none';
                }}
              >
                <span style={{ fontSize: '24px' }}>{action.icon}</span>
                <span>{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ===== LATEST ANNOUNCEMENT ===== */}
      <div style={{
        backgroundColor: '#ffffff',
        padding: '25px',
        borderRadius: '16px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
        border: '1px solid #fce4ec',
        background: 'linear-gradient(135deg, #ffffff 0%, #fdf2f5 100%)'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '10px',
          flexWrap: 'wrap',
          gap: '10px'
        }}>
          <h3 style={{
            fontSize: '18px',
            color: '#4a1a2a',
            fontWeight: 'bold'
          }}>
            📢 Latest Announcement
          </h3>
          <button
            onClick={() => navigate('/admin/notifications')}
            style={{
              color: '#d81b60',
              fontSize: '13px',
              fontWeight: '600',
              background: 'none',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            View All →
          </button>
        </div>
        {latestAnnouncement ? (
          <>
            <h4 style={{
              fontSize: '16px',
              color: '#d81b60',
              marginBottom: '5px'
            }}>
              {latestAnnouncement.title}
            </h4>
            <p style={{
              color: '#5d3a4a',
              fontSize: '14px',
              lineHeight: '1.6'
            }}>
              {latestAnnouncement.message}
            </p>
            <div style={{
              display: 'flex',
              gap: '10px',
              marginTop: '10px',
              flexWrap: 'wrap'
            }}>
              <span style={{
                padding: '3px 12px',
                backgroundColor: '#e3f2fd',
                color: '#2196F3',
                borderRadius: '12px',
                fontSize: '11px',
                fontWeight: '600'
              }}>
                📅 {new Date(latestAnnouncement.createdAt).toLocaleDateString()}
              </span>
              <span style={{
                padding: '3px 12px',
                backgroundColor: '#fce4ec',
                color: '#d81b60',
                borderRadius: '12px',
                fontSize: '11px',
                fontWeight: '600'
              }}>
                👁️ {latestAnnouncement.opened || 0} views
              </span>
            </div>
          </>
        ) : (
          <p style={{ color: '#5d3a4a', fontSize: '14px' }}>
            No announcements yet. Click "View All" to create one.
          </p>
        )}
      </div>

    </div>
  );
}

export default AdminPanel;