// frontend/src/pages/TrackOrder.jsx

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../services/api';

function TrackOrder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);
  const [estimatedTime, setEstimatedTime] = useState(null);
  const [trackingHistory, setTrackingHistory] = useState([]);
  const [error, setError] = useState(null);

  // ===== TRACKING STEPS =====
  const trackingSteps = [
    { id: 0, label: 'Order Placed', icon: '📋', description: 'Your order has been received' },
    { id: 1, label: 'Confirmed', icon: '✅', description: 'Order confirmed and processing' },
    { id: 2, label: 'Preparing', icon: '👨‍🍳', description: 'Our chefs are preparing your cake' },
    { id: 3, label: 'Baking', icon: '🔥', description: 'Your cake is being baked fresh' },
    { id: 4, label: 'Decorating', icon: '🎨', description: 'Adding the final touches' },
    { id: 5, label: 'Packaging', icon: '📦', description: 'Carefully packaging your order' },
    { id: 6, label: 'Out for Delivery', icon: '🚚', description: 'On its way to you!' },
    { id: 7, label: 'Delivered', icon: '🏠', description: 'Order delivered successfully! 🎉' }
  ];

  // ===== FETCH ORDER FROM BACKEND =====
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError(null);
        
        console.log('📡 Fetching order:', id);
        
        // ✅ Try to get order from backend
        const response = await API.get(`/orders/${id}`);
        console.log('📦 Order response:', response.data);
        
        let orderData = response.data;
        if (response.data && response.data.data) {
          orderData = response.data.data;
        }
        if (response.data && response.data.success && response.data.data) {
          orderData = response.data.data;
        }
        
        setOrder(orderData);
        updateStep(orderData.status);
        
        // ✅ Try to get tracking info
        try {
          const trackResponse = await API.get(`/orders/${id}/track`);
          console.log('📍 Tracking response:', trackResponse.data);
          
          let trackData = trackResponse.data;
          if (trackResponse.data && trackResponse.data.data) {
            trackData = trackResponse.data.data;
          }
          
          if (trackData && trackData.steps) {
            setTrackingHistory(trackData.steps);
          }
          
          // ✅ Update step from tracking data
          if (trackData && trackData.status) {
            updateStep(trackData.status);
          }
          
          // ✅ Set estimated time
          if (trackData && trackData.estimatedDelivery) {
            const estDate = new Date(trackData.estimatedDelivery);
            const now = new Date();
            const diffMs = estDate - now;
            if (diffMs > 0) {
              setEstimatedTime(Math.round(diffMs / (1000 * 60)));
            }
          }
          
        } catch (trackError) {
          console.log('⚠️ Tracking API not available:', trackError.message);
          // Use default tracking based on status
          updateStep(orderData.status);
        }
        
      } catch (error) {
        console.error('❌ Error fetching order:', error);
        setError(error.response?.data?.message || 'Failed to load order details');
        
        // ✅ Show demo data if API fails
        const demoOrder = getDemoOrder();
        setOrder(demoOrder);
        updateStep(demoOrder.status);
        setEstimatedTime(45);
        
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchOrder();
    } else {
      navigate('/my-orders');
    }
  }, [id, navigate]);

  // ===== UPDATE STEP BASED ON STATUS =====
  const updateStep = (status) => {
    const statusMap = {
      'Pending': 0,
      'Placed': 0,
      'Processing': 1,
      'Confirmed': 1,
      'Preparing': 2,
      'Baking': 3,
      'Decorating': 4,
      'Packaging': 5,
      'Out for Delivery': 6,
      'Delivered': 7,
      'Cancelled': -1
    };
    
    const step = statusMap[status] !== undefined ? statusMap[status] : 0;
    setCurrentStep(step);
    
    // Calculate estimated time
    if (step !== -1 && step < trackingSteps.length - 1) {
      const remainingSteps = trackingSteps.length - step - 1;
      const mins = remainingSteps * 15 + 10;
      setEstimatedTime(mins);
    } else {
      setEstimatedTime(null);
    }
  };

  // ===== DEMO ORDER (Fallback) =====
  const getDemoOrder = () => {
    return {
      _id: id || '1',
      orderId: 'SBH-2024-001',
      items: [
        { name: 'Chocolate Truffle Cake', price: 2450, quantity: 1, image: 'https://via.placeholder.com/120x120/fdf2f5/d81b60?text=🎂' },
        { name: 'Chocolate Cupcake', price: 1250, quantity: 6, image: 'https://via.placeholder.com/120x120/fdf2f5/d81b60?text=🧁' }
      ],
      total: 3700,
      status: 'Preparing',
      deliveryAddress: '123 Street, Lahore, Pakistan',
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      estimatedDelivery: new Date(Date.now() + 45 * 60 * 1000).toISOString(),
      paymentMethod: 'Credit Card',
      specialInstructions: 'Please add a birthday message on the cake'
    };
  };

  // ===== GET STATUS COLOR =====
  const getStatusColor = (status) => {
    const colors = {
      'Delivered': '#4CAF50',
      'Processing': '#FF9800',
      'Cancelled': '#f44336',
      'Preparing': '#2196F3',
      'Out for Delivery': '#9C27B0',
      'Baking': '#FF5722',
      'Decorating': '#E91E63',
      'Packaging': '#795548',
      'Pending': '#9E9E9E',
      'Placed': '#9E9E9E',
      'Confirmed': '#2196F3'
    };
    return colors[status] || '#9E9E9E';
  };

  const getStatusIcon = (status) => {
    const icons = {
      'Delivered': '✅',
      'Processing': '🔄',
      'Cancelled': '❌',
      'Preparing': '⏳',
      'Out for Delivery': '🚚',
      'Baking': '🔥',
      'Decorating': '🎨',
      'Packaging': '📦',
      'Pending': '📋',
      'Placed': '📋',
      'Confirmed': '✅'
    };
    return icons[status] || '📦';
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

  // ===== CALCULATE PROGRESS =====
  const getProgress = () => {
    if (currentStep === -1) return 0;
    return Math.round((currentStep / (trackingSteps.length - 1)) * 100);
  };

  // ===== HANDLE SUPPORT =====
  const handleSupport = (type) => {
    if (type === 'chat') {
      alert('💬 Live Chat: How can we help you?');
    } else if (type === 'call') {
      alert('📞 Calling +92-300-1234567');
    } else if (type === 'email') {
      alert('📧 Send email to support@smartbakehub.com');
    }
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
          <h2 style={{ color: '#4a1a2a' }}>Loading order details...</h2>
        </div>
      </div>
    );
  }

  // ===== ORDER NOT FOUND =====
  if (!order && !loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '70vh',
        background: 'linear-gradient(135deg, #fff5f7 0%, #ffffff 50%, #fce4ec 100%)'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '60px' }}>🔍</div>
          <h2 style={{ color: '#4a1a2a' }}>Order Not Found</h2>
          <p style={{ color: '#5d3a4a' }}>The order you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate('/my-orders')}
            style={{
              marginTop: '15px',
              padding: '10px 30px',
              backgroundColor: '#d81b60',
              color: '#fff',
              border: 'none',
              borderRadius: '25px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            ← Back to Orders
          </button>
        </div>
      </div>
    );
  }

  // ===== MAIN RENDER =====
  if (!order) return null;
  
  const isCancelled = order.status === 'Cancelled';
  const progress = isCancelled ? 0 : getProgress();

  return (
    <div style={{
      maxWidth: '900px',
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
            📍 Track Order
          </h1>
          <p style={{
            color: '#5d3a4a',
            fontSize: '15px'
          }}>
            Order #{order.orderId || order.orderNumber || order._id?.slice(-6) || 'N/A'}
          </p>
        </div>
        <button
          onClick={() => navigate('/my-orders')}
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
          ← Back to Orders
        </button>
      </div>

      {/* ===== ORDER STATUS CARD ===== */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        padding: '25px',
        border: '1px solid #fce4ec',
        marginBottom: '25px',
        boxShadow: '0 4px 20px rgba(216, 27, 96, 0.06)'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '15px'
        }}>
          <div>
            <div style={{
              fontSize: '14px',
              color: '#5d3a4a'
            }}>
              Current Status
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginTop: '4px'
            }}>
              <span style={{
                padding: '6px 20px',
                borderRadius: '20px',
                fontSize: '16px',
                fontWeight: 'bold',
                color: '#fff',
                backgroundColor: isCancelled ? '#f44336' : getStatusColor(order.status),
                border: 'none'
              }}>
                {getStatusIcon(order.status)} {order.status}
              </span>
              {!isCancelled && estimatedTime !== null && (
                <span style={{
                  fontSize: '13px',
                  color: '#5d3a4a',
                  backgroundColor: '#fdf2f5',
                  padding: '4px 14px',
                  borderRadius: '15px',
                  border: '1px solid #fce4ec'
                }}>
                  ⏱️ ~{estimatedTime} min remaining
                </span>
              )}
            </div>
          </div>

          <div style={{
            textAlign: 'right'
          }}>
            <div style={{
              fontSize: '14px',
              color: '#5d3a4a'
            }}>
              Order Placed
            </div>
            <div style={{
              fontSize: '15px',
              fontWeight: '600',
              color: '#4a1a2a'
            }}>
              {formatDate(order.createdAt)}
            </div>
          </div>
        </div>
      </div>

      {/* ===== PROGRESS BAR ===== */}
      {!isCancelled && (
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          padding: '25px',
          border: '1px solid #fce4ec',
          marginBottom: '25px',
          boxShadow: '0 4px 20px rgba(216, 27, 96, 0.06)'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '10px'
          }}>
            <span style={{
              fontSize: '14px',
              fontWeight: '600',
              color: '#4a1a2a'
            }}>
              🎯 Order Progress
            </span>
            <span style={{
              fontSize: '14px',
              fontWeight: 'bold',
              color: '#d81b60'
            }}>
              {progress}%
            </span>
          </div>

          <div style={{
            width: '100%',
            height: '8px',
            backgroundColor: '#fce4ec',
            borderRadius: '4px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: progress + '%',
              height: '100%',
              background: 'linear-gradient(90deg, #d81b60, #f06292)',
              borderRadius: '4px',
              transition: 'width 1s ease'
            }} />
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: '8px',
            fontSize: '11px',
            color: '#5d3a4a'
          }}>
            <span>⏳ Started</span>
            <span>🚚 In Progress</span>
            <span>🏠 Delivered</span>
          </div>
        </div>
      )}

      {/* ===== TRACKING STEPS ===== */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        padding: '25px',
        border: '1px solid #fce4ec',
        marginBottom: '25px',
        boxShadow: '0 4px 20px rgba(216, 27, 96, 0.06)'
      }}>
        <h3 style={{
          fontSize: '18px',
          color: '#4a1a2a',
          fontWeight: 'bold',
          marginBottom: '20px'
        }}>
          📋 Tracking Timeline
        </h3>

        <div style={{
          position: 'relative',
          paddingLeft: '35px'
        }}>
          {trackingSteps.map((step, index) => {
            const isCompleted = index <= currentStep;
            const isCurrent = index === currentStep;
            const isCancelledStep = isCancelled && index === 0;

            return (
              <div
                key={step.id}
                style={{
                  position: 'relative',
                  paddingBottom: index < trackingSteps.length - 1 ? '25px' : '0',
                  borderLeft: index < trackingSteps.length - 1 ? '2px solid ' + (isCompleted && !isCancelled ? '#d81b60' : '#fce4ec') : 'none',
                  paddingLeft: '20px',
                  opacity: isCompleted || isCancelledStep ? 1 : 0.4
                }}
              >
                <div style={{
                  position: 'absolute',
                  left: '-6px',
                  top: '0',
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  backgroundColor: isCompleted && !isCancelled ? '#d81b60' : isCancelledStep ? '#f44336' : '#fce4ec',
                  border: '2px solid ' + (isCompleted && !isCancelled ? '#d81b60' : isCancelledStep ? '#f44336' : '#fce4ec'),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: isCurrent ? '0 0 0 4px rgba(216,27,96,0.2)' : 'none',
                  transition: 'all 0.3s ease'
                }}>
                  {isCompleted && !isCancelled && (
                    <span style={{ fontSize: '12px', color: '#fff' }}>✓</span>
                  )}
                  {isCancelledStep && (
                    <span style={{ fontSize: '12px', color: '#fff' }}>✕</span>
                  )}
                  {!isCompleted && !isCancelledStep && (
                    <span style={{ fontSize: '14px', color: '#5d3a4a' }}>○</span>
                  )}
                </div>

                <div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    flexWrap: 'wrap'
                  }}>
                    <span style={{ fontSize: '20px' }}>{step.icon}</span>
                    <span style={{
                      fontSize: '15px',
                      fontWeight: isCompleted || isCancelledStep ? '600' : '400',
                      color: isCompleted || isCancelledStep ? '#4a1a2a' : '#5d3a4a'
                    }}>
                      {step.label}
                    </span>
                    {isCurrent && !isCancelled && (
                      <span style={{
                        fontSize: '11px',
                        backgroundColor: '#d81b60',
                        color: '#fff',
                        padding: '2px 12px',
                        borderRadius: '12px',
                        fontWeight: '600'
                      }}>
                        In Progress
                      </span>
                    )}
                    {isCancelledStep && (
                      <span style={{
                        fontSize: '11px',
                        backgroundColor: '#f44336',
                        color: '#fff',
                        padding: '2px 12px',
                        borderRadius: '12px',
                        fontWeight: '600'
                      }}>
                        Cancelled
                      </span>
                    )}
                  </div>
                  <div style={{
                    fontSize: '12px',
                    color: '#8a6d5a',
                    marginTop: '2px'
                  }}>
                    {step.description}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ===== ORDER DETAILS ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '20px',
        marginBottom: '25px'
      }}>
        {/* Items */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          padding: '20px',
          border: '1px solid #fce4ec',
          boxShadow: '0 4px 20px rgba(216, 27, 96, 0.06)'
        }}>
          <h3 style={{
            fontSize: '16px',
            color: '#4a1a2a',
            fontWeight: 'bold',
            marginBottom: '12px'
          }}>
            🛒 Order Items
          </h3>
          {order.items && order.items.map((item, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: index < order.items.length - 1 ? '1px solid #fce4ec' : 'none'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <img
                  src={item.image || 'https://via.placeholder.com/40x40/fdf2f5/d81b60?text=🎂'}
                  alt={item.name}
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '8px',
                    objectFit: 'cover',
                    border: '1px solid #fce4ec'
                  }}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://via.placeholder.com/40x40/fdf2f5/d81b60?text=🎂';
                  }}
                />
                <div>
                  <div style={{ fontSize: '14px', color: '#4a1a2a' }}>
                    {item.name}
                  </div>
                  <div style={{ fontSize: '12px', color: '#5d3a4a' }}>
                    × {item.quantity}
                  </div>
                </div>
              </div>
              <span style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#d81b60'
              }}>
                Rs. {(item.price * item.quantity).toLocaleString()}
              </span>
            </div>
          ))}

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            padding: '12px 0',
            marginTop: '8px',
            borderTop: '2px solid #d81b60'
          }}>
            <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#4a1a2a' }}>Total</span>
            <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#d81b60' }}>
              Rs. {order.total?.toLocaleString() || 0}
            </span>
          </div>
        </div>

        {/* Delivery Info */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          padding: '20px',
          border: '1px solid #fce4ec',
          boxShadow: '0 4px 20px rgba(216, 27, 96, 0.06)'
        }}>
          <h3 style={{
            fontSize: '16px',
            color: '#4a1a2a',
            fontWeight: 'bold',
            marginBottom: '12px'
          }}>
            📍 Delivery Information
          </h3>

          <div style={{ marginBottom: '10px' }}>
            <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Address</div>
            <div style={{
              fontSize: '14px',
              color: '#4a1a2a',
              fontWeight: '500',
              backgroundColor: '#fdf2f5',
              padding: '8px 12px',
              borderRadius: '8px',
              border: '1px solid #fce4ec'
            }}>
              {typeof order.deliveryAddress === 'object' 
                ? `${order.deliveryAddress.street || ''}, ${order.deliveryAddress.city || ''}` 
                : order.deliveryAddress || '123 Street, Lahore, Pakistan'}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Payment Method</div>
            <div style={{ fontSize: '14px', color: '#4a1a2a', fontWeight: '500' }}>
              {order.paymentMethod || 'Cash on Delivery'}
            </div>
          </div>

          {order.estimatedDelivery && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Estimated Delivery</div>
              <div style={{ fontSize: '14px', color: '#4a1a2a', fontWeight: '500' }}>
                {formatDate(order.estimatedDelivery)}
              </div>
            </div>
          )}

          {order.specialInstructions && (
            <div style={{
              marginTop: '10px',
              padding: '10px',
              backgroundColor: '#fdf2f5',
              borderRadius: '8px',
              border: '1px solid #fce4ec'
            }}>
              <div style={{ fontSize: '12px', color: '#5d3a4a' }}>📝 Special Instructions</div>
              <div style={{ fontSize: '13px', color: '#4a1a2a' }}>
                {order.specialInstructions}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ===== SUPPORT SECTION ===== */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        padding: '25px',
        border: '1px solid #fce4ec',
        marginBottom: '25px',
        boxShadow: '0 4px 20px rgba(216, 27, 96, 0.06)'
      }}>
        <h3 style={{
          fontSize: '16px',
          color: '#4a1a2a',
          fontWeight: 'bold',
          marginBottom: '15px'
        }}>
          💬 Need Help?
        </h3>
        <p style={{
          fontSize: '14px',
          color: '#5d3a4a',
          marginBottom: '15px'
        }}>
          Our team is here to assist you with any questions about your order.
        </p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '12px'
        }}>
          <button
            onClick={() => handleSupport('chat')}
            style={{
              padding: '12px',
              backgroundColor: '#4CAF50',
              color: '#fff',
              border: 'none',
              borderRadius: '12px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#388E3C';
              e.target.style.transform = 'scale(1.02)';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = '#4CAF50';
              e.target.style.transform = 'scale(1)';
            }}
          >
            💬 Live Chat
          </button>

          <button
            onClick={() => handleSupport('call')}
            style={{
              padding: '12px',
              backgroundColor: '#2196F3',
              color: '#fff',
              border: 'none',
              borderRadius: '12px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#1976D2';
              e.target.style.transform = 'scale(1.02)';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = '#2196F3';
              e.target.style.transform = 'scale(1)';
            }}
          >
            📞 Call Us
          </button>

          <button
            onClick={() => handleSupport('email')}
            style={{
              padding: '12px',
              backgroundColor: '#FF9800',
              color: '#fff',
              border: 'none',
              borderRadius: '12px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#F57C00';
              e.target.style.transform = 'scale(1.02)';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = '#FF9800';
              e.target.style.transform = 'scale(1)';
            }}
          >
            📧 Email Us
          </button>

          <button
            onClick={() => navigate('/contact')}
            style={{
              padding: '12px',
              backgroundColor: '#1a1a2e',
              color: '#fff',
              border: 'none',
              borderRadius: '12px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#16213e';
              e.target.style.transform = 'scale(1.02)';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = '#1a1a2e';
              e.target.style.transform = 'scale(1)';
            }}
          >
            📍 Visit Us
          </button>
        </div>
      </div>

      {/* ===== TRUST BADGES ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
        gap: '15px',
        padding: '20px',
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        border: '1px solid #fce4ec',
        textAlign: 'center',
        boxShadow: '0 4px 20px rgba(216, 27, 96, 0.06)'
      }}>
        <div>
          <div style={{ fontSize: '24px' }}>🛡️</div>
          <div style={{ fontSize: '12px', fontWeight: '600', color: '#4a1a2a' }}>Secure</div>
          <div style={{ fontSize: '10px', color: '#5d3a4a' }}>Protected order</div>
        </div>
        <div>
          <div style={{ fontSize: '24px' }}>🚚</div>
          <div style={{ fontSize: '12px', fontWeight: '600', color: '#4a1a2a' }}>Tracked</div>
          <div style={{ fontSize: '10px', color: '#5d3a4a' }}>Live updates</div>
        </div>
        <div>
          <div style={{ fontSize: '24px' }}>💎</div>
          <div style={{ fontSize: '12px', fontWeight: '600', color: '#4a1a2a' }}>Quality</div>
          <div style={{ fontSize: '10px', color: '#5d3a4a' }}>Guaranteed</div>
        </div>
        <div>
          <div style={{ fontSize: '24px' }}>🕐</div>
          <div style={{ fontSize: '12px', fontWeight: '600', color: '#4a1a2a' }}>Support</div>
          <div style={{ fontSize: '10px', color: '#5d3a4a' }}>24/7 available</div>
        </div>
      </div>

    </div>
  );
}

export default TrackOrder;