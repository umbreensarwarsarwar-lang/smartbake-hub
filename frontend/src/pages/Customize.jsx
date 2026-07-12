import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function Customize() {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  // State for all customization options
  const [size, setSize] = useState('2lb');
  const [flavor, setFlavor] = useState('Chocolate');
  const [color, setColor] = useState('#ff6b6b');
  const [toppings, setToppings] = useState([]);
  const [message, setMessage] = useState('');
  const [candles, setCandles] = useState(0);
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);

  // Available options
  const flavors = ['Chocolate', 'Vanilla', 'Strawberry', 'Red Velvet', 'Pineapple', 'Blueberry'];
  const toppingsList = [
    { name: 'Sprinkles', icon: '🌈', price: 50 },
    { name: 'Nuts', icon: '🥜', price: 100 },
    { name: 'Cherries', icon: '🍒', price: 150 },
    { name: 'Chocolate Chips', icon: '🍫', price: 100 },
    { name: 'Roses', icon: '🌹', price: 200 },
    { name: 'Candies', icon: '🍬', price: 50 }
  ];

  // Price data
  const sizePrices = {
    '1lb': 1000,
    '2lb': 1500,
    '3lb': 2000
  };

  const sizeDimensions = {
    '1lb': { width: '120px', height: '60px', tier2: '100px' },
    '2lb': { width: '160px', height: '75px', tier2: '130px' },
    '3lb': { width: '200px', height: '90px', tier2: '160px' }
  };

  const sizeLabels = {
    '1lb': 'Small (6")',
    '2lb': 'Medium (8")',
    '3lb': 'Large (10")'
  };

  // Toggle topping
  const toggleTopping = (toppingName) => {
    if (toppings.includes(toppingName)) {
      setToppings(toppings.filter(t => t !== toppingName));
    } else {
      setToppings([...toppings, toppingName]);
    }
  };

  // Calculate total price
  const calculateSubtotal = () => {
    let total = sizePrices[size];
    toppings.forEach(t => {
      const topping = toppingsList.find(tl => tl.name === t);
      if (topping) total += topping.price;
    });
    total += candles * 20;
    return total;
  };

  const subtotal = calculateSubtotal();
  const deliveryFee = subtotal > 0 ? 150 : 0;
  const total = subtotal + deliveryFee - discount;

  // Apply coupon
  const applyCoupon = () => {
    if (coupon === 'BAKE10') {
      setDiscount(subtotal * 0.1);
      alert('🎉 Coupon applied! 10% discount!');
    } else if (coupon === 'FREESHIP') {
      alert('🎉 Free shipping applied!');
    } else {
      alert('❌ Invalid coupon code');
    }
  };

  // Reset all customizations
  const resetAll = () => {
    setSize('2lb');
    setFlavor('Chocolate');
    setColor('#ff6b6b');
    setToppings([]);
    setMessage('');
    setCandles(0);
    setCoupon('');
    setDiscount(0);
  };

  // Handle add to cart
  const handleAddToCart = () => {
    const cake = {
      id: Date.now(),
      name: `${flavor} Cake (${size})`,
      price: total,
      image: '/images/cakes/birthday-chocolate.jpg'
    };

    const customization = {
      size: size,
      flavor: flavor,
      color: color,
      toppings: toppings,
      message: message,
      candles: candles
    };

    addToCart(cake, customization);
    alert(`🎉 "${cake.name}" added to cart!\n\n` +
      `Size: ${size}\n` +
      `Flavor: ${flavor}\n` +
      `Toppings: ${toppings.join(', ') || 'None'}\n` +
      `Message: ${message || 'No message'}\n` +
      `Candles: ${candles}\n` +
      `Total: Rs. ${total}`
    );
    navigate('/cart');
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
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1 style={{
          fontSize: '38px',
          color: '#4a1a2a',
          marginBottom: '5px',
          fontWeight: 'bold'
        }}>
          🎨 Design Your Dream Cake
        </h1>
        <p style={{
          color: '#5d3a4a',
          fontSize: '16px'
        }}>
          Customize every detail and watch your dream cake come to life!
        </p>
      </div>

      {/* ===== MAIN LAYOUT ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 320px',
        gap: '30px',
        alignItems: 'start'
      }}>

        {/* ===== LEFT SIDE: Customization ===== */}
        <div>

          {/* Live Preview Banner */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: '#ffffff',
            padding: '12px 20px',
            borderRadius: '12px',
            marginBottom: '20px',
            boxShadow: '0 2px 15px rgba(0,0,0,0.04)',
            border: '1px solid #fce4ec',
            flexWrap: 'wrap',
            gap: '10px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '24px' }}>🎬</span>
              <span style={{ fontWeight: 'bold', color: '#4a1a2a' }}>Live 3D Preview</span>
              <span style={{
                fontSize: '12px',
                backgroundColor: '#d81b60',
                color: '#fff',
                padding: '2px 12px',
                borderRadius: '12px'
              }}>Real-time updates</span>
            </div>
            <div style={{ display: 'flex', gap: '15px' }}>
              <span style={{ fontSize: '13px', color: '#5d3a4a' }}>✅ 100% Customizable</span>
              <span style={{ fontSize: '13px', color: '#5d3a4a' }}>🎂 Freshly Baked</span>
            </div>
          </div>

          {/* ===== REALISTIC 3D CAKE PREVIEW ===== */}
          <div style={{
            backgroundColor: '#ffffff',
            padding: '30px',
            borderRadius: '16px',
            marginBottom: '20px',
            border: '1px solid #fce4ec',
            textAlign: 'center'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '15px'
            }}>
              <h3 style={{
                fontSize: '16px',
                color: '#4a1a2a',
                fontWeight: 'bold'
              }}>
                🎂 Your Cake Preview
              </h3>
              <span style={{
                fontSize: '12px',
                backgroundColor: '#d81b60',
                color: '#fff',
                padding: '3px 12px',
                borderRadius: '12px'
              }}>
                Live 3D
              </span>
            </div>

            {/* Cake Display - REALISTIC 3D */}
            <div style={{
              backgroundColor: '#fdf2f5',
              borderRadius: '16px',
              padding: '30px 20px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: '280px',
              position: 'relative',
              border: '2px dashed #fce4ec'
            }}>

              {/* ===== REALISTIC 3D CAKE ===== */}
              <div style={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                width: '100%',
                maxWidth: '280px'
              }}>

                {/* CANDLES (on top) */}
                {candles > 0 && (
                  <div style={{
                    display: 'flex',
                    gap: '8px',
                    justifyContent: 'center',
                    marginBottom: '2px',
                    zIndex: 5,
                    flexWrap: 'wrap'
                  }}>
                    {[...Array(Math.min(candles, 8))].map((_, i) => (
                      <div key={i} style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center'
                      }}>
                        <div style={{
                          width: '5px',
                          height: '28px',
                          backgroundColor: '#FFD700',
                          borderRadius: '2px 2px 0 0',
                          position: 'relative',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                        }}>
                          <div style={{
                            width: '10px',
                            height: '10px',
                            backgroundColor: '#FF6B00',
                            borderRadius: '50%',
                            position: 'absolute',
                            top: '-6px',
                            left: '-2.5px',
                            animation: 'flicker 0.8s infinite alternate',
                            boxShadow: '0 0 15px rgba(255,107,0,0.3)'
                          }} />
                          <div style={{
                            width: '18px',
                            height: '18px',
                            backgroundColor: 'rgba(255,107,0,0.08)',
                            borderRadius: '50%',
                            position: 'absolute',
                            top: '-10px',
                            left: '-6.5px',
                            filter: 'blur(8px)',
                            animation: 'flicker 1s infinite alternate'
                          }} />
                        </div>
                      </div>
                    ))}
                    {candles > 8 && (
                      <span style={{
                        fontSize: '12px',
                        color: '#d81b60',
                        fontWeight: 'bold',
                        marginTop: '8px'
                      }}>
                        +{candles - 8}
                      </span>
                    )}
                  </div>
                )}

                {/* ===== TOP TIER ===== */}
                <div style={{
                  width: size === '1lb' ? '110px' : size === '2lb' ? '150px' : '190px',
                  height: size === '1lb' ? '55px' : size === '2lb' ? '70px' : '85px',
                  backgroundColor: color,
                  borderRadius: '12px 12px 0 0',
                  border: '2px solid rgba(212, 163, 115, 0.3)',
                  position: 'relative',
                  zIndex: 3,
                  boxShadow: '0 -4px 15px rgba(0,0,0,0.05), inset 0 -10px 30px rgba(0,0,0,0.05)',
                  transition: 'all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {/* Frosting drip - top tier */}
                  <div style={{
                    position: 'absolute',
                    bottom: '-5px',
                    left: '10%',
                    width: '80%',
                    height: '10px',
                    backgroundColor: color,
                    borderRadius: '50%',
                    border: '2px solid rgba(212, 163, 115, 0.15)',
                    filter: 'blur(1px)'
                  }} />

                  {/* Frosting drips hanging down */}
                  <div style={{
                    position: 'absolute',
                    bottom: '-8px',
                    left: '15%',
                    width: '8px',
                    height: '14px',
                    backgroundColor: color,
                    borderRadius: '0 0 50% 50%',
                    opacity: 0.7
                  }} />
                  <div style={{
                    position: 'absolute',
                    bottom: '-8px',
                    right: '20%',
                    width: '6px',
                    height: '10px',
                    backgroundColor: color,
                    borderRadius: '0 0 50% 50%',
                    opacity: 0.6
                  }} />
                  <div style={{
                    position: 'absolute',
                    bottom: '-8px',
                    left: '35%',
                    width: '5px',
                    height: '12px',
                    backgroundColor: color,
                    borderRadius: '0 0 50% 50%',
                    opacity: 0.5
                  }} />

                  {/* Message on top tier */}
                  {message && (
                    <div style={{
                      color: '#ffffff',
                      fontSize: size === '1lb' ? '11px' : size === '2lb' ? '14px' : '18px',
                      fontWeight: 'bold',
                      textShadow: '0 2px 8px rgba(0,0,0,0.3), 0 0 30px rgba(0,0,0,0.1)',
                      textAlign: 'center',
                      padding: '6px',
                      maxWidth: '85%',
                      wordWrap: 'break-word',
                      zIndex: 4,
                      fontFamily: "'Georgia', serif",
                      letterSpacing: '0.5px',
                      lineHeight: '1.2'
                    }}>
                      {message}
                    </div>
                  )}

                  {/* Toppings on top tier */}
                  {toppings.length > 0 && (
                    <div style={{
                      position: 'absolute',
                      top: '-5px',
                      display: 'flex',
                      gap: '4px',
                      flexWrap: 'wrap',
                      justifyContent: 'center',
                      zIndex: 5
                    }}>
                      {toppings.slice(0, 5).map((t, i) => {
                        const topping = toppingsList.find(tl => tl.name === t);
                        return (
                          <span key={i} style={{
                            fontSize: size === '1lb' ? '12px' : '15px',
                            backgroundColor: 'rgba(255,255,255,0.9)',
                            padding: '1px 6px',
                            borderRadius: '10px',
                            border: '1px solid rgba(212,163,115,0.2)',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                            transform: `rotate(${Math.random() * 20 - 10}deg)`
                          }}>
                            {topping.icon}
                          </span>
                        );
                      })}
                      {toppings.length > 5 && (
                        <span style={{
                          fontSize: '11px',
                          backgroundColor: 'rgba(255,255,255,0.9)',
                          padding: '1px 6px',
                          borderRadius: '10px',
                          border: '1px solid rgba(212,163,115,0.2)'
                        }}>
                          +{toppings.length - 5}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* ===== BOTTOM TIER ===== */}
                <div style={{
                  width: size === '1lb' ? '130px' : size === '2lb' ? '180px' : '230px',
                  height: size === '1lb' ? '45px' : size === '2lb' ? '60px' : '75px',
                  backgroundColor: color,
                  borderRadius: '0 0 16px 16px',
                  border: '2px solid rgba(212, 163, 115, 0.3)',
                  borderTop: 'none',
                  position: 'relative',
                  zIndex: 2,
                  marginTop: '-2px',
                  boxShadow: '0 8px 35px rgba(0,0,0,0.12), inset 0 -20px 40px rgba(0,0,0,0.05)',
                  transition: 'all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)'
                }}>
                  {/* Frosting drip - bottom tier */}
                  <div style={{
                    position: 'absolute',
                    top: '-6px',
                    left: '5%',
                    width: '90%',
                    height: '12px',
                    backgroundColor: color,
                    borderRadius: '50%',
                    border: '2px solid rgba(212, 163, 115, 0.1)',
                    filter: 'blur(1px)'
                  }} />

                  {/* Decorative border - bottom tier */}
                  <div style={{
                    position: 'absolute',
                    bottom: '12px',
                    left: '10%',
                    width: '80%',
                    height: '3px',
                    backgroundColor: 'rgba(255,255,255,0.12)',
                    borderRadius: '50%',
                    filter: 'blur(2px)'
                  }} />

                  {/* Shadow base */}
                  <div style={{
                    position: 'absolute',
                    bottom: '-12px',
                    left: '5%',
                    width: '90%',
                    height: '12px',
                    backgroundColor: 'rgba(0,0,0,0.06)',
                    borderRadius: '50%',
                    filter: 'blur(8px)'
                  }} />

                  {/* Decorative dots */}
                  <div style={{
                    position: 'absolute',
                    bottom: '18px',
                    left: '15%',
                    width: '70%',
                    display: 'flex',
                    justifyContent: 'space-around',
                    opacity: 0.2
                  }}>
                    {[...Array(6)].map((_, i) => (
                      <div key={i} style={{
                        width: '4px',
                        height: '4px',
                        backgroundColor: 'rgba(255,255,255,0.6)',
                        borderRadius: '50%'
                      }} />
                    ))}
                  </div>
                </div>

                {/* ===== PLATE ===== */}
                <div style={{
                  width: size === '1lb' ? '150px' : size === '2lb' ? '210px' : '260px',
                  height: '6px',
                  backgroundColor: 'rgba(0,0,0,0.04)',
                  borderRadius: '50%',
                  marginTop: '5px',
                  filter: 'blur(2px)'
                }} />
              </div>

              {/* Size & Flavor Label */}
              <div style={{
                marginTop: '20px',
                fontSize: '14px',
                color: '#5d3a4a',
                display: 'flex',
                gap: '15px',
                flexWrap: 'wrap',
                justifyContent: 'center'
              }}>
                <span style={{
                  backgroundColor: '#ffffff',
                  padding: '4px 14px',
                  borderRadius: '20px',
                  border: '1px solid #fce4ec'
                }}>
                  📏 {sizeLabels[size]}
                </span>
                <span style={{
                  backgroundColor: '#ffffff',
                  padding: '4px 14px',
                  borderRadius: '20px',
                  border: '1px solid #fce4ec'
                }}>
                  🧁 {flavor}
                </span>
                {toppings.length > 0 && (
                  <span style={{
                    backgroundColor: '#ffffff',
                    padding: '4px 14px',
                    borderRadius: '20px',
                    border: '1px solid #fce4ec'
                  }}>
                    🍬 {toppings.length} toppings
                  </span>
                )}
              </div>

              {/* Offer Banner Inside Preview */}
              <div style={{
                marginTop: '15px',
                padding: '8px 15px',
                backgroundColor: '#fce4ec',
                borderRadius: '10px',
                fontSize: '13px',
                color: '#4a1a2a',
                width: '100%',
                textAlign: 'center'
              }}>
                🎁 Add more joy! Get a surprise gift on orders above Rs. 3,000
              </div>
            </div>
          </div>

          {/* ===== SIZE SELECTION ===== */}
          <div style={{
            backgroundColor: '#ffffff',
            padding: '20px',
            borderRadius: '16px',
            marginBottom: '15px',
            border: '1px solid #fce4ec'
          }}>
            <h3 style={{ fontSize: '16px', color: '#4a1a2a', marginBottom: '12px' }}>1. Size &amp; Shape</h3>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {['1lb', '2lb', '3lb'].map(s => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: size === s ? '#d81b60' : '#fdf2f5',
                    color: size === s ? '#fff' : '#4a1a2a',
                    border: size === s ? 'none' : '1px solid #fce4ec',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    fontWeight: size === s ? '600' : '500',
                    transition: 'all 0.3s ease',
                    flex: 1
                  }}
                >
                  {s === '1lb' ? '🌱' : s === '2lb' ? '🌿' : '🌳'} {s}
                  <br />
                  <span style={{
                    fontSize: '12px',
                    color: size === s ? '#fce4ec' : '#8a6d5a'
                  }}>
                    Rs. {sizePrices[s]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* ===== FLAVOR & COLOR ===== */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '15px',
            marginBottom: '15px'
          }}>
            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid #fce4ec'
            }}>
              <h3 style={{ fontSize: '16px', color: '#4a1a2a', marginBottom: '12px' }}>2. Flavor</h3>
              <select
                value={flavor}
                onChange={(e) => setFlavor(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '10px',
                  border: '1px solid #fce4ec',
                  fontSize: '16px',
                  backgroundColor: '#fdf2f5',
                  color: '#4a1a2a',
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                {flavors.map(f => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>

            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid #fce4ec'
            }}>
              <h3 style={{ fontSize: '16px', color: '#4a1a2a', marginBottom: '12px' }}>3. Cream Color</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  style={{
                    width: '50px',
                    height: '45px',
                    padding: '0',
                    border: '1px solid #fce4ec',
                    borderRadius: '10px',
                    cursor: 'pointer'
                  }}
                />
                <span style={{ color: '#5d3a4a', fontSize: '13px' }}>Click to change</span>
              </div>
            </div>
          </div>

          {/* ===== TOPPINGS ===== */}
          <div style={{
            backgroundColor: '#ffffff',
            padding: '20px',
            borderRadius: '16px',
            marginBottom: '15px',
            border: '1px solid #fce4ec'
          }}>
            <h3 style={{ fontSize: '16px', color: '#4a1a2a', marginBottom: '12px' }}>4. Toppings</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {toppingsList.map(t => (
                <button
                  key={t.name}
                  onClick={() => toggleTopping(t.name)}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: toppings.includes(t.name) ? '#d81b60' : '#fdf2f5',
                    color: toppings.includes(t.name) ? '#fff' : '#4a1a2a',
                    border: toppings.includes(t.name) ? 'none' : '1px solid #fce4ec',
                    borderRadius: '20px',
                    cursor: 'pointer',
                    fontWeight: toppings.includes(t.name) ? '600' : '500',
                    transition: 'all 0.3s ease',
                    fontSize: '13px'
                  }}
                >
                  {t.icon} {t.name} +Rs.{t.price}
                </button>
              ))}
            </div>
          </div>

          {/* ===== MESSAGE & CANDLES ===== */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '15px',
            marginBottom: '15px'
          }}>
            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid #fce4ec'
            }}>
              <h3 style={{ fontSize: '16px', color: '#4a1a2a', marginBottom: '12px' }}>5. Message</h3>
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Happy Birthday!"
                maxLength="30"
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '10px',
                  border: '1px solid #fce4ec',
                  fontSize: '16px',
                  backgroundColor: '#fdf2f5',
                  outline: 'none',
                  color: '#4a1a2a'
                }}
              />
              <div style={{ fontSize: '12px', color: '#8a6d5a', marginTop: '5px', textAlign: 'right' }}>
                {message.length}/30
              </div>
            </div>

            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid #fce4ec'
            }}>
              <h3 style={{ fontSize: '16px', color: '#4a1a2a', marginBottom: '12px' }}>6. Candles</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <button
                  onClick={() => setCandles(Math.max(0, candles - 1))}
                  style={{
                    padding: '6px 16px',
                    backgroundColor: '#fdf2f5',
                    border: '1px solid #fce4ec',
                    borderRadius: '10px',
                    fontSize: '20px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    color: '#4a1a2a'
                  }}
                >
                  −
                </button>
                <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#4a1a2a', minWidth: '30px', textAlign: 'center' }}>
                  {candles}
                </span>
                <button
                  onClick={() => setCandles(Math.min(10, candles + 1))}
                  style={{
                    padding: '6px 16px',
                    backgroundColor: '#d81b60',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '10px',
                    fontSize: '20px',
                    cursor: 'pointer',
                    fontWeight: 'bold'
                  }}
                >
                  +
                </button>
                <span style={{ color: '#8a6d5a', fontSize: '12px' }}>(Rs.20)</span>
              </div>
            </div>
          </div>

          {/* ===== BACK TO CAKES ===== */}
          <button
            onClick={() => navigate('/all-cakes')}
            style={{
              backgroundColor: 'transparent',
              color: '#d81b60',
              padding: '12px 20px',
              border: '1px solid #d81b60',
              borderRadius: '10px',
              fontSize: '15px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              width: '100%',
              marginBottom: '15px'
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
            ← Back to Cakes
          </button>

          {/* ===== ADD TO CART ===== */}
          <button
            onClick={handleAddToCart}
            style={{
              width: '100%',
              padding: '16px',
              backgroundColor: '#d81b60',
              color: '#fff',
              border: 'none',
              borderRadius: '12px',
              fontSize: '18px',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 20px rgba(216, 27, 96, 0.25)'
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
            🛒 Add to Cart
          </button>
        </div>

        {/* ===== RIGHT SIDE: Cake Summary ===== */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '25px',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          position: 'sticky',
          top: '100px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.04)'
        }}>
          <h3 style={{
            fontSize: '18px',
            color: '#4a1a2a',
            marginBottom: '20px',
            fontWeight: 'bold'
          }}>
            📋 Your Cake Summary
          </h3>

          {/* Mini Cake Preview */}
          <div style={{
            backgroundColor: '#fdf2f5',
            borderRadius: '12px',
            padding: '15px',
            textAlign: 'center',
            marginBottom: '20px',
            border: '1px solid #fce4ec'
          }}>
            <div style={{
              width: '70px',
              height: '70px',
              backgroundColor: color,
              borderRadius: '8px',
              margin: '0 auto 8px',
              border: '2px solid #fce4ec',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '11px',
              color: '#fff',
              fontWeight: 'bold',
              textShadow: '0 1px 4px rgba(0,0,0,0.2)'
            }}>
              {message && message.length > 4 ? message.slice(0, 6) + '..' : message || '🎂'}
            </div>
            <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#4a1a2a' }}>
              {flavor} Cake
            </div>
            <div style={{ fontSize: '12px', color: '#5d3a4a' }}>
              {sizeLabels[size]}
            </div>
          </div>

          {/* Summary Items */}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #fce4ec' }}>
            <span style={{ color: '#5d3a4a' }}>Size</span>
            <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{size}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #fce4ec' }}>
            <span style={{ color: '#5d3a4a' }}>Flavor</span>
            <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{flavor}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #fce4ec' }}>
            <span style={{ color: '#5d3a4a' }}>Color</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ display: 'inline-block', width: '14px', height: '14px', backgroundColor: color, borderRadius: '4px', border: '1px solid #fce4ec' }}></span>
              <span style={{ fontWeight: '500', color: '#4a1a2a' }}>Selected</span>
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #fce4ec' }}>
            <span style={{ color: '#5d3a4a' }}>Toppings</span>
            <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{toppings.length > 0 ? toppings.join(', ') : 'None'}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #fce4ec' }}>
            <span style={{ color: '#5d3a4a' }}>Message</span>
            <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{message || 'No message'}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #fce4ec' }}>
            <span style={{ color: '#5d3a4a' }}>Candles</span>
            <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{candles}</span>
          </div>

          {/* Price Breakdown */}
          <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '2px solid #fce4ec' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
              <span style={{ color: '#5d3a4a' }}>Subtotal</span>
              <span style={{ fontWeight: 'bold', color: '#4a1a2a' }}>Rs. {subtotal}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
              <span style={{ color: '#5d3a4a' }}>Delivery</span>
              <span style={{ fontWeight: 'bold', color: '#4a1a2a' }}>{deliveryFee > 0 ? `Rs. ${deliveryFee}` : 'Free'}</span>
            </div>

            {/* Coupon */}
            <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
              <input
                type="text"
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
                placeholder="Coupon Code"
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '10px',
                  border: '1px solid #fce4ec',
                  fontSize: '14px',
                  backgroundColor: '#fdf2f5',
                  outline: 'none'
                }}
              />
              <button
                onClick={applyCoupon}
                style={{
                  padding: '10px 18px',
                  backgroundColor: '#fce4ec',
                  color: '#4a1a2a',
                  border: 'none',
                  borderRadius: '10px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Apply
              </button>
            </div>

            {/* Total */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '12px 0',
              marginTop: '10px',
              borderTop: '2px solid #d81b60'
            }}>
              <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#4a1a2a' }}>Total Amount</span>
              <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#d81b60' }}>Rs. {total}</span>
            </div>
          </div>

          <button
            onClick={handleAddToCart}
            style={{
              width: '100%',
              padding: '14px',
              backgroundColor: '#d81b60',
              color: '#fff',
              border: 'none',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              marginTop: '15px'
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
            🛒 Add to Cart
          </button>

          <button
            onClick={resetAll}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: 'transparent',
              color: '#5d3a4a',
              border: '1px solid #fce4ec',
              borderRadius: '12px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              marginTop: '10px'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#fdf2f5';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = 'transparent';
            }}
          >
            🔄 Reset All
          </button>
        </div>
      </div>

      {/* ===== TRUST BADGES ===== */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: '30px',
        marginTop: '30px',
        flexWrap: 'wrap',
        padding: '15px',
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        border: '1px solid #fce4ec'
      }}>
        <span style={{ fontSize: '13px', color: '#5d3a4a', display: 'flex', alignItems: 'center', gap: '5px' }}>
          🚚 On-time Delivery
        </span>
        <span style={{ fontSize: '13px', color: '#5d3a4a', display: 'flex', alignItems: 'center', gap: '5px' }}>
          🔒 Secure Payments
        </span>
        <span style={{ fontSize: '13px', color: '#5d3a4a', display: 'flex', alignItems: 'center', gap: '5px' }}>
          ⭐ Best Quality
        </span>
        <span style={{ fontSize: '13px', color: '#5d3a4a', display: 'flex', alignItems: 'center', gap: '5px' }}>
          🕐 24/7 Support
        </span>
      </div>

      {/* ===== ANIMATION ===== */}
      <style>{`
        @keyframes flicker {
          0% { opacity: 1; transform: scale(1); }
          100% { opacity: 0.4; transform: scale(0.85); }
        }
      `}</style>

    </div>
  );
}

export default Customize;