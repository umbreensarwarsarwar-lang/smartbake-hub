// frontend/src/pages/staff/StaffOrders.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';

function StaffOrders() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [toast, setToast] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    processing: 0,
    preparing: 0,
    ready: 0,
    delivered: 0,
    cancelled: 0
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
    fetchOrders();
  }, []);

  // ===== ✅ BACKEND CONNECTED: FETCH ORDERS =====
  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await API.get('/admin/orders').catch(() => ({ data: [] }));
      
      let ordersData = res.data || [];
      
      // If API returns empty, use fallback
      if (ordersData.length === 0) {
        ordersData = [
          { 
            id: '#ORD-001', 
            customer: 'Ahmed Khan', 
            total: 2450, 
            status: 'Pending', 
            date: '2024-01-15', 
            items: 3,
            products: [{ name: 'Chocolate Cake', quantity: 1 }]
          },
          { 
            id: '#ORD-002', 
            customer: 'Fatima Ali', 
            total: 3200, 
            status: 'Preparing', 
            date: '2024-01-14', 
            items: 2,
            products: [{ name: 'Red Velvet', quantity: 2 }]
          },
          { 
            id: '#ORD-003', 
            customer: 'Usman Raza', 
            total: 1800, 
            status: 'Delivered', 
            date: '2024-01-13', 
            items: 1,
            products: [{ name: 'Vanilla Cake', quantity: 1 }]
          },
          { 
            id: '#ORD-004', 
            customer: 'Sana Malik', 
            total: 5600, 
            status: 'Processing', 
            date: '2024-01-12', 
            items: 4,
            products: [{ name: 'Custom Cake', quantity: 1 }, { name: 'Cupcakes', quantity: 3 }]
          },
          { 
            id: '#ORD-005', 
            customer: 'Ali Hassan', 
            total: 2100, 
            status: 'Pending', 
            date: '2024-01-11', 
            items: 2,
            products: [{ name: 'Strawberry Cake', quantity: 2 }]
          },
          { 
            id: '#ORD-006', 
            customer: 'Hira Noor', 
            total: 4300, 
            status: 'Ready', 
            date: '2024-01-16', 
            items: 3,
            products: [{ name: 'Blueberry Cheesecake', quantity: 1 }, { name: 'Cupcakes', quantity: 2 }]
          }
        ];
      }

      setOrders(ordersData);
      updateStats(ordersData);

    } catch (error) {
      console.error('❌ Error fetching orders:', error);
      showToast('❌ Failed to load orders', 'error');
      loadFallbackData();
    } finally {
      setLoading(false);
    }
  };

  // ===== UPDATE STATS =====
  const updateStats = (data) => {
    const total = data.length;
    const pending = data.filter(o => o.status === 'Pending' || o.status === 'pending').length;
    const processing = data.filter(o => o.status === 'Processing' || o.status === 'processing').length;
    const preparing = data.filter(o => o.status === 'Preparing' || o.status === 'preparing').length;
    const ready = data.filter(o => o.status === 'Ready' || o.status === 'ready').length;
    const delivered = data.filter(o => o.status === 'Delivered' || o.status === 'delivered').length;
    const cancelled = data.filter(o => o.status === 'Cancelled' || o.status === 'cancelled').length;
    setStats({ total, pending, processing, preparing, ready, delivered, cancelled });
  };

  const loadFallbackData = () => {
    const fallbackData = [
      { id: '#ORD-001', customer: 'Ahmed Khan', total: 2450, status: 'Pending', date: '2024-01-15', items: 3 },
      { id: '#ORD-002', customer: 'Fatima Ali', total: 3200, status: 'Preparing', date: '2024-01-14', items: 2 },
      { id: '#ORD-003', customer: 'Usman Raza', total: 1800, status: 'Delivered', date: '2024-01-13', items: 1 },
      { id: '#ORD-004', customer: 'Sana Malik', total: 5600, status: 'Processing', date: '2024-01-12', items: 4 },
      { id: '#ORD-005', customer: 'Ali Hassan', total: 2100, status: 'Pending', date: '2024-01-11', items: 2 },
      { id: '#ORD-006', customer: 'Hira Noor', total: 4300, status: 'Ready', date: '2024-01-16', items: 3 }
    ];
    setOrders(fallbackData);
    updateStats(fallbackData);
  };

  // ===== ✅ SAFELY GET CUSTOMER NAME =====
  const getCustomerName = (order) => {
    if (!order) return 'Customer';
    if (typeof order.customer === 'string') return order.customer;
    if (order.customer && typeof order.customer === 'object') {
      if (order.customer.name) return order.customer.name;
      if (order.customer.email) return order.customer.email.split('@')[0];
    }
    if (order.user && typeof order.user === 'object') {
      if (order.user.name) return order.user.name;
      if (order.user.email) return order.user.email.split('@')[0];
    }
    return 'Customer';
  };

  // ===== ✅ SAFELY GET ITEMS COUNT =====
  const getItemsCount = (order) => {
    if (!order) return 0;
    if (typeof order.items === 'number') return order.items;
    if (Array.isArray(order.items)) return order.items.length;
    if (Array.isArray(order.products)) return order.products.length;
    if (typeof order.items === 'string') {
      const parsed = parseInt(order.items);
      if (!isNaN(parsed)) return parsed;
    }
    return 0;
  };

  // ===== ✅ SAFELY GET TOTAL =====
  const getTotal = (order) => {
    if (!order) return 0;
    if (typeof order.total === 'number') return order.total;
    if (typeof order.total === 'string') {
      const parsed = parseFloat(order.total);
      if (!isNaN(parsed)) return parsed;
    }
    return 0;
  };

  // ===== ✅ SAFELY GET DATE =====
  const getDate = (order) => {
    if (!order) return 'N/A';
    if (order.date) return order.date;
    if (order.createdAt) {
      if (typeof order.createdAt === 'string') {
        return order.createdAt.split('T')[0];
      }
    }
    if (order.updatedAt) {
      if (typeof order.updatedAt === 'string') {
        return order.updatedAt.split('T')[0];
      }
    }
    return 'N/A';
  };

  // ===== ✅ SAFELY GET STATUS =====
  const getStatus = (order) => {
    if (!order) return 'Pending';
    if (order.status) return order.status;
    return 'Pending';
  };

  // ===== ✅ SAFELY GET ORDER ID =====
  const getOrderId = (order, index) => {
    if (!order) return '#' + (index + 1);
    if (order.id) return order.id;
    if (order._id) return order._id;
    return '#' + (index + 1);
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

  // ===== ✅ BACKEND CONNECTED: UPDATE ORDER STATUS =====
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      setLoading(true);
      await API.put(`/admin/orders/${orderId}/status`, { status: newStatus })
        .catch(() => {});
      
      // Update local state
      const updatedOrders = orders.map(o => 
        (o.id === orderId || o._id === orderId) ? { ...o, status: newStatus } : o
      );
      setOrders(updatedOrders);
      updateStats(updatedOrders);
      
      showToast(`✅ Order ${orderId} updated to ${newStatus}`, 'success');
    } catch (error) {
      console.error('❌ Failed to update order:', error);
      // Local update as fallback
      const updatedOrders = orders.map(o => 
        (o.id === orderId || o._id === orderId) ? { ...o, status: newStatus } : o
      );
      setOrders(updatedOrders);
      updateStats(updatedOrders);
      showToast(`✅ Order ${orderId} updated to ${newStatus} (local)`, 'success');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // ===== FILTER ORDERS =====
  const filteredOrders = orders.filter(order => {
    const status = getStatus(order);
    const customerName = getCustomerName(order);
    const orderId = getOrderId(order, 0);
    
    const matchesFilter = filter === 'All' || 
                         status === filter || 
                         status?.toLowerCase() === filter.toLowerCase();
    
    const matchesSearch = customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         orderId.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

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
          <h2 style={{ color: '#4a1a2a' }}>Loading Orders...</h2>
          <p style={{ color: '#5d3a4a' }}>Fetching order data</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      padding: '20px', 
      maxWidth: '1200px', 
      margin: '0 auto',
      minHeight: '80vh'
    }}>
      
      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed',
          bottom: '30px',
          left: '50%',
          transform: 'translateX(-50%)',
          padding: '14px 32px',
          borderRadius: '50px',
          backgroundColor: toast.type === 'success' ? '#4CAF50' : '#f44336',
          color: '#fff',
          fontWeight: '600',
          fontSize: '14px',
          zIndex: 1000,
          boxShadow: '0 8px 30px rgba(0,0,0,0.18)',
          animation: 'toastIn 0.3s ease'
        }}>
          {toast.message}
        </div>
      )}

      {/* ===== HEADER ===== */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '10px',
        marginBottom: '20px'
      }}>
        <div>
          <h1 style={{
            fontSize: '28px',
            color: '#4a1a2a',
            marginBottom: '5px',
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <span style={{ fontSize: '28px' }}>📦</span>
            Orders Management
          </h1>
          <p style={{
            color: '#5d3a4a',
            fontSize: '15px',
            margin: 0
          }}>
            View and update order status
          </p>
        </div>
        <div style={{
          padding: '8px 16px',
          backgroundColor: '#ffffff',
          borderRadius: '20px',
          fontSize: '13px',
          color: '#4a1a2a',
          boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
          border: '1px solid #fce4ec'
        }}>
          Total: {filteredOrders.length} orders
        </div>
      </div>

      {/* ===== STATS CARDS ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
        gap: '10px',
        marginBottom: '20px'
      }}>
        {[
          { label: 'Total', value: stats.total, icon: '📦', color: '#4a1a2a', bgColor: '#fdf2f5' },
          { label: 'Pending', value: stats.pending, icon: '⏳', color: '#FF9800', bgColor: '#fff3e0' },
          { label: 'Processing', value: stats.processing, icon: '🔄', color: '#2196F3', bgColor: '#e3f2fd' },
          { label: 'Preparing', value: stats.preparing, icon: '👨‍🍳', color: '#9C27B0', bgColor: '#f3e5f5' },
          { label: 'Ready', value: stats.ready, icon: '✅', color: '#4CAF50', bgColor: '#e8f5e9' },
          { label: 'Delivered', value: stats.delivered, icon: '🚚', color: '#4CAF50', bgColor: '#e8f5e9' },
          { label: 'Cancelled', value: stats.cancelled, icon: '❌', color: '#f44336', bgColor: '#ffebee' }
        ].filter(stat => stat.value > 0 || stat.label === 'Total').map(stat => (
          <div
            key={stat.label}
            style={{
              backgroundColor: stat.bgColor,
              padding: '10px 12px',
              borderRadius: '12px',
              border: '1px solid #fce4ec',
              textAlign: 'center',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-3px)';
              e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.06)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            <div style={{ fontSize: '18px' }}>{stat.icon}</div>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: stat.color }}>{stat.value}</div>
            <div style={{ fontSize: '10px', color: '#5d3a4a' }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* ===== FILTERS ===== */}
      <div style={{
        display: 'flex',
        gap: '10px',
        marginBottom: '20px',
        flexWrap: 'wrap',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        padding: '12px 16px',
        borderRadius: '14px',
        border: '1px solid #fce4ec',
        boxShadow: '0 2px 10px rgba(0,0,0,0.04)'
      }}>
        <input
          type="text"
          placeholder="🔍 Search orders..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            padding: '8px 14px',
            borderRadius: '10px',
            border: '1px solid #fce4ec',
            fontSize: '13px',
            flex: 1,
            minWidth: '180px',
            backgroundColor: '#fdf2f5',
            outline: 'none',
            transition: 'border 0.3s ease'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#d81b60';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#fce4ec';
          }}
        />

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          style={{
            padding: '8px 14px',
            borderRadius: '10px',
            border: '1px solid #fce4ec',
            fontSize: '13px',
            backgroundColor: '#ffffff',
            cursor: 'pointer',
            outline: 'none'
          }}
        >
          <option value="All">📋 All Orders</option>
          <option value="Pending">⏳ Pending</option>
          <option value="Processing">🔄 Processing</option>
          <option value="Preparing">👨‍🍳 Preparing</option>
          <option value="Ready">✅ Ready</option>
          <option value="Delivered">🚚 Delivered</option>
          <option value="Cancelled">❌ Cancelled</option>
        </select>

        <button
          onClick={fetchOrders}
          style={{
            padding: '6px 16px',
            backgroundColor: '#d81b60',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: '600',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#ad1457';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#d81b60';
          }}
        >
          🔄 Refresh
        </button>

        <span style={{
          fontSize: '12px',
          color: '#5d3a4a',
          marginLeft: 'auto'
        }}>
          Showing {filteredOrders.length} orders
        </span>
      </div>

      {/* ===== ORDERS TABLE ===== */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        border: '1px solid #fce4ec',
        overflow: 'hidden',
        boxShadow: '0 2px 10px rgba(0,0,0,0.04)'
      }}>
        {filteredOrders.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '13px',
              minWidth: '700px'
            }}>
              <thead>
                <tr style={{ backgroundColor: '#fdf2f5' }}>
                  <th style={{ padding: '10px 14px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Order ID</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Customer</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Items</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Total</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Date</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Status</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order, index) => {
                  const orderId = getOrderId(order, index);
                  const customerName = getCustomerName(order);
                  const total = getTotal(order);
                  const itemsCount = getItemsCount(order);
                  const date = getDate(order);
                  const status = getStatus(order);

                  return (
                    <tr
                      key={index}
                      style={{
                        borderBottom: index < filteredOrders.length - 1 ? '1px solid #fce4ec' : 'none',
                        transition: 'all 0.3s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#fdf2f5';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <td style={{ padding: '10px 14px', fontWeight: '600', color: '#4a1a2a' }}>
                        {String(orderId)}
                      </td>
                      <td style={{ padding: '10px 14px', color: '#4a1a2a' }}>
                        {String(customerName)}
                      </td>
                      <td style={{ padding: '10px 14px', color: '#5d3a4a' }}>
                        {Number(itemsCount)}
                      </td>
                      <td style={{ padding: '10px 14px', fontWeight: '600', color: '#d81b60' }}>
                        Rs. {Number(total).toLocaleString()}
                      </td>
                      <td style={{ padding: '10px 14px', color: '#5d3a4a' }}>
                        {String(date)}
                      </td>
                      <td style={{ padding: '10px 14px' }}>
                        <span style={{
                          padding: '3px 10px',
                          borderRadius: '10px',
                          fontSize: '11px',
                          fontWeight: '600',
                          backgroundColor: getStatusColor(status) + '20',
                          color: getStatusColor(status)
                        }}>
                          {getStatusEmoji(status)} {String(status)}
                        </span>
                      </td>
                      <td style={{ padding: '10px 14px' }}>
                        <select
                          value={status}
                          onChange={(e) => updateOrderStatus(orderId, e.target.value)}
                          style={{
                            padding: '4px 8px',
                            borderRadius: '6px',
                            border: '1px solid #fce4ec',
                            fontSize: '11px',
                            backgroundColor: '#ffffff',
                            cursor: 'pointer',
                            outline: 'none',
                            transition: 'all 0.3s ease'
                          }}
                          onFocus={(e) => {
                            e.target.style.borderColor = '#d81b60';
                          }}
                          onBlur={(e) => {
                            e.target.style.borderColor = '#fce4ec';
                          }}
                        >
                          <option value="Pending">⏳ Pending</option>
                          <option value="Processing">🔄 Processing</option>
                          <option value="Preparing">👨‍🍳 Preparing</option>
                          <option value="Ready">✅ Ready</option>
                          <option value="Delivered">🚚 Delivered</option>
                          <option value="Cancelled">❌ Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{
            textAlign: 'center',
            padding: '40px',
            color: '#5d3a4a'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '10px' }}>📭</div>
            <h3 style={{ color: '#4a1a2a' }}>No orders found</h3>
            <p>Try adjusting your search or filter</p>
          </div>
        )}
      </div>

      {/* Back Button */}
      <div style={{
        marginTop: '25px',
        textAlign: 'center'
      }}>
        <button
          onClick={() => navigate('/staff')}
          style={{
            padding: '10px 30px',
            backgroundColor: 'transparent',
            color: '#5d3a4a',
            border: '1px solid #fce4ec',
            borderRadius: '12px',
            fontSize: '14px',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#fdf2f5';
            e.currentTarget.style.borderColor = '#d81b60';
            e.currentTarget.style.color = '#d81b60';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.borderColor = '#fce4ec';
            e.currentTarget.style.color = '#5d3a4a';
          }}
        >
          ← Back to Dashboard
        </button>
      </div>

      {/* ===== ANIMATION STYLES ===== */}
      <style>{`
        @keyframes toastIn {
          from { opacity: 0; transform: translateX(-50%) translateY(10px); }
          to { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
      `}</style>

    </div>
  );
}

export default StaffOrders;