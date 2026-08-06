import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function AdminOrders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [notification, setNotification] = useState(null);
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    deliveredOrders: 0,
    cancelledOrders: 0,
    totalRevenue: 0
  });

  // ===== CHECK ADMIN ACCESS =====
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
      alert('🔒 Admin access only!');
      navigate('/dashboard');
      return;
    }
    fetchOrders();
    fetchStats();
  }, []);

  // ===== FETCH ORDERS FROM BACKEND =====
  const fetchOrders = async () => {
    try {
      setLoading(true);
      console.log('📡 Fetching orders from backend...');
      const res = await API.get('/admin/orders');
      console.log('✅ Orders received:', res.data);
      setOrders(res.data);
    } catch (error) {
      console.error('❌ Error fetching orders:', error);
      setNotification({ type: 'error', message: '❌ Failed to load orders' });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // ===== FETCH STATS =====
  const fetchStats = async () => {
    try {
      const res = await API.get('/admin/orders/stats/summary');
      console.log('📊 Stats:', res.data);
      setStats(res.data);
    } catch (error) {
      console.error('❌ Error fetching stats:', error);
    }
  };

  // ===== UPDATE ORDER STATUS =====
  const updateStatus = async (orderId, newStatus) => {
    try {
      console.log(`📡 Updating order ${orderId} to ${newStatus}`);
      const res = await API.put(`/admin/orders/${orderId}/status`, { status: newStatus });
      console.log('✅ Status updated:', res.data);
      
      setNotification({ type: 'success', message: `✅ Order status updated to "${newStatus}"` });
      setTimeout(() => setNotification(null), 3000);
      
      // Refresh data
      await fetchOrders();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error updating status:', error);
      setNotification({ type: 'error', message: '❌ Failed to update order status' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // ===== DELETE ORDER =====
  const deleteOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to delete this order?')) return;
    
    try {
      console.log(`🗑️ Deleting order ${orderId}`);
      await API.delete(`/admin/orders/${orderId}`);
      
      setNotification({ type: 'success', message: '🗑️ Order deleted successfully!' });
      setTimeout(() => setNotification(null), 3000);
      
      await fetchOrders();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error deleting order:', error);
      setNotification({ type: 'error', message: '❌ Failed to delete order' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // ===== FILTER ORDERS =====
  const filteredOrders = filter === 'All' 
    ? orders 
    : orders.filter(o => o.status === filter);

  // ===== STATUS HELPERS =====
  const getStatusBadge = (status) => {
    const styles = {
      'Pending': { bg: '#fff3e0', color: '#e65100' },
      'Processing': { bg: '#e3f2fd', color: '#0d47a1' },
      'Preparing': { bg: '#f3e5f5', color: '#4a148c' },
      'Out for Delivery': { bg: '#fbe9e7', color: '#bf360c' },
      'Delivered': { bg: '#e8f5e9', color: '#1b5e20' },
      'Cancelled': { bg: '#ffebee', color: '#b71c1c' }
    };
    return styles[status] || { bg: '#f5f5f5', color: '#616161' };
  };

  // ===== LOADING =====
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: '#fdf2f5'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px' }}>⏳</div>
          <h2 style={{ color: '#4a1a2a' }}>Loading Orders...</h2>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '30px 20px',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fdf6f0 0%, #f8e8d8 100%)'
    }}>
      {/* Notification */}
      {notification && (
        <div style={{
          padding: '12px 20px',
          backgroundColor: notification.type === 'success' ? '#e8f5e9' : '#ffebee',
          color: notification.type === 'success' ? '#2e7d32' : '#c62828',
          borderRadius: '12px',
          marginBottom: '20px',
          border: `1px solid ${notification.type === 'success' ? '#4CAF50' : '#f44336'}`
        }}>
          {notification.message}
        </div>
      )}

      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '15px',
        marginBottom: '25px'
      }}>
        <div>
          <h1 style={{ fontSize: '32px', color: '#3E1F0B', fontWeight: 'bold' }}>
            📦 Order Management
          </h1>
          <p style={{ color: '#8A6D5A', fontSize: '15px' }}>
            {orders.length} orders in database
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => { fetchOrders(); fetchStats(); }}
            style={{
              padding: '10px 20px',
              backgroundColor: '#6B2E2E',
              color: '#fff',
              border: 'none',
              borderRadius: '25px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            🔄 Refresh
          </button>
          <button
            onClick={() => navigate('/admin')}
            style={{
              padding: '10px 20px',
              backgroundColor: 'transparent',
              color: '#6B2E2E',
              border: '1px solid #6B2E2E',
              borderRadius: '25px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            ← Back to Admin
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '15px',
        marginBottom: '25px'
      }}>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '28px' }}>📦</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4a1a2a' }}>
            {stats.totalOrders || orders.length}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Total Orders</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '28px' }}>⏳</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#FF9800' }}>
            {stats.pendingOrders || orders.filter(o => o.status === 'Processing' || o.status === 'Pending').length}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Pending Orders</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '28px' }}>✅</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4CAF50' }}>
            {stats.deliveredOrders || orders.filter(o => o.status === 'Delivered').length}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Delivered</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '28px' }}>💰</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#d81b60' }}>
            Rs. {stats.totalRevenue?.toLocaleString() || orders.reduce((sum, o) => sum + o.total, 0).toLocaleString()}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Total Revenue</div>
        </div>
      </div>

      {/* Filters */}
      <div style={{
        display: 'flex',
        gap: '10px',
        flexWrap: 'wrap',
        marginBottom: '20px'
      }}>
        {['All', 'Pending', 'Processing', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'].map(status => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            style={{
              padding: '8px 20px',
              backgroundColor: filter === status ? '#6B2E2E' : '#ffffff',
              color: filter === status ? '#fff' : '#4a1a2a',
              border: filter === status ? 'none' : '1px solid #fce4ec',
              borderRadius: '20px',
              fontSize: '14px',
              fontWeight: filter === status ? '600' : '500',
              cursor: 'pointer'
            }}
          >
            {status} ({orders.filter(o => status === 'All' ? true : o.status === status).length})
          </button>
        ))}
      </div>

      {/* Orders Table */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        padding: '20px',
        border: '1px solid #fce4ec',
        overflowX: 'auto'
      }}>
        {orders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#8A6D5A' }}>
            <div style={{ fontSize: '48px' }}>📭</div>
            <p style={{ marginTop: '10px' }}>No orders found in database.</p>
          </div>
        ) : (
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '14px'
          }}>
            <thead>
              <tr style={{
                backgroundColor: '#fdf2f5',
                borderBottom: '2px solid #fce4ec'
              }}>
                <th style={{ padding: '12px', textAlign: 'left', color: '#4a1a2a' }}>Order ID</th>
                <th style={{ padding: '12px', textAlign: 'left', color: '#4a1a2a' }}>Customer</th>
                <th style={{ padding: '12px', textAlign: 'left', color: '#4a1a2a' }}>Items</th>
                <th style={{ padding: '12px', textAlign: 'left', color: '#4a1a2a' }}>Total</th>
                <th style={{ padding: '12px', textAlign: 'left', color: '#4a1a2a' }}>Status</th>
                <th style={{ padding: '12px', textAlign: 'left', color: '#4a1a2a' }}>Date</th>
                <th style={{ padding: '12px', textAlign: 'center', color: '#4a1a2a' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => {
                const statusBadge = getStatusBadge(order.status);
                return (
                  <tr key={order._id} style={{
                    borderBottom: '1px solid #fce4ec'
                  }}>
                    <td style={{ padding: '12px', fontWeight: '600', color: '#4a1a2a' }}>
                      {order.orderId || '#' + order._id.slice(-6)}
                    </td>
                    <td style={{ padding: '12px', color: '#5d3a4a' }}>
                      {order.customerName || 'Customer'}
                    </td>
                    <td style={{ padding: '12px', color: '#5d3a4a', fontSize: '13px' }}>
                      {order.items?.map(i => i.name).join(', ') || 'N/A'}
                    </td>
                    <td style={{ padding: '12px', fontWeight: 'bold', color: '#d81b60' }}>
                      Rs. {order.total?.toLocaleString() || 0}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        padding: '3px 12px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: '600',
                        backgroundColor: statusBadge.bg,
                        color: statusBadge.color
                      }}>
                        {order.status || 'Pending'}
                      </span>
                    </td>
                    <td style={{ padding: '12px', color: '#5d3a4a', fontSize: '12px' }}>
                      {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '6px', flexDirection: 'column', alignItems: 'center' }}>
                        <select
                          value={order.status || 'Pending'}
                          onChange={(e) => updateStatus(order._id, e.target.value)}
                          style={{
                            padding: '5px 10px',
                            borderRadius: '8px',
                            border: '1px solid #fce4ec',
                            fontSize: '12px',
                            backgroundColor: '#fdf2f5',
                            cursor: 'pointer',
                            width: '100%'
                          }}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Processing">Processing</option>
                          <option value="Preparing">Preparing</option>
                          <option value="Out for Delivery">Out for Delivery</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                        <button
                          onClick={() => deleteOrder(order._id)}
                          style={{
                            padding: '2px 10px',
                            backgroundColor: '#ffebee',
                            color: '#b71c1c',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '11px'
                          }}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default AdminOrders;