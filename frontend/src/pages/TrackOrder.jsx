import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

function TrackOrder() {
  const navigate = useNavigate();
  const { id } = useParams();
  
  // ===== ORDER DATA =====
  const [order, setOrder] = useState({
    id: id || '#SBH1256',
    date: '12 May 2024',
    status: 'Processing',
    items: [
      { name: 'Chocolate Truffle Cake', quantity: 1, price: 2450 },
      { name: 'Sprinkles', quantity: 1, price: 50 }
    ],
    total: 2500,
    deliveryAddress: 'House #12, Street 5, Faisalabad',
    estimatedDelivery: '15 May 2024, 6:00 PM'
  });

  // ===== TRACKING STATUS STEPS =====
  const steps = ['Order Placed', 'Preparing', 'Baking', 'Packaging', 'Out for Delivery', 'Delivered'];
  
  // ===== CURRENT STEP INDEX =====
  const [currentStep, setCurrentStep] = useState(1);
  const [isTracking, setIsTracking] = useState(true);

  // ===== SIMULATE REAL-TIME TRACKING =====
  useEffect(() => {
    if (isTracking && currentStep < steps.length - 1) {
      const timer = setTimeout(() => {
        setCurrentStep(prev => prev + 1);
      }, 4000); // Move to next step every 4 seconds
      return () => clearTimeout(timer);
    }
  }, [currentStep, isTracking]);

  // ===== GET STATUS ICON =====
  const getStatusIcon = (status) => {
    switch(status) {
      case 'Order Placed': return '📝';
      case 'Preparing': return '👨‍🍳';
      case 'Baking': return '🔥';
      case 'Packaging': return '📦';
      case 'Out for Delivery': return '🚚';
      case 'Delivered': return '✅';
      default: return '📦';
    }
  };

  // ===== GET STATUS COLOR =====
  const getStatusColor = (status) => {
    switch(status) {
      case 'Order Placed': return '#FF9800';
      case 'Preparing': return '#2196F3';
      case 'Baking': return '#FF5722';
      case 'Packaging': return '#9C27B0';
      case 'Out for Delivery': return '#4CAF50';
      case 'Delivered': return '#4CAF50';
      default: return '#9E9E9E';
    }
  };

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
        marginBottom: '30px'
      }}>
        <div>
          <h1 style={{
            fontSize: '32px',
            color: '#4a1a2a',
            fontWeight: 'bold'
          }}>
            📍 Track Your Order
          </h1>
          <p style={{
            color: '#5d3a4a',
            fontSize: '15px'
          }}>
            Order {order.id} • {order.date}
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

      {/* ===== TRACKING PROGRESS ===== */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '20px',
        padding: '35px',
        border: '1px solid #fce4ec',
        boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
        marginBottom: '25px'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '30px'
        }}>
          <div>
            <div style={{
              fontSize: '14px',
              color: '#5d3a4a'
            }}>
              Current Status
            </div>
            <div style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: getStatusColor(steps[currentStep])
            }}>
              {getStatusIcon(steps[currentStep])} {steps[currentStep]}
            </div>
          </div>
          <div style={{
            textAlign: 'right'
          }}>
            <div style={{
              fontSize: '14px',
              color: '#5d3a4a'
            }}>
              Estimated Delivery
            </div>
            <div style={{
              fontSize: '18px',
              fontWeight: 'bold',
              color: '#4a1a2a'
            }}>
              {order.estimatedDelivery}
            </div>
          </div>
        </div>

        {/* ===== PROGRESS BAR ===== */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'relative',
          marginBottom: '20px'
        }}>
          {/* Progress Line */}
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '5%',
            right: '5%',
            height: '4px',
            backgroundColor: '#fce4ec',
            transform: 'translateY(-50%)',
            zIndex: 0
          }}>
            <div style={{
              width: `${(currentStep / (steps.length - 1)) * 100}%`,
              height: '100%',
              backgroundColor: '#d81b60',
              borderRadius: '2px',
              transition: 'width 0.5s ease'
            }} />
          </div>

          {/* Steps */}
          {steps.map((step, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                zIndex: 1,
                cursor: 'pointer'
              }}
              onClick={() => alert(`📍 ${step}`)}
            >
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: index <= currentStep ? '#d81b60' : '#fce4ec',
                color: index <= currentStep ? '#fff' : '#5d3a4a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '18px',
                fontWeight: 'bold',
                transition: 'all 0.5s ease',
                boxShadow: index <= currentStep ? '0 0 0 6px rgba(216, 27, 96, 0.15)' : 'none'
              }}>
                {index + 1}
              </div>
              <div style={{
                fontSize: '11px',
                color: index <= currentStep ? '#d81b60' : '#5d3a4a',
                fontWeight: index <= currentStep ? '600' : '400',
                marginTop: '6px',
                textAlign: 'center',
                maxWidth: '60px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}>
                {step}
              </div>
            </div>
          ))}
        </div>

        {/* ===== LIVE TRACKING STATUS ===== */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '20px',
          flexWrap: 'wrap',
          marginTop: '15px',
          padding: '15px',
          backgroundColor: '#fdf2f5',
          borderRadius: '12px'
        }}>
          <span style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '14px',
            color: '#5d3a4a'
          }}>
            <span style={{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              backgroundColor: currentStep < steps.length - 1 ? '#4CAF50' : '#9E9E9E',
              animation: currentStep < steps.length - 1 ? 'pulse 1.5s infinite' : 'none'
            }} />
            {currentStep < steps.length - 1 ? '🟢 Live Tracking Active' : '✅ Order Delivered'}
          </span>
          <span style={{
            fontSize: '14px',
            color: '#5d3a4a'
          }}>
            ⏱️ Updated just now
          </span>
        </div>
      </div>

      {/* ===== ORDER DETAILS ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '20px',
        marginBottom: '25px'
      }}>

        {/* Order Items */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          padding: '25px',
          border: '1px solid #fce4ec'
        }}>
          <h3 style={{
            fontSize: '18px',
            color: '#4a1a2a',
            fontWeight: 'bold',
            marginBottom: '15px'
          }}>
            🛒 Order Items
          </h3>
          {order.items.map((item, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: index < order.items.length - 1 ? '1px solid #fce4ec' : 'none'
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
            <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#4a1a2a' }}>Total</span>
            <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#d81b60' }}>
              Rs. {order.total.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Delivery Address */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          padding: '25px',
          border: '1px solid #fce4ec'
        }}>
          <h3 style={{
            fontSize: '18px',
            color: '#4a1a2a',
            fontWeight: 'bold',
            marginBottom: '15px'
          }}>
            📍 Delivery Address
          </h3>
          <div style={{
            padding: '15px',
            backgroundColor: '#fdf2f5',
            borderRadius: '12px'
          }}>
            <p style={{ color: '#4a1a2a', lineHeight: '1.6' }}>
              {order.deliveryAddress}
            </p>
          </div>

          <div style={{
            marginTop: '15px',
            padding: '12px',
            backgroundColor: '#fce4ec',
            borderRadius: '12px'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span style={{ color: '#4a1a2a', fontSize: '14px' }}>
                📞 Contact Support
              </span>
              <button
                onClick={() => alert('📞 Calling support...')}
                style={{
                  padding: '6px 16px',
                  backgroundColor: '#d81b60',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '20px',
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                Call Now
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ===== HELP SECTION ===== */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        padding: '25px',
        border: '1px solid #fce4ec',
        textAlign: 'center'
      }}>
        <h3 style={{
          fontSize: '18px',
          color: '#4a1a2a',
          fontWeight: 'bold',
          marginBottom: '10px'
        }}>
          ❓ Need Help?
        </h3>
        <p style={{
          color: '#5d3a4a',
          fontSize: '14px',
          marginBottom: '15px'
        }}>
          Having trouble with your order? We're here to help!
        </p>
        <div style={{
          display: 'flex',
          gap: '15px',
          justifyContent: 'center',
          flexWrap: 'wrap'
        }}>
          <button
            onClick={() => alert('💬 Chat with support')}
            style={{
              padding: '10px 25px',
              backgroundColor: '#fdf2f5',
              color: '#4a1a2a',
              border: '1px solid #fce4ec',
              borderRadius: '25px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            💬 Live Chat
          </button>
          <button
            onClick={() => alert('📧 Email support')}
            style={{
              padding: '10px 25px',
              backgroundColor: '#fdf2f5',
              color: '#4a1a2a',
              border: '1px solid #fce4ec',
              borderRadius: '25px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            📧 Email Us
          </button>
          <button
            onClick={() => alert('📞 Call support')}
            style={{
              padding: '10px 25px',
              backgroundColor: '#d81b60',
              color: '#fff',
              border: 'none',
              borderRadius: '25px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            📞 Call Now
          </button>
        </div>
      </div>

      {/* ===== ANIMATION ===== */}
      <style>{`
        @keyframes pulse {
          0% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(1.1); }
          100% { opacity: 1; transform: scale(1); }
        }
      `}</style>

    </div>
  );
}

export default TrackOrder;