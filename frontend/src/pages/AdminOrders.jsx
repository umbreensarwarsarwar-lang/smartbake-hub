// frontend/src/pages/AdminOrders.jsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import API from '../services/api';

function AdminOrders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [notification, setNotification] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    deliveredOrders: 0,
    cancelledOrders: 0,
    totalRevenue: 0
  });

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

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await API.get('/admin/orders');
      setOrders(res.data);
    } catch (error) {
      console.error('❌ Error fetching orders:', error);
      setNotification({ type: 'error', message: 'Failed to load orders' });
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await API.get('/admin/orders/stats/summary');
      setStats(res.data);
    } catch (error) {
      console.error('❌ Error fetching stats:', error);
    }
  };

  const updateStatus = async (orderId, newStatus) => {
    try {
      await API.put(`/admin/orders/${orderId}/status`, { status: newStatus });
      setNotification({ type: 'success', message: `Order status updated to "${newStatus}"` });
      await fetchOrders();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error updating status:', error);
      setNotification({ type: 'error', message: 'Failed to update order status' });
    }
  };

  const deleteOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to delete this order?')) return;
    try {
      await API.delete(`/admin/orders/${orderId}`);
      setNotification({ type: 'success', message: 'Order deleted successfully' });
      await fetchOrders();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error deleting order:', error);
      setNotification({ type: 'error', message: 'Failed to delete order' });
    }
  };

  const filteredOrders = orders
    .filter(o => filter === 'All' || o.status === filter)
    .filter(o => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        (o.orderId || '').toLowerCase().includes(q) ||
        (o.customerName || '').toLowerCase().includes(q) ||
        (o.customerEmail || '').toLowerCase().includes(q) ||
        (o._id || '').toLowerCase().includes(q)
      );
    });

  const getStatusBadge = (status) => {
    const styles = {
      'Pending': { bg: '#fff8e1', color: '#e65100', dot: '#ffb74d' },
      'Processing': { bg: '#e3f2fd', color: '#0d47a1', dot: '#42a5f5' },
      'Preparing': { bg: '#f3e5f5', color: '#4a148c', dot: '#ab47bc' },
      'Out for Delivery': { bg: '#fbe9e7', color: '#bf360c', dot: '#ff7043' },
      'Delivered': { bg: '#e8f5e9', color: '#1b5e20', dot: '#66bb6a' },
      'Cancelled': { bg: '#ffebee', color: '#b71c1c', dot: '#ef5350' }
    };
    return styles[status] || { bg: '#f5f5f5', color: '#616161', dot: '#bdbdbd' };
  };

  const statCardVariants = {
    hidden: { opacity: 0, scale: 0.9, y: 20 },
    visible: (i) => ({
      opacity: 1, scale: 1, y: 0,
      transition: { duration: 0.5, delay: i * 0.1, ease: 'easeOut' }
    })
  };

  if (loading) {
    return (
      <div style={{
        maxWidth: '1300px', margin: '0 auto', padding: '30px 20px',
        minHeight: '100vh', background: 'linear-gradient(135deg, #fdf6f0 0%, #f8e8d8 100%)'
      }}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{ textAlign: 'center', padding: '100px 20px' }}
        >
          <motion.div
            animate={{ rotate: 360, scale: [1, 1.1, 1] }}
            transition={{
              rotate: { duration: 2, repeat: Infinity, ease: 'linear' },
              scale: { duration: 1.5, repeat: Infinity }
            }}
            style={{ fontSize: '60px', display: 'inline-block' }}
          >
            ⏳
          </motion.div>
          <h2 style={{ color: '#4a1a2a', marginTop: '20px' }}>Loading Orders...</h2>
          <p style={{ color: '#8A6D5A' }}>Fetching data from server</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div style={{
      maxWidth: '1300px',
      margin: '0 auto',
      padding: '30px 20px',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fdf6f0 0%, #f8e8d8 100%)'
    }}>
      {/* ===== NOTIFICATION TOAST ===== */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            style={{
              position: 'fixed', top: '20px', right: '20px', zIndex: 9999,
              padding: '14px 24px',
              backgroundColor: notification.type === 'success' ? '#e8f5e9' : '#ffebee',
              color: notification.type === 'success' ? '#1b5e20' : '#b71c1c',
              borderRadius: '12px',
              border: `2px solid ${notification.type === 'success' ? '#4CAF50' : '#f44336'}`,
              boxShadow: '0 8px 30px rgba(0,0,0,0.15)',
              fontSize: '14px', fontWeight: '600',
              display: 'flex', alignItems: 'center', gap: '10px', maxWidth: '400px'
            }}
          >
            <span style={{ fontSize: '20px' }}>
              {notification.type === 'success' ? '✅' : '❌'}
            </span>
            {notification.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== ELEGANT HEADER SECTION - SOFT PINK THEME ===== */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{
          position: 'relative',
          borderRadius: '20px',
          overflow: 'hidden',
          marginBottom: '30px',
          background: 'linear-gradient(135deg, #fdf2f5 0%, #fce4ec 50%, #f8d7e3 100%)',
          border: '1px solid #f8d7e3',
          boxShadow: '0 8px 30px rgba(216, 27, 96, 0.08)',
          padding: '35px 32px'
        }}
      >
        <div style={{
          position: 'absolute', top: '-60px', right: '-60px',
          width: '200px', height: '200px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(216,27,96,0.06) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />
        <div style={{
          position: 'absolute', bottom: '-80px', left: '-40px',
          width: '220px', height: '220px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(216,27,96,0.05) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />

        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '18px', flex: 1, minWidth: '280px' }}>
              <motion.div
                whileHover={{ scale: 1.05, rotate: 5 }}
                transition={{ type: 'spring', stiffness: 300 }}
                style={{
                  width: '70px', height: '70px', borderRadius: '18px',
                  background: 'linear-gradient(135deg, #ffffff 0%, #fdf2f5 100%)',
                  border: '1px solid #f8d7e3',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '34px', boxShadow: '0 4px 15px rgba(216,27,96,0.1)', flexShrink: 0
                }}
              >
                📦
              </motion.div>

              <div>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  marginBottom: '4px', flexWrap: 'wrap'
                }}>
                  <h1 style={{
                    fontSize: '30px', color: '#4a1a2a', fontWeight: '800',
                    letterSpacing: '-0.5px', margin: 0
                  }}>
                    Order Management
                  </h1>
                  <span style={{
                    padding: '3px 10px', backgroundColor: '#ffffff',
                    border: '1px solid #f8d7e3', borderRadius: '12px',
                    fontSize: '11px', color: '#d81b60', fontWeight: '700',
                    letterSpacing: '0.5px'
                  }}>
                    {orders.length} ORDERS
                  </span>
                </div>
                <p style={{ color: '#8A6D5A', fontSize: '14px', margin: 0 }}>
                  Manage and track all customer orders in one place
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <motion.button
                whileHover={{ scale: 1.03, boxShadow: '0 6px 20px rgba(216,27,96,0.2)' }}
                whileTap={{ scale: 0.97 }}
                onClick={() => { fetchOrders(); fetchStats(); }}
                style={{
                  padding: '10px 20px', backgroundColor: '#ffffff',
                  color: '#d81b60', border: '1px solid #f8d7e3',
                  borderRadius: '12px', fontSize: '13px', fontWeight: '600',
                  cursor: 'pointer', display: 'flex', alignItems: 'center',
                  gap: '6px', boxShadow: '0 2px 8px rgba(216,27,96,0.06)',
                  transition: 'all 0.2s ease'
                }}
              >
                <span style={{ fontSize: '14px' }}>🔄</span>
                Refresh
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03, backgroundColor: '#d81b60', color: '#fff' }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate('/admin')}
                style={{
                  padding: '10px 20px', backgroundColor: '#fdf2f5',
                  color: '#d81b60', border: '1px solid #f8d7e3',
                  borderRadius: '12px', fontSize: '13px', fontWeight: '600',
                  cursor: 'pointer', display: 'flex', alignItems: 'center',
                  gap: '6px', transition: 'all 0.2s ease'
                }}
              >
                ← Back
              </motion.button>
            </div>
          </div>

          <div style={{
            display: 'flex', gap: '10px', marginTop: '22px', flexWrap: 'wrap',
            paddingTop: '18px', borderTop: '1px solid #f8d7e3'
          }}>
            {[
              { icon: '⏳', label: 'Pending', value: stats.pendingOrders || orders.filter(o => o.status === 'Pending' || o.status === 'Processing').length, color: '#FF9800' },
              { icon: '✅', label: 'Delivered', value: stats.deliveredOrders || orders.filter(o => o.status === 'Delivered').length, color: '#4CAF50' },
              { icon: '❌', label: 'Cancelled', value: stats.cancelledOrders || orders.filter(o => o.status === 'Cancelled').length, color: '#F44336' },
              { icon: '💰', label: 'Revenue', value: `Rs. ${(stats.totalRevenue || 0).toLocaleString()}`, color: '#d81b60' }
            ].map((stat, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -2 }}
                style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '8px 14px', backgroundColor: '#ffffff',
                  border: '1px solid #f8d7e3', borderRadius: '10px',
                  cursor: 'default'
                }}
              >
                <span style={{ fontSize: '16px' }}>{stat.icon}</span>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{
                    fontSize: '10px', color: '#8A6D5A', fontWeight: '600',
                    textTransform: 'uppercase', letterSpacing: '0.3px'
                  }}>
                    {stat.label}
                  </span>
                  <span style={{
                    fontSize: '14px', color: stat.color, fontWeight: '700', lineHeight: 1.2
                  }}>
                    {stat.value}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* ===== STATS CARDS ===== */}
      <motion.div
        initial="hidden"
        animate="visible"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '16px',
          marginBottom: '30px'
        }}
      >
        {[
          { icon: '📦', value: stats.totalOrders || orders.length, label: 'Total Orders', color: '#6B2E2E', bg: '#fdf2f5' },
          { icon: '⏳', value: stats.pendingOrders || orders.filter(o => o.status === 'Processing' || o.status === 'Pending').length, label: 'Pending', color: '#FF9800', bg: '#fff8e1' },
          { icon: '✅', value: stats.deliveredOrders || orders.filter(o => o.status === 'Delivered').length, label: 'Delivered', color: '#4CAF50', bg: '#e8f5e9' },
          { icon: '❌', value: stats.cancelledOrders || orders.filter(o => o.status === 'Cancelled').length, label: 'Cancelled', color: '#F44336', bg: '#ffebee' },
          { icon: '💰', value: `Rs. ${(stats.totalRevenue || orders.reduce((sum, o) => sum + (o.total || 0), 0)).toLocaleString()}`, label: 'Revenue', color: '#d81b60', bg: '#fce4ec' }
        ].map((stat, i) => (
          <motion.div
            key={i}
            custom={i}
            variants={statCardVariants}
            whileHover={{
              y: -5,
              boxShadow: '0 12px 30px rgba(107,46,46,0.15)',
              transition: { duration: 0.2 }
            }}
            style={{
              backgroundColor: '#ffffff', padding: '20px', borderRadius: '16px',
              border: '1px solid #fce4ec', textAlign: 'center', cursor: 'default',
              boxShadow: '0 4px 15px rgba(107,46,46,0.05)'
            }}
          >
            <motion.div
              animate={{ y: [0, -5, 0], scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity, delay: i * 0.3, ease: 'easeInOut' }}
              style={{
                fontSize: '32px', marginBottom: '8px', display: 'inline-block',
                background: stat.bg, width: '60px', height: '60px',
                borderRadius: '50%', lineHeight: '60px'
              }}
            >
              {stat.icon}
            </motion.div>
            <div style={{ fontSize: '20px', fontWeight: '800', color: stat.color, marginBottom: '4px' }}>
              {stat.value}
            </div>
            <div style={{
              fontSize: '12px', color: '#8A6D5A', fontWeight: '600',
              textTransform: 'uppercase', letterSpacing: '0.5px'
            }}>
              {stat.label}
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* ===== SEARCH + FILTERS ===== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        style={{
          backgroundColor: '#ffffff', padding: '20px', borderRadius: '16px',
          border: '1px solid #fce4ec', marginBottom: '20px',
          boxShadow: '0 4px 15px rgba(107,46,46,0.05)'
        }}
      >
        <div style={{ position: 'relative', marginBottom: '15px' }}>
          <span style={{
            position: 'absolute', left: '16px', top: '50%',
            transform: 'translateY(-50%)', fontSize: '18px', color: '#8A6D5A'
          }}>
            🔍
          </span>
          <input
            type="text"
            placeholder="Search by order ID, customer name, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%', padding: '12px 16px 12px 48px',
              borderRadius: '12px', border: '2px solid #fce4ec',
              fontSize: '14px', outline: 'none', backgroundColor: '#fdfaf8',
              transition: 'all 0.3s ease', boxSizing: 'border-box', color: '#4a1a2a'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#d81b60';
              e.target.style.backgroundColor = '#ffffff';
              e.target.style.boxShadow = '0 0 0 4px rgba(216,27,96,0.08)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = '#fce4ec';
              e.target.style.backgroundColor = '#fdfaf8';
              e.target.style.boxShadow = 'none';
            }}
          />
          {searchQuery && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={() => setSearchQuery('')}
              style={{
                position: 'absolute', right: '12px', top: '50%',
                transform: 'translateY(-50%)', background: '#fce4ec',
                border: 'none', borderRadius: '50%', width: '24px', height: '24px',
                cursor: 'pointer', fontSize: '14px', color: '#d81b60',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}
            >
              ✕
            </motion.button>
          )}
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {['All', 'Pending', 'Processing', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'].map((status, i) => {
            const count = orders.filter(o => status === 'All' ? true : o.status === status).length;
            const isActive = filter === status;
            return (
              <motion.button
                key={status}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setFilter(status)}
                style={{
                  padding: '8px 18px',
                  backgroundColor: isActive ? '#d81b60' : '#fdfaf8',
                  color: isActive ? '#fff' : '#d81b60',
                  border: isActive ? '2px solid #d81b60' : '2px solid #fce4ec',
                  borderRadius: '20px', fontSize: '13px', fontWeight: '600',
                  cursor: 'pointer', transition: 'all 0.2s ease'
                }}
              >
                {status} <span style={{ opacity: 0.7 }}>({count})</span>
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* ===== ORDERS TABLE ===== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        style={{
          backgroundColor: '#ffffff', borderRadius: '16px', padding: '20px',
          border: '1px solid #fce4ec', overflowX: 'auto',
          boxShadow: '0 4px 20px rgba(107,46,46,0.06)'
        }}
      >
        {filteredOrders.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{ textAlign: 'center', padding: '60px 20px', color: '#8A6D5A' }}
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{ fontSize: '64px', marginBottom: '15px' }}
            >
              {searchQuery ? '🔍' : '📭'}
            </motion.div>
            <h3 style={{ color: '#4a1a2a', marginBottom: '8px' }}>
              {searchQuery ? 'No matching orders' : 'No orders found'}
            </h3>
            <p style={{ fontSize: '14px' }}>
              {searchQuery
                ? `Try a different search term`
                : `Orders will appear here once customers start ordering`}
            </p>
          </motion.div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
              <tr style={{ backgroundColor: '#fdf2f5', borderBottom: '2px solid #fce4ec' }}>
                {['Order ID', 'Customer', 'Items', 'Total', 'Status', 'Date', 'Actions'].map((h, i) => (
                  <th key={i} style={{
                    padding: '14px 12px', textAlign: i === 6 ? 'center' : 'left',
                    color: '#4a1a2a', fontWeight: '700', fontSize: '13px',
                    textTransform: 'uppercase', letterSpacing: '0.5px'
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {filteredOrders.map((order, index) => {
                  const statusBadge = getStatusBadge(order.status);
                  return (
                    <motion.tr
                      key={order._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ delay: index * 0.03, duration: 0.3 }}
                      whileHover={{ backgroundColor: '#fdfaf8', transition: { duration: 0.15 } }}
                      style={{ borderBottom: '1px solid #fce4ec' }}
                    >
                      <td style={{ padding: '14px 12px', fontWeight: '700', color: '#d81b60', fontSize: '13px' }}>
                        {order.orderId || '#' + order._id.slice(-6)}
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ color: '#4a1a2a', fontWeight: '600', fontSize: '13px' }}>
                          {order.customerName || 'Customer'}
                        </div>
                        <div style={{ color: '#8A6D5A', fontSize: '11px' }}>
                          {order.customerEmail || ''}
                        </div>
                      </td>
                      <td style={{ padding: '14px 12px', color: '#5d3a4a', fontSize: '12px', maxWidth: '200px' }}>
                        {order.items?.slice(0, 2).map(i => i.name).join(', ') || 'N/A'}
                        {order.items?.length > 2 && (
                          <span style={{ color: '#8A6D5A' }}> +{order.items.length - 2} more</span>
                        )}
                      </td>
                      <td style={{ padding: '14px 12px', fontWeight: '800', color: '#d81b60', fontSize: '14px' }}>
                        Rs. {order.total?.toLocaleString() || 0}
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <motion.span
                          whileHover={{ scale: 1.05 }}
                          style={{
                            display: 'inline-flex', alignItems: 'center', gap: '6px',
                            padding: '5px 12px', borderRadius: '20px', fontSize: '11px',
                            fontWeight: '700', backgroundColor: statusBadge.bg,
                            color: statusBadge.color,
                            border: `1px solid ${statusBadge.dot}40`
                          }}
                        >
                          <motion.span
                            animate={{ scale: [1, 1.3, 1] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                            style={{
                              width: '6px', height: '6px', borderRadius: '50%',
                              backgroundColor: statusBadge.dot, display: 'inline-block'
                            }}
                          />
                          {order.status || 'Pending'}
                        </motion.span>
                      </td>
                      <td style={{ padding: '14px 12px', color: '#8A6D5A', fontSize: '12px' }}>
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-GB', {
                          day: '2-digit', month: 'short', year: 'numeric'
                        }) : 'N/A'}
                      </td>
                      <td style={{ padding: '14px 12px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', alignItems: 'center' }}>
                          <select
                            value={order.status || 'Pending'}
                            onChange={(e) => updateStatus(order._id, e.target.value)}
                            style={{
                              padding: '6px 10px', borderRadius: '8px',
                              border: '2px solid #fce4ec', fontSize: '11px',
                              backgroundColor: '#fdfaf8', cursor: 'pointer',
                              color: '#4a1a2a', fontWeight: '600', outline: 'none'
                            }}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Processing">Processing</option>
                            <option value="Preparing">Preparing</option>
                            <option value="Out for Delivery">Out for Delivery</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                          <motion.button
                            whileHover={{ scale: 1.15, backgroundColor: '#ffcdd2' }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => deleteOrder(order._id)}
                            style={{
                              padding: '6px 10px', backgroundColor: '#ffebee',
                              color: '#b71c1c', border: 'none', borderRadius: '8px',
                              cursor: 'pointer', fontSize: '14px'
                            }}
                            title="Delete order"
                          >
                            🗑️
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        )}
      </motion.div>
    </div>
  );
}

export default AdminOrders;