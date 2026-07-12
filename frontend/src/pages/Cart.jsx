import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

function Cart() {
  const navigate = useNavigate();
  const { cartItems, removeFromCart, updateQuantity, clearCart, getSubtotal } = useCart();

  // Calculate totals
  const subtotal = getSubtotal();
  const deliveryFee = subtotal > 0 ? 150 : 0;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + deliveryFee + tax;

  // ===== EMPTY CART VIEW =====
  if (cartItems.length === 0) {
    return (
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '60px 20px',
        minHeight: '70vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #fdf6f0 0%, #f8e8d8 100%)'
      }}>
        <div style={{ fontSize: '100px' }}>🛒</div>
        <h1 style={{
          fontSize: '36px',
          color: '#3E1F0B',
          marginTop: '20px',
          marginBottom: '10px'
        }}>
          Your Cart is Empty
        </h1>
        <p style={{
          color: '#8A6D5A',
          fontSize: '18px',
          marginBottom: '30px'
        }}>
          Looks like you haven't added any cakes to your cart yet.
        </p>
        <button
          onClick={() => navigate('/all-cakes')}
          style={{
            backgroundColor: '#6B2E2E',
            color: '#fff',
            padding: '15px 45px',
            border: 'none',
            borderRadius: '30px',
            fontSize: '18px',
            fontWeight: 'bold',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 20px rgba(107,46,46,0.3)'
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'scale(1.05)';
            e.target.style.boxShadow = '0 6px 30px rgba(107,46,46,0.4)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'scale(1)';
            e.target.style.boxShadow = '0 4px 20px rgba(107,46,46,0.3)';
          }}
        >
          🍰 Browse Cakes
        </button>
      </div>
    );
  }

  // ===== MAIN CART VIEW =====
  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '30px 20px',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fdf6f0 0%, #f8e8d8 100%)'
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '30px',
        flexWrap: 'wrap',
        gap: '15px'
      }}>
        <div>
          <h1 style={{
            fontSize: '36px',
            color: '#3E1F0B',
            fontWeight: 'bold'
          }}>
            🛒 Your Cart
          </h1>
          <p style={{
            color: '#8A6D5A',
            fontSize: '16px'
          }}>
            {cartItems.length} item{cartItems.length > 1 ? 's' : ''} in your cart
          </p>
        </div>
        <button
          onClick={() => {
            if (window.confirm('Clear your entire cart?')) {
              clearCart();
            }
          }}
          style={{
            backgroundColor: '#e0d6ce',
            color: '#3E1F0B',
            padding: '10px 25px',
            border: 'none',
            borderRadius: '25px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => e.target.style.backgroundColor = '#d0c0b0'}
          onMouseLeave={(e) => e.target.style.backgroundColor = '#e0d6ce'}
        >
          🗑️ Clear Cart
        </button>
      </div>

      {/* Cart Layout - Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 350px',
        gap: '30px',
        alignItems: 'start'
      }}>

        {/* ===== LEFT SIDE: Cart Items ===== */}
        <div>
          {cartItems.map((item) => (
            <div
              key={item.id}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '16px',
                padding: '20px',
                marginBottom: '15px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                display: 'grid',
                gridTemplateColumns: '120px 1fr auto',
                gap: '20px',
                alignItems: 'center',
                border: '1px solid rgba(212, 163, 115, 0.15)',
                transition: 'all 0.3s ease'
              }}
            >
              {/* Image */}
              <div style={{
                width: '120px',
                height: '120px',
                borderRadius: '12px',
                overflow: 'hidden',
                backgroundColor: '#fdf6f0'
              }}>
                <img
                  src={item.image}
                  alt={item.name}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://via.placeholder.com/120x120/ffd4d4/5a2d1a?text=Cake';
                  }}
                />
              </div>

              {/* Details */}
              <div>
                <h3 style={{
                  fontSize: '20px',
                  color: '#3E1F0B',
                  marginBottom: '4px',
                  fontWeight: 'bold'
                }}>
                  {item.name}
                </h3>
                
                {/* Customization Details */}
                {item.customization && (
                  <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '6px',
                    marginBottom: '8px'
                  }}>
                    {item.customization.size && (
                      <span style={{
                        backgroundColor: '#fdf6f0',
                        padding: '2px 12px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        color: '#8A6D5A'
                      }}>
                        📏 {item.customization.size}
                      </span>
                    )}
                    {item.customization.flavor && (
                      <span style={{
                        backgroundColor: '#fdf6f0',
                        padding: '2px 12px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        color: '#8A6D5A'
                      }}>
                        🧁 {item.customization.flavor}
                      </span>
                    )}
                    {item.customization.message && (
                      <span style={{
                        backgroundColor: '#fdf6f0',
                        padding: '2px 12px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        color: '#8A6D5A'
                      }}>
                        💬 "{item.customization.message}"
                      </span>
                    )}
                    {item.customization.toppings && item.customization.toppings.length > 0 && (
                      <span style={{
                        backgroundColor: '#fdf6f0',
                        padding: '2px 12px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        color: '#8A6D5A'
                      }}>
                        🍬 {item.customization.toppings.join(', ')}
                      </span>
                    )}
                  </div>
                )}

                <div style={{
                  fontSize: '20px',
                  fontWeight: 'bold',
                  color: '#6B2E2E'
                }}>
                  Rs. {item.price.toLocaleString()}
                </div>
              </div>

              {/* Quantity Controls & Remove */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  backgroundColor: '#f8f4f0',
                  borderRadius: '25px',
                  padding: '4px'
                }}>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      backgroundColor: '#e0d6ce',
                      border: 'none',
                      fontSize: '18px',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      color: '#3E1F0B',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = '#d0c0b0'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = '#e0d6ce'}
                  >
                    −
                  </button>
                  <span style={{
                    fontSize: '18px',
                    fontWeight: 'bold',
                    color: '#3E1F0B',
                    minWidth: '30px',
                    textAlign: 'center'
                  }}>
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      backgroundColor: '#6B2E2E',
                      border: 'none',
                      fontSize: '18px',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      color: '#fff',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = '#4a2018';
                      e.target.style.transform = 'scale(1.05)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = '#6B2E2E';
                      e.target.style.transform = 'scale(1)';
                    }}
                  >
                    +
                  </button>
                </div>
                <button
                  onClick={() => {
                    if (window.confirm('Remove this item from cart?')) {
                      removeFromCart(item.id);
                    }
                  }}
                  style={{
                    backgroundColor: 'transparent',
                    color: '#c0392b',
                    border: 'none',
                    fontSize: '14px',
                    cursor: 'pointer',
                    padding: '5px 10px',
                    borderRadius: '8px',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = '#fdf0ed';
                    e.target.style.transform = 'scale(1.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = 'transparent';
                    e.target.style.transform = 'scale(1)';
                  }}
                >
                  🗑️ Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* ===== RIGHT SIDE: Order Summary ===== */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          padding: '25px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
          border: '1px solid rgba(212, 163, 115, 0.15)',
          position: 'sticky',
          top: '120px'
        }}>
          <h2 style={{
            fontSize: '22px',
            color: '#3E1F0B',
            marginBottom: '20px',
            fontWeight: 'bold'
          }}>
            📋 Order Summary
          </h2>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            padding: '10px 0',
            borderBottom: '1px solid #f0ebe6'
          }}>
            <span style={{ color: '#8A6D5A' }}>Items ({cartItems.length})</span>
            <span style={{ fontWeight: 'bold', color: '#3E1F0B' }}>Rs. {subtotal.toLocaleString()}</span>
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            padding: '10px 0',
            borderBottom: '1px solid #f0ebe6'
          }}>
            <span style={{ color: '#8A6D5A' }}>🚚 Delivery Fee</span>
            <span style={{ fontWeight: 'bold', color: '#3E1F0B' }}>
              {deliveryFee > 0 ? `Rs. ${deliveryFee}` : 'Free'}
            </span>
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            padding: '10px 0',
            borderBottom: '1px solid #f0ebe6'
          }}>
            <span style={{ color: '#8A6D5A' }}>📊 Tax (5%)</span>
            <span style={{ fontWeight: 'bold', color: '#3E1F0B' }}>Rs. {tax.toLocaleString()}</span>
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            padding: '15px 0',
            borderBottom: '2px solid #d4a373',
            marginBottom: '20px'
          }}>
            <span style={{
              fontSize: '20px',
              fontWeight: 'bold',
              color: '#3E1F0B'
            }}>Total</span>
            <span style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: '#6B2E2E'
            }}>Rs. {total.toLocaleString()}</span>
          </div>

          <button
            onClick={() => {
              alert('🎉 Order placed successfully!\n\n' +
                `Items: ${cartItems.length}\n` +
                `Total: Rs. ${total.toLocaleString()}\n\n` +
                'Thank you for ordering from SmartBake Hub!')
            }}
            style={{
              width: '100%',
              padding: '16px',
              backgroundColor: '#6B2E2E',
              color: '#fff',
              border: 'none',
              borderRadius: '12px',
              fontSize: '18px',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 20px rgba(107,46,46,0.25)',
              marginBottom: '15px'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#4a2018';
              e.target.style.transform = 'scale(1.02)';
              e.target.style.boxShadow = '0 6px 30px rgba(107,46,46,0.35)';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = '#6B2E2E';
              e.target.style.transform = 'scale(1)';
              e.target.style.boxShadow = '0 4px 20px rgba(107,46,46,0.25)';
            }}
          >
            🛒 Checkout Now
          </button>

          <button
            onClick={() => navigate('/all-cakes')}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: 'transparent',
              color: '#6B2E2E',
              border: '2px solid #6B2E2E',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#fdf6f0';
              e.target.style.transform = 'scale(1.02)';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = 'transparent';
              e.target.style.transform = 'scale(1)';
            }}
          >
            🍰 Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
}

export default Cart;