// frontend/src/pages/MyOrders.jsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function MyOrders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [trackingOrder, setTrackingOrder] = useState(null);
  const [showTracking, setShowTracking] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    delivered: 0,
    processing: 0,
    cancelled: 0
  });

  // ===== FETCH REAL ORDERS =====
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const response = await API.get('/orders');
        
        console.log('📦 Orders Response:', response.data);
        
        // ✅ Handle different response formats
        let ordersData = [];
        if (Array.isArray(response.data)) {
          ordersData = response.data;
        } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
          ordersData = response.data.data;
        } else if (response.data && response.data.success && response.data.data) {
          ordersData = response.data.data;
        }
        
        console.log('📊 Orders Data:', ordersData);
        
        if (ordersData.length > 0) {
          setOrders(ordersData);
          calculateStats(ordersData);
        } else {
          // Fallback to demo data if no orders
          const demoOrders = getDemoOrders();
          setOrders(demoOrders);
          calculateStats(demoOrders);
        }
        
      } catch (error) {
        console.error('❌ Error fetching orders:', error);
        
        if (error.response?.status === 401) {
          navigate('/login');
          return;
        }
        
        // Demo data if API fails
        const demoOrders = getDemoOrders();
        setOrders(demoOrders);
        calculateStats(demoOrders);
        
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [navigate]);

  // ===== DEMO ORDERS (Fallback) =====
  const getDemoOrders = () => {
    return [
      {
        _id: '1',
        orderNumber: 'SBH-2024-001',
        items: [
          { name: 'Chocolate Truffle Cake', price: 2450, quantity: 1 },
          { name: 'Chocolate Cupcake', price: 1250, quantity: 6 }
        ],
        total: 3700,
        status: 'Delivered',
        deliveryAddress: '123 Street, Lahore',
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        paymentMethod: 'Credit Card',
        tracking: {
          steps: [
            { label: 'Order Placed', completed: true, date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
            { label: 'Confirmed', completed: true, date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000) },
            { label: 'Preparing', completed: true, date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
            { label: 'Baking', completed: true, date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000) },
            { label: 'Out for Delivery', completed: true, date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
            { label: 'Delivered', completed: true, date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) }
          ]
        }
      },
      {
        _id: '2',
        orderNumber: 'SBH-2024-002',
        items: [
          { name: 'Red Velvet Cake', price: 2200, quantity: 1 },
          { name: 'Butter Cookies', price: 700, quantity: 2 }
        ],
        total: 2900,
        status: 'Processing',
        deliveryAddress: '456 Avenue, Karachi',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        paymentMethod: 'EasyPaisa',
        tracking: {
          steps: [
            { label: 'Order Placed', completed: true, date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
            { label: 'Confirmed', completed: true, date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) },
            { label: 'Preparing', completed: false, date: null },
            { label: 'Baking', completed: false, date: null },
            { label: 'Out for Delivery', completed: false, date: null },
            { label: 'Delivered', completed: false, date: null }
          ]
        }
      },
      {
        _id: '3',
        orderNumber: 'SBH-2024-003',
        items: [
          { name: 'Vanilla Cake', price: 1800, quantity: 1 },
          { name: 'Chocolate Chip Cookies', price: 750, quantity: 1 }
        ],
        total: 2550,
        status: 'Cancelled',
        deliveryAddress: '789 Road, Islamabad',
        createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        paymentMethod: 'Cash on Delivery',
        tracking: {
          steps: [
            { label: 'Order Placed', completed: true, date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) },
            { label: 'Cancelled', completed: true, date: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000) }
          ]
        }
      },
      {
        _id: '4',
        orderNumber: 'SBH-2024-004',
        items: [
          { name: 'Rainbow Cake', price: 2200, quantity: 1 },
          { name: 'Blueberry Cheesecake', price: 2600, quantity: 1 }
        ],
        total: 4800,
        status: 'Preparing',
        deliveryAddress: '321 Boulevard, Faisalabad',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        paymentMethod: 'Credit Card',
        tracking: {
          steps: [
            { label: 'Order Placed', completed: true, date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) },
            { label: 'Confirmed', completed: true, date: new Date(Date.now() - 0.5 * 24 * 60 * 60 * 1000) },
            { label: 'Preparing', completed: true, date: new Date(Date.now() - 0.2 * 24 * 60 * 60 * 1000) },
            { label: 'Baking', completed: false, date: null },
            { label: 'Out for Delivery', completed: false, date: null },
            { label: 'Delivered', completed: false, date: null }
          ]
        }
      }
    ];
  };

  // ===== CALCULATE STATS =====
  const calculateStats = (ordersData) => {
    const stats = {
      total: ordersData.length,
      delivered: ordersData.filter(o => o.status === 'Delivered').length,
      processing: ordersData.filter(o => o.status === 'Processing' || o.status === 'Preparing' || o.status === 'Out for Delivery').length,
      cancelled: ordersData.filter(o => o.status === 'Cancelled').length
    };
    setStats(stats);
  };

  // ===== FILTER ORDERS =====
  const filteredOrders = filter === 'All'
    ? orders
    : orders.filter(order => order.status === filter);

  // ===== STATUS HELPERS =====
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

  const getStatusBgColor = (status) => {
    const colors = {
      'Delivered': '#e8f5e9',
      'Processing': '#fff3e0',
      'Cancelled': '#ffebee',
      'Preparing': '#e3f2fd',
      'Out for Delivery': '#f3e5f5',
      'Pending': '#f5f5f5'
    };
    return colors[status] || '#f5f5f5';
  };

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

  const getStatusMessage = (status) => {
    const messages = {
      'Delivered': 'Your order has been delivered successfully! 🎉',
      'Processing': 'Your order is being processed...',
      'Cancelled': 'This order has been cancelled.',
      'Preparing': 'Your order is being prepared with love! 🧁',
      'Out for Delivery': 'Your order is out for delivery! 🚚',
      'Pending': 'Your order is pending confirmation.'
    };
    return messages[status] || 'Order status unknown';
  };

  // ===== ✅ FIXED: FORMAT ADDRESS (HANDLES OBJECT) =====
  const formatAddress = (address) => {
    if (!address) return 'No address provided';
    if (typeof address === 'string') return address;
    
    // If address is an object (like {street, city, state, zipCode, country})
    const parts = [];
    if (address.street) parts.push(address.street);
    if (address.city) parts.push(address.city);
    if (address.state) parts.push(address.state);
    if (address.zipCode) parts.push(address.zipCode);
    if (address.country) parts.push(address.country);
    
    return parts.length > 0 ? parts.join(', ') : 'No address provided';
  };

  // ===== GET TRACKING STEPS =====
  const getTrackingSteps = (order) => {
    if (order.tracking && order.tracking.steps) {
      return order.tracking.steps;
    }
    // Default steps
    return [
      { label: 'Order Placed', completed: true, date: order.createdAt },
      { label: 'Confirmed', completed: order.status !== 'Pending' && order.status !== 'Cancelled', date: null },
      { label: 'Preparing', completed: order.status === 'Preparing' || order.status === 'Out for Delivery' || order.status === 'Delivered', date: null },
      { label: 'Baking', completed: order.status === 'Out for Delivery' || order.status === 'Delivered', date: null },
      { label: 'Out for Delivery', completed: order.status === 'Delivered', date: null },
      { label: 'Delivered', completed: order.status === 'Delivered', date: null }
    ];
  };

  // ===== HANDLE REORDER =====
  const handleReorder = async (order) => {
    try {
      const response = await API.post(`/orders/reorder/${order._id}`);
      console.log('🔄 Reorder response:', response.data);
      
      if (response.data.success) {
        alert('✅ Order placed successfully!');
        // Refresh orders
        const ordersRes = await API.get('/orders');
        let ordersData = [];
        if (Array.isArray(ordersRes.data)) {
          ordersData = ordersRes.data;
        } else if (ordersRes.data && ordersRes.data.data) {
          ordersData = ordersRes.data.data;
        }
        setOrders(ordersData);
        calculateStats(ordersData);
        navigate('/orders');
      }
    } catch (error) {
      console.error('❌ Error reordering:', error);
      alert(error.response?.data?.message || '❌ Failed to reorder. Please try again.');
    }
  };

  // ===== HANDLE CANCEL ORDER =====
  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('⚠️ Are you sure you want to cancel this order?')) return;
    
    try {
      const response = await API.put(`/orders/${orderId}/cancel`);
      console.log('❌ Cancel response:', response.data);
      
      if (response.data.success) {
        setOrders(prev => prev.map(o => 
          o._id === orderId ? { ...o, status: 'Cancelled' } : o
        ));
        calculateStats(orders.map(o => 
          o._id === orderId ? { ...o, status: 'Cancelled' } : o
        ));
        alert('✅ Order cancelled successfully!');
      }
    } catch (error) {
      console.error('❌ Error cancelling order:', error);
      alert(error.response?.data?.message || '❌ Failed to cancel order. Please try again.');
    }
  };

  // ===== HANDLE TRACK ORDER =====
  const handleTrackOrder = async (order) => {
    try {
      const response = await API.get(`/orders/${order._id}/track`);
      console.log('📍 Track response:', response.data);
      
      const trackingData = response.data.data || response.data;
      setTrackingOrder({
        ...order,
        tracking: trackingData
      });
      setShowTracking(true);
    } catch (error) {
      console.error('❌ Error tracking order:', error);
      alert('❌ Failed to track order. Please try again.');
    }
  };

  // ===== HANDLE VIEW DETAILS =====
  const handleViewDetails = (order) => {
    setSelectedOrder(order);
    setShowModal(true);
  };

  // ===== HANDLE CONTACT SUPPORT =====
  const handleContactSupport = () => {
    navigate('/contact');
  };

  // ===== FORMAT DATE =====
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // ===== GET ORDER PROGRESS =====
  const getOrderProgress = (order) => {
    const steps = getTrackingSteps(order);
    const completed = steps.filter(s => s.completed).length;
    const total = steps.length;
    return Math.round((completed / total) * 100);
  };

  // ===== LOADING STATE =====
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '70vh',
        background: 'linear-gradient(135deg, #fff5f7 0%, #ffffff 50%, #fce4ec 100%)'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '10px' }}>⏳</div>
          <h2 style={{ color: '#4a1a2a' }}>Loading your orders...</h2>
        </div>
      </div>
    );
  }

  // ===== MAIN RENDER =====
  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '30px 20px',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fff5f7 0%, #ffffff 50%, #fce4ec 100%)'
    }}>

      {/* ===== HEADER ===== */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '15px',
        marginBottom: '25px'
      }}>
        <div>
          <h1 style={{
            fontSize: '32px',
            color: '#4a1a2a',
            fontWeight: 'bold'
          }}>
            📦 My Orders
          </h1>
          <p style={{
            color: '#5d3a4a',
            fontSize: '15px'
          }}>
            Track and manage all your orders
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => navigate('/dashboard')}
            style={{
              padding: '10px 25px',
              backgroundColor: 'transparent',
              color: '#d81b60',
              border: '1px solid #d81b60',
              borderRadius: '25px',
              fontSize: '14px',
              fontWeight: '600',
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
            ← Back to Dashboard
          </button>
          <button
            onClick={handleContactSupport}
            style={{
              padding: '10px 25px',
              backgroundColor: '#1a1a2e',
              color: '#fff',
              border: 'none',
              borderRadius: '25px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#16213e';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = '#1a1a2e';
            }}
          >
            💬 Support
          </button>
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
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center',
          boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
        }}>
          <div style={{ fontSize: '28px' }}>📦</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4a1a2a' }}>{stats.total}</div>
          <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Total Orders</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '18px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center',
          boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
        }}>
          <div style={{ fontSize: '28px' }}>✅</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4CAF50' }}>{stats.delivered}</div>
          <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Delivered</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '18px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center',
          boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
        }}>
          <div style={{ fontSize: '28px' }}>🔄</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#FF9800' }}>{stats.processing}</div>
          <div style={{ fontSize: '13px', color: '#5d3a4a' }}>In Progress</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '18px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center',
          boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
        }}>
          <div style={{ fontSize: '28px' }}>❌</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#f44336' }}>{stats.cancelled}</div>
          <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Cancelled</div>
        </div>
      </div>

      {/* ===== FILTERS ===== */}
      <div style={{
        display: 'flex',
        gap: '10px',
        flexWrap: 'wrap',
        marginBottom: '25px'
      }}>
        {['All', 'Processing', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            style={{
              padding: '8px 24px',
              backgroundColor: filter === status ? '#d81b60' : '#ffffff',
              color: filter === status ? '#ffffff' : '#4a1a2a',
              border: filter === status ? 'none' : '1px solid #fce4ec',
              borderRadius: '25px',
              fontSize: '14px',
              fontWeight: filter === status ? '600' : '500',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
          >
            {status} ({orders.filter(o => status === 'All' ? true : o.status === status).length})
          </button>
        ))}
      </div>

      {/* ===== ORDERS LIST ===== */}
      {filteredOrders.length > 0 ? (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '15px'
        }}>
          {filteredOrders.map((order) => {
            const progress = getOrderProgress(order);
            return (
              <div
                key={order._id}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '16px',
                  padding: '20px',
                  border: '1px solid #fce4ec',
                  boxShadow: '0 2px 15px rgba(0,0,0,0.04)',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,0,0,0.06)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 15px rgba(0,0,0,0.04)';
                }}
                onClick={() => handleViewDetails(order)}
              >
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px'
                }}>
                  {/* Left: Order Info */}
                  <div style={{ flex: 1 }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      flexWrap: 'wrap'
                    }}>
                      <span style={{
                        fontSize: '18px',
                        fontWeight: 'bold',
                        color: '#4a1a2a'
                      }}>
                        {order.orderNumber || '#' + order._id.slice(-6)}
                      </span>
                      <span style={{
                        fontSize: '12px',
                        color: '#5d3a4a',
                        backgroundColor: '#fdf2f5',
                        padding: '2px 10px',
                        borderRadius: '10px'
                      }}>
                        {formatDate(order.createdAt)}
                      </span>
                    </div>
                    <div style={{
                      fontSize: '13px',
                      color: '#5d3a4a',
                      marginTop: '2px'
                    }}>
                      {order.items.length} item{order.items.length > 1 ? 's' : ''} • {formatAddress(order.deliveryAddress)}
                    </div>
                  </div>

                  {/* Right: Status & Actions */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    flexWrap: 'wrap'
                  }}>
                    {/* Status Badge */}
                    <span style={{
                      padding: '4px 14px',
                      borderRadius: '12px',
                      fontSize: '13px',
                      fontWeight: '600',
                      color: getStatusColor(order.status),
                      backgroundColor: getStatusBgColor(order.status),
                      border: '1px solid ' + getStatusColor(order.status) + '40'
                    }}>
                      {getStatusIcon(order.status)} {order.status}
                    </span>

                    {/* Price */}
                    <span style={{
                      fontSize: '20px',
                      fontWeight: 'bold',
                      color: '#d81b60'
                    }}>
                      Rs. {order.total.toLocaleString()}
                    </span>

                    {/* Action Buttons */}
                    <div style={{
                      display: 'flex',
                      gap: '6px',
                      flexWrap: 'wrap'
                    }}>
                      {order.status !== 'Cancelled' && order.status !== 'Delivered' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCancelOrder(order._id);
                          }}
                          style={{
                            padding: '5px 14px',
                            backgroundColor: 'transparent',
                            color: '#f44336',
                            border: '1px solid #f44336',
                            borderRadius: '15px',
                            fontSize: '12px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease'
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.backgroundColor = '#f44336';
                            e.target.style.color = '#fff';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.backgroundColor = 'transparent';
                            e.target.style.color = '#f44336';
                          }}
                        >
                          Cancel
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTrackOrder(order);
                        }}
                        style={{
                          padding: '5px 14px',
                          backgroundColor: 'transparent',
                          color: '#2196F3',
                          border: '1px solid #2196F3',
                          borderRadius: '15px',
                          fontSize: '12px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.backgroundColor = '#2196F3';
                          e.target.style.color = '#fff';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.backgroundColor = 'transparent';
                          e.target.style.color = '#2196F3';
                        }}
                      >
                        📍 Track
                      </button>
                      {order.status === 'Delivered' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReorder(order);
                          }}
                          style={{
                            padding: '5px 14px',
                            backgroundColor: '#4CAF50',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '15px',
                            fontSize: '12px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease'
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.backgroundColor = '#388E3C';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.backgroundColor = '#4CAF50';
                          }}
                        >
                          🔄 Reorder
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                {order.status !== 'Cancelled' && (
                  <div style={{
                    marginTop: '12px',
                    paddingTop: '12px',
                    borderTop: '1px solid #fce4ec'
                  }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '12px',
                      color: '#5d3a4a',
                      marginBottom: '4px'
                    }}>
                      <span>Order Progress</span>
                      <span>{progress}%</span>
                    </div>
                    <div style={{
                      width: '100%',
                      height: '4px',
                      backgroundColor: '#fce4ec',
                      borderRadius: '2px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        width: progress + '%',
                        height: '100%',
                        backgroundColor: getStatusColor(order.status),
                        borderRadius: '2px',
                        transition: 'width 0.5s ease'
                      }} />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          border: '1px solid #fce4ec'
        }}>
          <div style={{ fontSize: '60px' }}>📭</div>
          <h3 style={{ color: '#4a1a2a', marginTop: '10px' }}>No Orders Found</h3>
          <p style={{ color: '#5d3a4a' }}>You haven't placed any orders yet.</p>
          <button
            onClick={() => navigate('/customize')}
            style={{
              marginTop: '15px',
              padding: '12px 30px',
              backgroundColor: '#d81b60',
              color: '#fff',
              border: 'none',
              borderRadius: '25px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            🛒 Order Now
          </button>
        </div>
      )}

      {/* ===== ORDER DETAIL MODAL ===== */}
      {showModal && selectedOrder && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }} onClick={() => setShowModal(false)}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            maxWidth: '550px',
            width: '100%',
            padding: '30px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
            maxHeight: '80vh',
            overflowY: 'auto'
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <h2 style={{ color: '#4a1a2a', fontSize: '24px' }}>
                {selectedOrder.orderNumber || '#' + selectedOrder._id.slice(-6)}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '28px',
                  cursor: 'pointer',
                  color: '#5d3a4a'
                }}
              >
                ✕
              </button>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '10px',
              marginBottom: '15px'
            }}>
              <div>
                <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Date</div>
                <div style={{ fontWeight: '600', color: '#4a1a2a' }}>
                  {formatDate(selectedOrder.createdAt)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Status</div>
                <span style={{
                  padding: '3px 12px',
                  borderRadius: '12px',
                  fontSize: '13px',
                  fontWeight: '600',
                  color: getStatusColor(selectedOrder.status),
                  backgroundColor: getStatusBgColor(selectedOrder.status),
                  border: '1px solid ' + getStatusColor(selectedOrder.status) + '40',
                  display: 'inline-block'
                }}>
                  {getStatusIcon(selectedOrder.status)} {selectedOrder.status}
                </span>
              </div>
              <div>
                <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Payment</div>
                <div style={{ fontWeight: '600', color: '#4a1a2a' }}>
                  {selectedOrder.paymentMethod || 'Cash on Delivery'}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Items</div>
                <div style={{ fontWeight: '600', color: '#4a1a2a' }}>
                  {selectedOrder.items.length} items
                </div>
              </div>
            </div>

            <div style={{
              marginBottom: '15px',
              padding: '12px',
              backgroundColor: '#fdf2f5',
              borderRadius: '12px',
              border: '1px solid #fce4ec'
            }}>
              <div style={{ fontSize: '12px', color: '#5d3a4a', marginBottom: '4px' }}>📍 Delivery Address</div>
              <div style={{ fontSize: '14px', color: '#4a1a2a' }}>{formatAddress(selectedOrder.deliveryAddress)}</div>
              <div style={{ fontSize: '12px', color: '#5d3a4a', marginTop: '6px' }}>
                {getStatusMessage(selectedOrder.status)}
              </div>
            </div>

            <h3 style={{ fontSize: '16px', color: '#4a1a2a', marginBottom: '10px' }}>🛒 Items</h3>

            {selectedOrder.items.map((item, index) => (
              <div
                key={index}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderBottom: '1px solid #fce4ec'
                }}
              >
                <span style={{ color: '#4a1a2a' }}>
                  {item.name} × {item.quantity}
                </span>
                <span style={{ fontWeight: '600', color: '#d81b60' }}>
                  Rs. {(item.price * item.quantity).toLocaleString()}
                </span>
              </div>
            ))}

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '12px 0',
              marginTop: '10px',
              borderTop: '2px solid #d81b60'
            }}>
              <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#4a1a2a' }}>Total</span>
              <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#d81b60' }}>
                Rs. {selectedOrder.total.toLocaleString()}
              </span>
            </div>

            <div style={{
              display: 'flex',
              gap: '10px',
              marginTop: '15px',
              flexWrap: 'wrap'
            }}>
              <button
                onClick={() => {
                  setShowModal(false);
                  handleTrackOrder(selectedOrder);
                }}
                style={{
                  flex: 1,
                  padding: '12px',
                  backgroundColor: '#2196F3',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#1976D2'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#2196F3'}
              >
                📍 Track Order              </button>
              {selectedOrder.status === 'Delivered' && (
                <button
                  onClick={() => {
                    handleReorder(selectedOrder);
                    setShowModal(false);
                  }}
                  style={{
                    flex: 1,
                    padding: '12px',
                    backgroundColor: '#4CAF50',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#388E3C'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = '#4CAF50'}
                >
                  🔄 Reorder
                </button>
              )}
              {selectedOrder.status !== 'Cancelled' && selectedOrder.status !== 'Delivered' && (
                <button
                  onClick={() => {
                    handleCancelOrder(selectedOrder._id);
                    setShowModal(false);
                  }}
                  style={{
                    flex: 1,
                    padding: '12px',
                    backgroundColor: 'transparent',
                    color: '#f44336',
                    border: '1px solid #f44336',
                    borderRadius: '12px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = '#f44336';
                    e.target.style.color = '#fff';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = 'transparent';
                    e.target.style.color = '#f44336';
                  }}
                >
                  ❌ Cancel Order
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===== TRACKING MODAL ===== */}
      {showTracking && trackingOrder && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }} onClick={() => setShowTracking(false)}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            maxWidth: '550px',
            width: '100%',
            padding: '30px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
            maxHeight: '80vh',
            overflowY: 'auto'
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <h2 style={{ color: '#4a1a2a', fontSize: '24px' }}>
                📍 Order Tracking
              </h2>
              <button
                onClick={() => setShowTracking(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '28px',
                  cursor: 'pointer',
                  color: '#5d3a4a'
                }}
              >
                ✕
              </button>
            </div>

            <div style={{
              textAlign: 'center',
              marginBottom: '20px'
            }}>
              <div style={{ fontSize: '14px', color: '#5d3a4a' }}>
                Order #{trackingOrder.orderNumber || trackingOrder._id.slice(-6)}
              </div>
              <div style={{
                fontSize: '16px',
                fontWeight: 'bold',
                color: getStatusColor(trackingOrder.status)
              }}>
                {getStatusIcon(trackingOrder.status)} {trackingOrder.status}
              </div>
            </div>

            {/* Tracking Steps */}
            <div style={{
              position: 'relative',
              paddingLeft: '30px'
            }}>
              {getTrackingSteps(trackingOrder).map((step, index) => (
                <div
                  key={index}
                  style={{
                    position: 'relative',
                    paddingBottom: index < getTrackingSteps(trackingOrder).length - 1 ? '20px' : '0',
                    borderLeft: index < getTrackingSteps(trackingOrder).length - 1 ? '2px solid ' + (step.completed ? '#4CAF50' : '#fce4ec') : 'none',
                    paddingLeft: '20px'
                  }}
                >
                  <div style={{
                    position: 'absolute',
                    left: '-6px',
                    top: '0',
                    width: '16px',
                    height: '16px',
                    borderRadius: '50%',
                    backgroundColor: step.completed ? '#4CAF50' : '#fce4ec',
                    border: '2px solid ' + (step.completed ? '#4CAF50' : '#fce4ec'),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {step.completed && (
                      <span style={{ fontSize: '10px', color: '#fff' }}>✓</span>
                    )}
                  </div>
                  <div style={{
                    fontSize: '14px',
                    fontWeight: step.completed ? '600' : '400',
                    color: step.completed ? '#4a1a2a' : '#5d3a4a'
                  }}>
                    {step.label}
                  </div>
                  {step.date && (
                    <div style={{
                      fontSize: '11px',
                      color: '#8a6d5a'
                    }}>
                      {formatDate(step.date)}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <button
              onClick={() => setShowTracking(false)}
              style={{
                width: '100%',
                padding: '12px',
                marginTop: '20px',
                backgroundColor: '#d81b60',
                color: '#fff',
                border: 'none',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#ad1457'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#d81b60'}
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default MyOrders;