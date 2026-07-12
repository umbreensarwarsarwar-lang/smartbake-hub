import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function MyOrders() {
  const navigate = useNavigate();

  // ===== ORDER DATA =====
  const [orders, setOrders] = useState([
    {
      id: '#SBH1256',
      date: '12 May 2024',
      items: [
        { name: 'Chocolate Truffle Cake', quantity: 1, price: 2450 },
        { name: 'Sprinkles', quantity: 1, price: 50 }
      ],
      total: 2500,
      status: 'Delivered',
      deliveryAddress: 'House #12, Street 5, Faisalabad'
    },
    {
      id: '#SBH1255',
      date: '08 May 2024',
      items: [
        { name: 'Pink Rose Cake', quantity: 1, price: 1899 }
      ],
      total: 1899,
      status: 'Delivered',
      deliveryAddress: 'House #12, Street 5, Faisalabad'
    },
    {
      id: '#SBH1254',
      date: '05 May 2024',
      items: [
        { name: 'Dessert Box (Medium)', quantity: 1, price: 2199 }
      ],
      total: 2199,
      status: 'Processing',
      deliveryAddress: 'House #12, Street 5, Faisalabad'
    },
    {
      id: '#SBH1253',
      date: '28 April 2024',
      items: [
        { name: 'Red Velvet Cake', quantity: 1, price: 2150 },
        { name: 'Cherries', quantity: 2, price: 300 }
      ],
      total: 2450,
      status: 'Delivered',
      deliveryAddress: 'House #12, Street 5, Faisalabad'
    },
    {
      id: '#SBH1252',
      date: '15 April 2024',
      items: [
        { name: 'Blueberry Cheesecake', quantity: 1, price: 2450 }
      ],
      total: 2450,
      status: 'Cancelled',
      deliveryAddress: 'House #12, Street 5, Faisalabad'
    },
  ]);

  // ===== FILTER STATE =====
  const [filter, setFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);

  // ===== FILTER ORDERS =====
  const filteredOrders = filter === 'All' 
    ? orders 
    : orders.filter(order => order.status === filter);

  // ===== GET STATUS COLOR =====
  const getStatusColor = (status) => {
    switch(status) {
      case 'Delivered': return '#4CAF50';
      case 'Processing': return '#FF9800';
      case 'Cancelled': return '#f44336';
      case 'Preparing': return '#2196F3';
      default: return '#9E9E9E';
    }
  };

  // ===== GET STATUS ICON =====
  const getStatusIcon = (status) => {
    switch(status) {
      case 'Delivered': return '✅';
      case 'Processing': return '🔄';
      case 'Cancelled': return '❌';
      case 'Preparing': return '⏳';
      default: return '📦';
    }
  };

  // ===== ORDER DETAIL MODAL =====
  const OrderDetailModal = ({ order, onClose }) => {
    if (!order) return null;
    return (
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
      }} onClick={onClose}>
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '20px',
          maxWidth: '500px',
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
            <h2 style={{ color: '#4a1a2a' }}>Order {order.id}</h2>
            <button
              onClick={onClose}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '24px',
                cursor: 'pointer',
                color: '#5d3a4a'
              }}
            >
              ✕
            </button>
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: '15px'
          }}>
            <span style={{ color: '#5d3a4a' }}>Date:</span>
            <span style={{ fontWeight: '600', color: '#4a1a2a' }}>{order.date}</span>
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: '15px'
          }}>
            <span style={{ color: '#5d3a4a' }}>Status:</span>
            <span style={{
              padding: '3px 12px',
              borderRadius: '12px',
              fontSize: '13px',
              fontWeight: '600',
              color: '#fff',
              backgroundColor: getStatusColor(order.status)
            }}>
              {getStatusIcon(order.status)} {order.status}
            </span>
          </div>

          <div style={{
            marginBottom: '15px',
            padding: '12px',
            backgroundColor: '#fdf2f5',
            borderRadius: '12px'
          }}>
            <div style={{ fontSize: '13px', color: '#5d3a4a', marginBottom: '5px' }}>Delivery Address</div>
            <div style={{ fontSize: '14px', color: '#4a1a2a' }}>{order.deliveryAddress}</div>
          </div>

          <h3 style={{
            fontSize: '16px',
            color: '#4a1a2a',
            marginBottom: '10px'
          }}>Items</h3>

          {order.items.map((item, index) => (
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
                Rs. {item.price.toLocaleString()}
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
              Rs. {order.total.toLocaleString()}
            </span>
          </div>

          <button
            onClick={() => {
              alert(`📦 Tracking order ${order.id}`);
              onClose();
            }}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: '#d81b60',
              color: '#fff',
              border: 'none',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              marginTop: '15px',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#ad1457'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#d81b60'}
          >
            📍 Track Order
          </button>
        </div>
      </div>
    );
  };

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
      </div>

      {/* ===== FILTERS ===== */}
      <div style={{
        display: 'flex',
        gap: '10px',
        flexWrap: 'wrap',
        marginBottom: '25px'
      }}>
        {['All', 'Delivered', 'Processing', 'Cancelled'].map((status) => (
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
          {filteredOrders.map((order) => (
            <div
              key={order.id}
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
              onClick={() => setSelectedOrder(order)}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '10px'
              }}>
                <div>
                  <div style={{
                    fontSize: '18px',
                    fontWeight: 'bold',
                    color: '#4a1a2a'
                  }}>
                    {order.id}
                  </div>
                  <div style={{
                    fontSize: '13px',
                    color: '#5d3a4a'
                  }}>
                    {order.date} • {order.items.length} item{order.items.length > 1 ? 's' : ''}
                  </div>
                </div>

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '15px'
                }}>
                  <span style={{
                    padding: '4px 14px',
                    borderRadius: '12px',
                    fontSize: '13px',
                    fontWeight: '600',
                    color: '#fff',
                    backgroundColor: getStatusColor(order.status)
                  }}>
                    {getStatusIcon(order.status)} {order.status}
                  </span>
                  <span style={{
                    fontSize: '20px',
                    fontWeight: 'bold',
                    color: '#d81b60'
                  }}>
                    Rs. {order.total.toLocaleString()}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedOrder(order);
                    }}
                    style={{
                      padding: '6px 16px',
                      backgroundColor: '#fdf2f5',
                      color: '#d81b60',
                      border: '1px solid #fce4ec',
                      borderRadius: '20px',
                      fontSize: '13px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = '#d81b60';
                      e.target.style.color = '#fff';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = '#fdf2f5';
                      e.target.style.color = '#d81b60';
                    }}
                  >
                    View Details
                  </button>
                </div>
              </div>
            </div>
          ))}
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
      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
        />
      )}

    </div>
  );
}

export default MyOrders;