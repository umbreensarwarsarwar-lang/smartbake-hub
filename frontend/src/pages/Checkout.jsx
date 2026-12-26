// frontend/src/pages/customer/Checkout.jsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import API from '../services/api';

function Checkout() {
  const navigate = useNavigate();
  const { cart, removeFromCart, updateQuantity, clearCart, getCartTotal, getCartCount } = useCart();

  // ===== STATE =====
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [error, setError] = useState('');

  // ===== FORM STATE =====
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: 'Lahore',
    landmark: '',
    deliveryInstructions: '',
    paymentMethod: 'cash',
    deliveryDate: '',
    deliveryTime: 'ASAP'
  });

  // ===== DELIVERY OPTIONS =====
  const cities = ['Lahore', 'Karachi', 'Islamabad', 'Faisalabad', 'Rawalpindi', 'Multan', 'Peshawar', 'Quetta'];
  const timeSlots = ['ASAP', '10:00 AM - 12:00 PM', '12:00 PM - 2:00 PM', '2:00 PM - 4:00 PM', '4:00 PM - 6:00 PM', '6:00 PM - 8:00 PM'];

  // ✅ UPDATED: Payment methods with Stripe
  const paymentMethods = [
    { id: 'cash', label: 'Cash on Delivery', icon: '💵', color: '#4CAF50' },
    { id: 'stripe', label: 'Credit/Debit Card', icon: '💳', color: '#2196F3' },
    { id: 'easypaisa', label: 'EasyPaisa', icon: '📱', color: '#FF9800' },
    { id: 'jazzcash', label: 'JazzCash', icon: '📱', color: '#9C27B0' }
  ];

  // ===== GET CART DATA =====
  const cartItems = cart || [];
  const subtotal = getCartTotal ? getCartTotal() : 0;
  const cartCount = getCartCount ? getCartCount() : 0;
  const deliveryFee = subtotal > 0 ? 150 : 0;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + deliveryFee + tax;

  // ===== LOAD USER DATA =====
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      setFormData(prev => ({
        ...prev,
        fullName: userData.name || '',
        email: userData.email || '',
        phone: userData.phone || '',
        address: userData.address || '',
        city: userData.city || 'Lahore'
      }));
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  }, [navigate]);

  // ===== HANDLE FORM CHANGE =====
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // ===== HANDLE REMOVE ITEM =====
  const handleRemoveItem = (itemId) => {
    if (removeFromCart) {
      removeFromCart(itemId);
    }
  };

  // ===== HANDLE QUANTITY CHANGE =====
  const handleQuantityChange = (itemId, newQuantity) => {
    if (newQuantity < 1) return;
    if (updateQuantity) {
      updateQuantity(itemId, newQuantity);
    }
  };

  // ===== GET PRODUCT ID =====
  const getProductId = (item) => {
    return item._id || item.id || (item.product && (item.product._id || item.product.id));
  };

  // ===== GET PRODUCT NAME =====
  const getProductName = (item) => {
    return item.name || item.product?.name || 'Product';
  };

  // ===== GET PRODUCT PRICE =====
  const getProductPrice = (item) => {
    return item.price || item.product?.price || 0;
  };

  // ===== GET PRODUCT IMAGE =====
  const getProductImage = (item) => {
    return item.image || item.product?.images?.[0] || '/images/cakes/birthday-chocolate.jpg';
  };

  // ===== GET PAYMENT METHOD LABEL =====
  const getPaymentLabel = (id) => {
    const method = paymentMethods.find(m => m.id === id);
    return method ? method.label : id;
  };

  // ===== ✅ PAYMENT METHOD MAPPING FOR BACKEND =====
  const getPaymentMethodBackend = (method) => {
    const map = {
      'cash': 'cashOnDelivery',
      'stripe': 'stripe',
      'easypaisa': 'easypaisa',
      'jazzcash': 'jazzcash'
    };
    return map[method] || 'cashOnDelivery';
  };

  // ===== ✅ HANDLE PLACE ORDER WITH STRIPE SUPPORT =====
  const handlePlaceOrder = async () => {
    setError('');

    // ✅ Validate required fields
    if (!formData.fullName || formData.fullName.trim() === '') {
      alert('⚠️ Please enter your full name');
      return;
    }
    if (!formData.phone || formData.phone.trim() === '') {
      alert('⚠️ Please enter your phone number');
      return;
    }
    if (!formData.address || formData.address.trim() === '') {
      alert('⚠️ Please enter your delivery address');
      return;
    }
    if (!cartItems || cartItems.length === 0) {
      alert('🛒 Your cart is empty! Please add items before checkout.');
      return;
    }

    setLoading(true);

    try {
      // ✅ Get user ID from localStorage
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      const userId = userData._id || userData.id;

      if (!userId) {
        alert('🔐 User not found. Please login again.');
        navigate('/login');
        setLoading(false);
        return;
      }

      // ✅ Build order data - ALL required fields
      const orderData = {
        // ✅ Customer Information
        customerName: formData.fullName.trim(),
        customerEmail: formData.email?.trim() || 'customer@email.com',
        customerPhone: formData.phone.trim(),
        customer: userId,
        userId: userId,

        // ✅ Order Items
        items: cartItems.map(item => ({
          name: getProductName(item),
          quantity: item.quantity || 1,
          price: getProductPrice(item),
          image: getProductImage(item),
          isCustom: !!(item.customization || item.customizations),
          customDetails: item.customization
            ? JSON.stringify(item.customization)
            : item.customizations
              ? JSON.stringify(item.customizations)
              : ''
        })),

        // ✅ Pricing
        subtotal: subtotal,
        tax: tax,
        deliveryFee: deliveryFee,
        discount: 0,
        couponCode: '',
        total: total,

        // ✅ Delivery Information
        deliveryAddress: {
          street: formData.address.trim(),
          city: formData.city || 'Lahore',
          state: 'Punjab',
          zipCode: '54000',
          country: 'Pakistan'
        },
        deliveryInstructions: formData.deliveryInstructions || '',
        estimatedDelivery: null,

        // ✅ Payment Information - Using mapping function
        paymentMethod: getPaymentMethodBackend(formData.paymentMethod),
        paymentStatus: 'pending',

        // ✅ Status
        status: 'Pending',

        // ✅ Additional Info
        notes: formData.deliveryInstructions || '',
        isCustomOrder: false,
        customDetails: '',

        // ✅ Delivery Date & Time
        deliveryDate: formData.deliveryDate || '',
        deliveryTime: formData.deliveryTime || 'ASAP'
      };

      console.log('📦 Sending order data:', JSON.stringify(orderData, null, 2));

      const token = localStorage.getItem('token');
      if (!token) {
        alert('🔐 Please login first to place an order!');
        navigate('/login');
        setLoading(false);
        return;
      }

      // ✅ Step 1: Place Order
      const response = await API.post('/orders', orderData);

      console.log('✅ Order placed:', response.data);

      const newOrderId = response.data.order?.orderId ||
        response.data.data?.orderId ||
        '#' + (response.data.order?._id?.slice(-6) || Date.now().toString().slice(-6));
      setOrderId(newOrderId);

      // ✅ Step 2: If payment method is Stripe, redirect to Stripe
      if (formData.paymentMethod === 'stripe') {
        try {
          // Get product details for Stripe
          const stripeItems = cartItems.map(item => ({
            name: getProductName(item),
            price: getProductPrice(item),
            quantity: item.quantity || 1,
            image: getProductImage(item)
          }));

          const stripeResponse = await API.post('/payments/create-checkout-session', {
            orderId: newOrderId,
            total: total,
            items: stripeItems,
            customerEmail: formData.email || 'customer@email.com'
          });

          // ✅ Redirect to Stripe Checkout
          if (stripeResponse.data.url) {
            window.location.href = stripeResponse.data.url;
            setLoading(false);
            return;
          } else {
            throw new Error('No Stripe URL received');
          }

        } catch (stripeError) {
          console.error('❌ Stripe error:', stripeError);
          alert('❌ Payment gateway error. Please try again or use Cash on Delivery.');
          setLoading(false);
          return;
        }
      }

      // ✅ Step 3: Cash on Delivery flow
      if (clearCart) {
        clearCart();
      }

      setStep(3);

      alert('🎉 Order placed successfully!\n\n' +
        'Order ID: ' + newOrderId + '\n' +
        'Total: Rs. ' + total.toLocaleString() + '\n\n' +
        'Thank you for ordering from SmartBake Hub! 🧁'
      );

    } catch (error) {
      console.error('❌ Order error:', error);
      console.error('❌ Error response:', error.response?.data);

      const errorMsg = error.response?.data?.message ||
        error.response?.data?.error ||
        'Failed to place order. Please try again.';
      setError(errorMsg);

      if (error.response?.data?.errors) {
        const validationErrors = error.response.data.errors;
        const errorList = Object.keys(validationErrors).map(key =>
          `${key}: ${validationErrors[key]}`
        ).join('\n');
        alert('❌ Validation failed:\n' + errorList);
      } else {
        alert('❌ ' + errorMsg);
      }

      if (error.response?.status === 401) {
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  // ===== GO TO NEXT STEP =====
  const nextStep = () => {
    if (step === 1) {
      if (!cartItems || cartItems.length === 0) {
        alert('🛒 Your cart is empty! Please add items before checkout.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      handlePlaceOrder();
    }
  };

  // ===== GO TO PREVIOUS STEP =====
  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  // ===== HANDLE CONTINUE SHOPPING =====
  const handleContinueShopping = () => {
    navigate('/products');
  };

  // ===== HANDLE VIEW ORDERS =====
  const handleViewOrders = () => {
    navigate('/my-orders');
  };

  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '30px 20px',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fff5f7 0%, #ffffff 50%, #fce4ec 100%)'
    }}>

      {/* ===== HERO SECTION ===== */}
      <div style={{
        textAlign: 'center',
        padding: '30px 20px 25px',
        background: 'linear-gradient(135deg, #d81b60 0%, #ad1457 100%)',
        borderRadius: '20px',
        marginBottom: '30px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          fontSize: '150px',
          opacity: 0.08
        }}>💳</div>
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '-30px',
          fontSize: '120px',
          opacity: 0.08
        }}>🛒</div>

        <h1 style={{
          fontSize: '34px',
          color: '#ffffff',
          fontWeight: 'bold',
          marginBottom: '8px',
          position: 'relative',
          zIndex: 1
        }}>
          💳 Checkout
        </h1>
        <p style={{
          fontSize: '16px',
          color: 'rgba(255,255,255,0.9)',
          maxWidth: '500px',
          margin: '0 auto',
          position: 'relative',
          zIndex: 1
        }}>
          Complete your order and get ready to enjoy delicious treats! 🧁
        </p>

        {/* ===== STEP INDICATOR ===== */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '30px',
          marginTop: '20px',
          position: 'relative',
          zIndex: 1
        }}>
          {[
            { num: 1, label: 'Review Cart' },
            { num: 2, label: 'Delivery Info' },
            { num: 3, label: 'Confirmation' }
          ].map((s) => (
            <div key={s.num} style={{ textAlign: 'center' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: step >= s.num ? '#ffffff' : 'rgba(255,255,255,0.2)',
                color: step >= s.num ? '#d81b60' : '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
                fontWeight: 'bold',
                margin: '0 auto 4px',
                border: step >= s.num ? 'none' : '2px solid rgba(255,255,255,0.3)'
              }}>
                {step > s.num ? '✓' : s.num}
              </div>
              <div style={{
                fontSize: '11px',
                color: step >= s.num ? '#ffffff' : 'rgba(255,255,255,0.5)'
              }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div style={{
          backgroundColor: '#ffebee',
          color: '#c62828',
          padding: '15px',
          borderRadius: '10px',
          marginBottom: '20px',
          border: '1px solid #ef9a9a'
        }}>
          ❌ {error}
        </div>
      )}

      {/* ===== MAIN CONTENT ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 360px',
        gap: '25px',
        alignItems: 'start'
      }}>

        {/* ===== LEFT SIDE: Checkout Steps ===== */}
        <div>

          {/* ===== STEP 1: Review Cart ===== */}
          {step === 1 && (
            <div style={{
              backgroundColor: '#ffffff',
              padding: '25px',
              borderRadius: '16px',
              border: '1px solid #fce4ec',
              boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '15px'
              }}>
                <h2 style={{
                  fontSize: '20px',
                  color: '#4a1a2a',
                  fontWeight: 'bold'
                }}>
                  🛒 Review Your Order
                </h2>
                <span style={{
                  fontSize: '14px',
                  color: '#5d3a4a',
                  backgroundColor: '#fdf2f5',
                  padding: '4px 12px',
                  borderRadius: '12px',
                  border: '1px solid #fce4ec'
                }}>
                  {cartItems.length} Items
                </span>
              </div>

              {cartItems.length > 0 ? (
                <>
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    maxHeight: '400px',
                    overflowY: 'auto',
                    paddingRight: '5px'
                  }}>
                    {cartItems.map((item) => {
                      const qty = item.quantity || 1;
                      const itemId = getProductId(item);
                      return (
                        <div
                          key={itemId || Math.random()}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '12px',
                            backgroundColor: '#fdf2f5',
                            borderRadius: '12px',
                            border: '1px solid #fce4ec',
                            transition: 'all 0.3s ease'
                          }}
                        >
                          <img
                            src={getProductImage(item)}
                            alt={getProductName(item)}
                            style={{
                              width: '55px',
                              height: '55px',
                              borderRadius: '8px',
                              objectFit: 'cover',
                              border: '1px solid #fce4ec'
                            }}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = 'https://via.placeholder.com/55x55/fdf2f5/d81b60?text=🎂';
                            }}
                          />
                          <div style={{ flex: 1 }}>
                            <div style={{
                              fontSize: '14px',
                              fontWeight: '600',
                              color: '#4a1a2a'
                            }}>
                              {getProductName(item)}
                            </div>
                            <div style={{
                              fontSize: '13px',
                              color: '#d81b60',
                              fontWeight: 'bold'
                            }}>
                              Rs. {getProductPrice(item)} × {qty} = Rs. {(getProductPrice(item) * qty).toLocaleString()}
                            </div>
                          </div>
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}>
                            <button
                              onClick={() => handleQuantityChange(itemId, qty - 1)}
                              style={{
                                padding: '3px 10px',
                                backgroundColor: '#d81b60',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '16px',
                                fontWeight: 'bold'
                              }}
                            >
                              −
                            </button>
                            <span style={{
                              fontSize: '16px',
                              fontWeight: 'bold',
                              color: '#4a1a2a',
                              minWidth: '28px',
                              textAlign: 'center'
                            }}>
                              {qty}
                            </span>
                            <button
                              onClick={() => handleQuantityChange(itemId, qty + 1)}
                              style={{
                                padding: '3px 10px',
                                backgroundColor: '#d81b60',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '16px',
                                fontWeight: 'bold'
                              }}
                            >
                              +
                            </button>
                          </div>
                          <button
                            onClick={() => handleRemoveItem(itemId)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#f44336',
                              cursor: 'pointer',
                              fontSize: '20px',
                              padding: '4px 8px'
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <div style={{
                    marginTop: '15px',
                    paddingTop: '15px',
                    borderTop: '2px solid #fce4ec',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '10px'
                  }}>
                    <button
                      onClick={handleContinueShopping}
                      style={{
                        padding: '8px 20px',
                        backgroundColor: 'transparent',
                        color: '#d81b60',
                        border: '1px solid #d81b60',
                        borderRadius: '20px',
                        fontSize: '14px',
                        cursor: 'pointer'
                      }}
                    >
                      🛒 Continue Shopping
                    </button>
                    <div style={{
                      fontSize: '18px',
                      fontWeight: 'bold',
                      color: '#d81b60'
                    }}>
                      Total: Rs. {total.toLocaleString()}
                    </div>
                  </div>
                </>
              ) : (
                <div style={{
                  textAlign: 'center',
                  padding: '50px 20px',
                  color: '#5d3a4a'
                }}>
                  <div style={{ fontSize: '60px', marginBottom: '10px' }}>🛒</div>
                  <h3 style={{ color: '#4a1a2a', marginBottom: '5px' }}>Your cart is empty</h3>
                  <p style={{ marginBottom: '15px' }}>Add some delicious treats to your cart!</p>
                  <button
                    onClick={handleContinueShopping}
                    style={{
                      padding: '12px 30px',
                      backgroundColor: '#d81b60',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '25px',
                      fontSize: '16px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      boxShadow: '0 4px 20px rgba(216,27,96,0.25)'
                    }}
                  >
                    Browse Products
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ===== STEP 2: Delivery Info ===== */}
          {step === 2 && (
            <div style={{
              backgroundColor: '#ffffff',
              padding: '25px',
              borderRadius: '16px',
              border: '1px solid #fce4ec',
              boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)'
            }}>
              <h2 style={{
                fontSize: '20px',
                color: '#4a1a2a',
                fontWeight: 'bold',
                marginBottom: '15px'
              }}>
                📋 Delivery Information
              </h2>

              <div style={{ display: 'grid', gap: '15px' }}>
                {/* Full Name */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#4a1a2a',
                    marginBottom: '4px'
                  }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      backgroundColor: '#fdf2f5',
                      outline: 'none',
                      color: '#4a1a2a',
                      boxSizing: 'border-box',
                      transition: 'all 0.3s ease'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#d81b60';
                      e.target.style.boxShadow = '0 0 0 4px rgba(216,27,96,0.08)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#fce4ec';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>

                {/* Email & Phone */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '15px'
                }}>
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#4a1a2a',
                      marginBottom: '4px'
                    }}>
                      Email Address
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="your@email.com"
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: '10px',
                        border: '1px solid #fce4ec',
                        fontSize: '14px',
                        backgroundColor: '#fdf2f5',
                        outline: 'none',
                        color: '#4a1a2a',
                        boxSizing: 'border-box',
                        transition: 'all 0.3s ease'
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = '#d81b60';
                        e.target.style.boxShadow = '0 0 0 4px rgba(216,27,96,0.08)';
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = '#fce4ec';
                        e.target.style.boxShadow = 'none';
                      }}
                    />
                  </div>
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#4a1a2a',
                      marginBottom: '4px'
                    }}>
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="03XX-XXXXXXX"
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: '10px',
                        border: '1px solid #fce4ec',
                        fontSize: '14px',
                        backgroundColor: '#fdf2f5',
                        outline: 'none',
                        color: '#4a1a2a',
                        boxSizing: 'border-box',
                        transition: 'all 0.3s ease'
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = '#d81b60';
                        e.target.style.boxShadow = '0 0 0 4px rgba(216,27,96,0.08)';
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = '#fce4ec';
                        e.target.style.boxShadow = 'none';
                      }}
                    />
                  </div>
                </div>

                {/* Address */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#4a1a2a',
                    marginBottom: '4px'
                  }}>
                    Delivery Address *
                  </label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Street, House No., Area"
                    rows="2"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      backgroundColor: '#fdf2f5',
                      outline: 'none',
                      color: '#4a1a2a',
                      boxSizing: 'border-box',
                      resize: 'vertical',
                      fontFamily: 'inherit',
                      transition: 'all 0.3s ease'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#d81b60';
                      e.target.style.boxShadow = '0 0 0 4px rgba(216,27,96,0.08)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#fce4ec';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>

                {/* City & Landmark */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '15px'
                }}>
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#4a1a2a',
                      marginBottom: '4px'
                    }}>
                      City *
                    </label>
                    <select
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: '10px',
                        border: '1px solid #fce4ec',
                        fontSize: '14px',
                        backgroundColor: '#fdf2f5',
                        outline: 'none',
                        color: '#4a1a2a',
                        cursor: 'pointer'
                      }}
                    >
                      {cities.map((city) => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#4a1a2a',
                      marginBottom: '4px'
                    }}>
                      Landmark (Optional)
                    </label>
                    <input
                      type="text"
                      name="landmark"
                      value={formData.landmark}
                      onChange={handleChange}
                      placeholder="Near mosque, school etc."
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: '10px',
                        border: '1px solid #fce4ec',
                        fontSize: '14px',
                        backgroundColor: '#fdf2f5',
                        outline: 'none',
                        color: '#4a1a2a',
                        boxSizing: 'border-box',
                        transition: 'all 0.3s ease'
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = '#d81b60';
                        e.target.style.boxShadow = '0 0 0 4px rgba(216,27,96,0.08)';
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = '#fce4ec';
                        e.target.style.boxShadow = 'none';
                      }}
                    />
                  </div>
                </div>

                {/* Delivery Date & Time */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '15px'
                }}>
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#4a1a2a',
                      marginBottom: '4px'
                    }}>
                      Delivery Date
                    </label>
                    <input
                      type="date"
                      name="deliveryDate"
                      value={formData.deliveryDate}
                      onChange={handleChange}
                      min={new Date().toISOString().split('T')[0]}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: '10px',
                        border: '1px solid #fce4ec',
                        fontSize: '14px',
                        backgroundColor: '#fdf2f5',
                        outline: 'none',
                        color: '#4a1a2a',
                        boxSizing: 'border-box',
                        transition: 'all 0.3s ease'
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = '#d81b60';
                        e.target.style.boxShadow = '0 0 0 4px rgba(216,27,96,0.08)';
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = '#fce4ec';
                        e.target.style.boxShadow = 'none';
                      }}
                    />
                  </div>
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#4a1a2a',
                      marginBottom: '4px'
                    }}>
                      Delivery Time
                    </label>
                    <select
                      name="deliveryTime"
                      value={formData.deliveryTime}
                      onChange={handleChange}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: '10px',
                        border: '1px solid #fce4ec',
                        fontSize: '14px',
                        backgroundColor: '#fdf2f5',
                        outline: 'none',
                        color: '#4a1a2a',
                        cursor: 'pointer'
                      }}
                    >
                      {timeSlots.map((slot) => (
                        <option key={slot} value={slot}>{slot}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Payment Method */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#4a1a2a',
                    marginBottom: '4px'
                  }}>
                    Payment Method *
                  </label>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                    gap: '10px'
                  }}>
                    {paymentMethods.map((method) => {
                      const isSelected = formData.paymentMethod === method.id;
                      return (
                        <button
                          key={method.id}
                          onClick={() => setFormData(prev => ({ ...prev, paymentMethod: method.id }))}
                          style={{
                            padding: '12px',
                            backgroundColor: isSelected ? method.color : '#fdf2f5',
                            color: isSelected ? '#ffffff' : '#4a1a2a',
                            border: isSelected ? '2px solid ' + method.color : '2px solid #fce4ec',
                            borderRadius: '12px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: isSelected ? '600' : '500',
                            transition: 'all 0.3s ease',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px'
                          }}
                          onMouseEnter={(e) => {
                            if (!isSelected) {
                              e.target.style.backgroundColor = '#fce4ec';
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (!isSelected) {
                              e.target.style.backgroundColor = '#fdf2f5';
                            }
                          }}
                        >
                          <span style={{ fontSize: '20px' }}>{method.icon}</span>
                          {method.label}
                          {isSelected && <span>✓</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Special Instructions */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#4a1a2a',
                    marginBottom: '4px'
                  }}>
                    Special Instructions (Optional)
                  </label>
                  <textarea
                    name="deliveryInstructions"
                    value={formData.deliveryInstructions}
                    onChange={handleChange}
                    placeholder="Any special instructions for delivery..."
                    rows="2"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      backgroundColor: '#fdf2f5',
                      outline: 'none',
                      color: '#4a1a2a',
                      boxSizing: 'border-box',
                      resize: 'vertical',
                      fontFamily: 'inherit',
                      transition: 'all 0.3s ease'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#d81b60';
                      e.target.style.boxShadow = '0 0 0 4px rgba(216,27,96,0.08)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#fce4ec';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* ===== STEP 3: Order Confirmation ===== */}
          {step === 3 && (
            <div style={{
              backgroundColor: '#ffffff',
              padding: '25px',
              borderRadius: '16px',
              border: '1px solid #fce4ec',
              boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '64px', marginBottom: '15px' }}>🎉</div>
              <h2 style={{
                fontSize: '24px',
                color: '#4a1a2a',
                fontWeight: 'bold',
                marginBottom: '8px'
              }}>
                Order Placed Successfully!
              </h2>
              <p style={{ color: '#5d3a4a', marginBottom: '5px' }}>
                Thank you for your order! We'll start preparing it right away.
              </p>
              <p style={{
                fontSize: '18px',
                fontWeight: 'bold',
                color: '#d81b60',
                marginBottom: '20px'
              }}>
                Order ID: {orderId}
              </p>

              <div style={{
                backgroundColor: '#fdf2f5',
                borderRadius: '12px',
                padding: '15px',
                marginBottom: '20px',
                border: '1px solid #fce4ec',
                textAlign: 'left'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                  <span style={{ color: '#5d3a4a' }}>Total Items</span>
                  <span style={{ fontWeight: '600', color: '#4a1a2a' }}>{cartItems.length}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                  <span style={{ color: '#5d3a4a' }}>Total Amount</span>
                  <span style={{ fontWeight: 'bold', color: '#d81b60' }}>Rs. {total.toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                  <span style={{ color: '#5d3a4a' }}>Payment Method</span>
                  <span style={{ fontWeight: '600', color: '#4a1a2a' }}>{getPaymentLabel(formData.paymentMethod)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                  <span style={{ color: '#5d3a4a' }}>Delivery Address</span>
                  <span style={{ fontWeight: '600', color: '#4a1a2a' }}>{formData.address}, {formData.city}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                  <span style={{ color: '#5d3a4a' }}>Delivery Time</span>
                  <span style={{ fontWeight: '600', color: '#4a1a2a' }}>{formData.deliveryTime}</span>
                </div>
              </div>

              <div style={{
                display: 'flex',
                gap: '12px',
                justifyContent: 'center',
                flexWrap: 'wrap'
              }}>
                <button
                  onClick={handleViewOrders}
                  style={{
                    padding: '12px 30px',
                    backgroundColor: '#d81b60',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    boxShadow: '0 4px 20px rgba(216,27,96,0.25)'
                  }}
                >
                  📦 View My Orders
                </button>
                <button
                  onClick={handleContinueShopping}
                  style={{
                    padding: '12px 30px',
                    backgroundColor: 'transparent',
                    color: '#d81b60',
                    border: '1px solid #d81b60',
                    borderRadius: '12px',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                  }}
                >
                  🛒 Continue Shopping
                </button>
              </div>
            </div>
          )}

          {/* ===== NAVIGATION BUTTONS ===== */}
          {step < 3 && (
            <div style={{
              display: 'flex',
              gap: '12px',
              marginTop: '20px',
              justifyContent: 'space-between'
            }}>
              {step > 1 && (
                <button
                  onClick={prevStep}
                  style={{
                    padding: '12px 30px',
                    backgroundColor: 'transparent',
                    color: '#5d3a4a',
                    border: '1px solid #fce4ec',
                    borderRadius: '12px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  ← Back
                </button>
              )}
              <button
                onClick={nextStep}
                disabled={loading}
                style={{
                  padding: '12px 35px',
                  backgroundColor: loading ? '#cccccc' : '#d81b60',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  boxShadow: loading ? 'none' : '0 4px 20px rgba(216,27,96,0.25)',
                  marginLeft: 'auto'
                }}
              >
                {loading ? '⏳ Processing...' : step === 1 ? 'Proceed to Delivery →' : '🛒 Place Order'}
              </button>
            </div>
          )}
        </div>

        {/* ===== RIGHT SIDE: Order Summary ===== */}
        <div style={{
          position: 'sticky',
          top: '100px'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            padding: '25px',
            borderRadius: '16px',
            border: '1px solid #fce4ec',
            boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)'
          }}>
            <h3 style={{
              fontSize: '18px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '15px'
            }}>
              📋 Order Summary
            </h3>

            {cartItems.length > 0 ? (
              <>
                <div style={{
                  maxHeight: '200px',
                  overflowY: 'auto',
                  marginBottom: '15px'
                }}>
                  {cartItems.map((item) => {
                    const qty = item.quantity || 1;
                    return (
                      <div
                        key={getProductId(item) || Math.random()}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          padding: '6px 0',
                          borderBottom: '1px solid #fce4ec',
                          fontSize: '13px'
                        }}
                      >
                        <span style={{ color: '#4a1a2a' }}>
                          {getProductName(item)} × {qty}
                        </span>
                        <span style={{ fontWeight: '600', color: '#d81b60' }}>
                          Rs. {(getProductPrice(item) * qty).toLocaleString()}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div style={{
                  borderTop: '2px solid #fce4ec',
                  paddingTop: '12px'
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '4px 0',
                    fontSize: '14px',
                    color: '#5d3a4a'
                  }}>
                    <span>Subtotal</span>
                    <span>Rs. {subtotal.toLocaleString()}</span>
                  </div>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '4px 0',
                    fontSize: '14px',
                    color: '#5d3a4a'
                  }}>
                    <span>Delivery Fee</span>
                    <span>{deliveryFee === 0 ? 'Free' : 'Rs. ' + deliveryFee.toLocaleString()}</span>
                  </div>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '4px 0',
                    fontSize: '14px',
                    color: '#5d3a4a'
                  }}>
                    <span>Tax (5%)</span>
                    <span>Rs. {tax.toLocaleString()}</span>
                  </div>

                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '12px 0',
                    marginTop: '8px',
                    borderTop: '2px solid #d81b60',
                    fontSize: '18px',
                    fontWeight: 'bold'
                  }}>
                    <span style={{ color: '#4a1a2a' }}>Total</span>
                    <span style={{ color: '#d81b60' }}>Rs. {total.toLocaleString()}</span>
                  </div>
                </div>

                {step === 2 && (
                  <div style={{
                    marginTop: '15px',
                    padding: '12px',
                    backgroundColor: '#fdf2f5',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '13px',
                    color: '#5d3a4a'
                  }}>
                    <div>📦 Delivery to: <strong>{formData.address || 'Not specified'}</strong></div>
                    <div>💳 Payment: <strong>{getPaymentLabel(formData.paymentMethod)}</strong></div>
                  </div>
                )}

                <div style={{
                  marginTop: '10px',
                  padding: '8px',
                  backgroundColor: '#fce4ec',
                  borderRadius: '8px',
                  textAlign: 'center',
                  fontSize: '13px',
                  color: '#4a1a2a'
                }}>
                  {cartItems.length} item{cartItems.length > 1 ? 's' : ''} in your cart
                </div>
              </>
            ) : (
              <div style={{
                textAlign: 'center',
                padding: '30px 10px',
                color: '#5d3a4a'
              }}>
                <div style={{ fontSize: '36px' }}>🛒</div>
                <p>Your cart is empty</p>
              </div>
            )}
          </div>

          {/* Trust Badges */}
          <div style={{
            marginTop: '15px',
            backgroundColor: '#ffffff',
            padding: '15px',
            borderRadius: '12px',
            border: '1px solid #fce4ec',
            textAlign: 'center'
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              gap: '8px'
            }}>
              <div>
                <div style={{ fontSize: '20px' }}>🛡️</div>
                <div style={{ fontSize: '10px', color: '#5d3a4a' }}>Secure</div>
              </div>
              <div>
                <div style={{ fontSize: '20px' }}>🚚</div>
                <div style={{ fontSize: '10px', color: '#5d3a4a' }}>Fast Delivery</div>
              </div>
              <div>
                <div style={{ fontSize: '20px' }}>💎</div>
                <div style={{ fontSize: '10px', color: '#5d3a4a' }}>Premium</div>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}

export default Checkout;