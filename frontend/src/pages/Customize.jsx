// frontend/src/pages/Customize.jsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import API from '../services/api';

function Customize() {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  // ===== STATE =====
  const [size, setSize] = useState('2lb');
  const [flavor, setFlavor] = useState('Chocolate');
  const [color, setColor] = useState('#d81b60');
  const [toppings, setToppings] = useState([]);
  const [message, setMessage] = useState('');
  const [candles, setCandles] = useState(0);
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [showFavorites, setShowFavorites] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);

  // ===== AVAILABLE OPTIONS =====
  const flavors = ['Chocolate', 'Vanilla', 'Strawberry', 'Red Velvet', 'Pineapple', 'Blueberry', 'Mango', 'Caramel'];
  const toppingsList = [
    { name: 'Sprinkles', icon: '🌈', price: 50 },
    { name: 'Nuts', icon: '🥜', price: 100 },
    { name: 'Cherries', icon: '🍒', price: 150 },
    { name: 'Chocolate Chips', icon: '🍫', price: 100 },
    { name: 'Roses', icon: '🌹', price: 200 },
    { name: 'Candies', icon: '🍬', price: 50 },
    { name: 'Gold Leaf', icon: '✨', price: 300 },
    { name: 'Pearls', icon: '💎', price: 250 }
  ];

  // ===== PRICE DATA =====
  const sizePrices = { '1lb': 1000, '2lb': 1500, '3lb': 2000 };
  const sizeLabels = { '1lb': 'Small (6")', '2lb': 'Medium (8")', '3lb': 'Large (10")' };
  const sizeServings = { '1lb': '4-6 people', '2lb': '8-10 people', '3lb': '12-15 people' };

  // ===== COLOR PRESETS =====
  const colorPresets = [
    '#d81b60', '#e91e63', '#f06292', '#FF6B6B', '#FF8A80',
    '#FFD700', '#FFB74D', '#FF9800', '#4CAF50', '#66BB6A',
    '#2196F3', '#42A5F5', '#7B1FA2', '#9C27B0', '#CE93D8',
    '#ffffff', '#f5f5f5', '#e0e0e0', '#1a1a2e', '#4a1a2a'
  ];

  // ===== PRESET DESIGNS =====
  const presetDesigns = [
    { name: 'Classic Romance', flavor: 'Red Velvet', color: '#d81b60', toppings: ['Roses', 'Pearls'], message: 'Love You ❤️' },
    { name: 'Golden Luxury', flavor: 'Chocolate', color: '#FFD700', toppings: ['Gold Leaf', 'Chocolate Chips'], message: 'You Are Gold ✨' },
    { name: 'Berry Fresh', flavor: 'Strawberry', color: '#FF6B6B', toppings: ['Cherries', 'Sprinkles'], message: 'Fresh & Fruity 🍓' },
    { name: 'Chocolate Dream', flavor: 'Chocolate', color: '#4a1a2a', toppings: ['Chocolate Chips', 'Nuts'], message: 'Chocolate Heaven 🍫' },
    { name: 'Elegant White', flavor: 'Vanilla', color: '#ffffff', toppings: ['Pearls', 'Roses'], message: 'Pure Elegance 🤍' }
  ];

  // ===== ✅ FLAVOR IMAGE MAP =====
  const getFlavorImage = (flavor) => {
    const flavorImages = {
      'Chocolate': '/images/cakes/birthday-chocolate.jpg',
      'Vanilla': '/images/cakes/birthday-vanilla.jpg',
      'Strawberry': '/images/cakes/birthday-strawberry.jpg',
      'Red Velvet': '/images/cakes/anniversary-velvet.jpg',
      'Pineapple': '/images/cakes/pineapple-cake.jpg',
      'Blueberry': '/images/cakes/blueberry-cake.jpg',
      'Mango': '/images/cakes/birthday-mango.jpg',
      'Caramel': '/images/cakes/birthday-caramel.jpg'
    };
    return flavorImages[flavor] || '/images/cakes/birthday-chocolate.jpg';
  };

  // ===== LOAD FAVORITES =====
  useEffect(() => {
    const savedFavorites = localStorage.getItem('customizeFavorites');
    if (savedFavorites) {
      try {
        setFavorites(JSON.parse(savedFavorites));
      } catch (e) {
        setFavorites([]);
      }
    }
  }, []);

  // ===== SAVE FAVORITE =====
  const saveFavorite = () => {
    const favorite = { 
      id: Date.now(), 
      size: size,
      flavor: flavor,
      color: color,
      toppings: [...toppings],
      message: message,
      candles: candles,
      date: new Date().toISOString()
    };
    const updatedFavorites = [...favorites, favorite];
    setFavorites(updatedFavorites);
    localStorage.setItem('customizeFavorites', JSON.stringify(updatedFavorites));
    alert('⭐ Design saved to favorites!');
  };

  // ===== LOAD FAVORITE =====
  const loadFavorite = (fav) => {
    setSize(fav.size);
    setFlavor(fav.flavor);
    setColor(fav.color);
    setToppings([...fav.toppings]);
    setMessage(fav.message);
    setCandles(fav.candles);
    setShowFavorites(false);
  };

  // ===== DELETE FAVORITE =====
  const deleteFavorite = (id) => {
    const updatedFavorites = favorites.filter(function(f) { return f.id !== id; });
    setFavorites(updatedFavorites);
    localStorage.setItem('customizeFavorites', JSON.stringify(updatedFavorites));
  };

  // ===== TOGGLE TOPPING =====
  const toggleTopping = function(toppingName) {
    if (toppings.includes(toppingName)) {
      setToppings(toppings.filter(function(t) { return t !== toppingName; }));
    } else {
      setToppings([...toppings, toppingName]);
    }
  };

  // ===== CALCULATE PRICE =====
  const calculateSubtotal = function() {
    var total = sizePrices[size];
    toppings.forEach(function(t) {
      var topping = toppingsList.find(function(tl) { return tl.name === t; });
      if (topping) total += topping.price;
    });
    total += candles * 20;
    return total;
  };

  var subtotal = calculateSubtotal();
  var deliveryFee = subtotal > 0 ? 150 : 0;
  var total = subtotal + deliveryFee - discount;

  // ===== APPLY COUPON =====
  const applyCoupon = function() {
    var coupons = {
      'BAKE10': { discount: 0.1, message: '🎉 10% discount applied!' },
      'BAKE20': { discount: 0.2, message: '🎉 20% discount applied!' },
      'FREESHIP': { discount: 0, message: '🎉 Free shipping applied!', freeShip: true },
      'WELCOME': { discount: 0.15, message: '🎉 15% welcome discount!' }
    };
    
    var couponCode = coupon.toUpperCase();
    if (coupons[couponCode]) {
      if (coupons[couponCode].freeShip) {
        alert('🎉 Free shipping applied!');
      } else {
        setDiscount(subtotal * coupons[couponCode].discount);
        alert(coupons[couponCode].message);
      }
    } else {
      alert('❌ Invalid coupon code. Try: BAKE10, BAKE20, FREESHIP, WELCOME');
    }
  };

  // ===== RESET ALL =====
  const resetAll = function() {
    setSize('2lb');
    setFlavor('Chocolate');
    setColor('#d81b60');
    setToppings([]);
    setMessage('');
    setCandles(0);
    setCoupon('');
    setDiscount(0);
  };

  // ===== APPLY PRESET =====
  const applyPreset = function(preset) {
    setFlavor(preset.flavor);
    setColor(preset.color);
    setToppings([...preset.toppings]);
    setMessage(preset.message);
  };

  // ===== ✅ FIXED: HANDLE ADD TO CART =====
  const handleAddToCart = async function() {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (!token) {
      alert('🔐 Please login first to add items to cart!');
      navigate('/login');
      return;
    }

    // Validate customization
    if (!size || !flavor) {
      alert('⚠️ Please select both size and flavor!');
      return;
    }

    setLoading(true);

    try {
      // ✅ Get image based on flavor
      const flavorImage = getFlavorImage(flavor);
      
      // ✅ Create custom cake item with ALL details including image
      const customItem = {
        _id: 'custom_' + Date.now(),
        id: 'custom_' + Date.now(),
        name: `${flavor} Cake (${size})`,
        price: total,
        quantity: 1,
        image: flavorImage,
        // ✅ IMPORTANT: Use 'customization' (singular) NOT 'customizations'
        customization: {
          size: size || 'Not selected',
          flavor: flavor || 'Not selected',
          color: color || '#d81b60',
          toppings: toppings.length > 0 ? [...toppings] : ['No toppings'],
          message: message || 'No message',
          candles: candles || 0,
          image: flavorImage
        }
      };

      console.log('🛒 Adding custom cake to cart:', JSON.stringify(customItem, null, 2));

      // ✅ Add to cart using context
      const result = await addToCart(customItem, 1);
      
      if (result && result.success) {
        alert('🎉 Custom cake added to cart!');
        navigate('/cart');
      } else {
        // ✅ Fallback: Add to cart directly
        await addToCart(customItem, 1);
        alert('🎉 Custom cake added to cart!');
        navigate('/cart');
      }
    } catch (error) {
      console.error('❌ Error adding custom cake to cart:', error);
      
      // ✅ Emergency fallback: Save to localStorage directly
      const flavorImage = getFlavorImage(flavor);
      const customItem = {
        _id: 'custom_' + Date.now(),
        id: 'custom_' + Date.now(),
        name: `${flavor} Cake (${size})`,
        price: total,
        quantity: 1,
        image: flavorImage,
        customization: {
          size: size || 'Not selected',
          flavor: flavor || 'Not selected',
          color: color || '#d81b60',
          toppings: toppings.length > 0 ? [...toppings] : ['No toppings'],
          message: message || 'No message',
          candles: candles || 0,
          image: flavorImage
        }
      };
      
      // ✅ Try direct API call
      try {
        await API.post('/cart/add', {
          productId: customItem.id,
          quantity: 1,
          customizations: customItem.customization
        });
        alert('🎉 Custom cake added to cart!');
        navigate('/cart');
      } catch (err) {
        // ✅ Final fallback: Local storage
        addToCartLocal(customItem);
        alert('🎉 Custom cake added to cart (saved locally)!');
        navigate('/cart');
      }
    } finally {
      setLoading(false);
    }
  };

  // ===== ✅ FIXED: LOCAL STORAGE FALLBACK =====
  const addToCartLocal = (item) => {
    try {
      const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
      
      // ✅ Check if item already exists
      const existingIndex = savedCart.findIndex(i => i.id === item.id);
      
      if (existingIndex !== -1) {
        savedCart[existingIndex].quantity += 1;
        // ✅ Update customization if needed
        if (item.customization) {
          savedCart[existingIndex].customization = item.customization;
        }
      } else {
        savedCart.push({
          _id: item.id,
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity || 1,
          image: item.image,
          customization: item.customization || {
            size: 'Not selected',
            flavor: 'Not selected',
            color: '#d81b60',
            toppings: [],
            message: '',
            candles: 0,
            image: item.image
          }
        });
      }
      
      localStorage.setItem('cart', JSON.stringify(savedCart));
      console.log('✅ Added to cart locally:', savedCart);
    } catch (error) {
      console.error('❌ Error adding to cart locally:', error);
    }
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
        textAlign: 'center', 
        marginBottom: '30px',
        padding: '30px 20px',
        background: 'linear-gradient(135deg, #d81b60 0%, #ad1457 100%)',
        borderRadius: '20px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          fontSize: '150px',
          opacity: 0.08
        }}>🎨</div>
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '-30px',
          fontSize: '120px',
          opacity: 0.08
        }}>🎂</div>
        
        <h1 style={{
          fontSize: '38px',
          color: '#ffffff',
          marginBottom: '5px',
          fontWeight: 'bold',
          position: 'relative',
          zIndex: 1
        }}>
          🎨 Design Your Dream Cake
        </h1>
        <p style={{
          color: 'rgba(255,255,255,0.9)',
          fontSize: '16px',
          position: 'relative',
          zIndex: 1
        }}>
          Customize every detail and watch your dream cake come to life!
        </p>
      </div>

      {/* ===== QUICK ACTION BUTTONS ===== */}
      <div style={{
        display: 'flex',
        gap: '10px',
        flexWrap: 'wrap',
        marginBottom: '20px',
        justifyContent: 'center'
      }}>
        <button
          onClick={function() { setShowFavorites(!showFavorites); }}
          style={{
            padding: '8px 20px',
            backgroundColor: showFavorites ? '#d81b60' : '#ffffff',
            color: showFavorites ? '#ffffff' : '#4a1a2a',
            border: showFavorites ? 'none' : '1px solid #fce4ec',
            borderRadius: '20px',
            fontSize: '14px',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
        >
          ⭐ Favorites ({favorites.length})
        </button>
        <button
          onClick={saveFavorite}
          style={{
            padding: '8px 20px',
            backgroundColor: '#ffffff',
            color: '#d81b60',
            border: '1px solid #d81b60',
            borderRadius: '20px',
            fontSize: '14px',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={function(e) {
            e.target.style.backgroundColor = '#d81b60';
            e.target.style.color = '#fff';
          }}
          onMouseLeave={function(e) {
            e.target.style.backgroundColor = '#ffffff';
            e.target.style.color = '#d81b60';
          }}
        >
          💾 Save Design
        </button>
        <button
          onClick={resetAll}
          style={{
            padding: '8px 20px',
            backgroundColor: 'transparent',
            color: '#5d3a4a',
            border: '1px solid #fce4ec',
            borderRadius: '20px',
            fontSize: '14px',
            cursor: 'pointer'
          }}
        >
          🔄 Reset
        </button>
      </div>

      {/* ===== FAVORITES MODAL ===== */}
      {showFavorites && (
        <div style={{
          backgroundColor: '#ffffff',
          padding: '20px',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          marginBottom: '20px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '10px'
          }}>
            <h3 style={{ fontSize: '18px', color: '#4a1a2a', fontWeight: 'bold' }}>⭐ Saved Designs</h3>
            <button
              onClick={function() { setShowFavorites(false); }}
              style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#5d3a4a' }}
            >
              ✕
            </button>
          </div>
          {favorites.length === 0 ? (
            <p style={{ color: '#5d3a4a', textAlign: 'center', padding: '20px' }}>
              No saved designs yet. Create and save your favorite cake designs!
            </p>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: '10px'
            }}>
              {favorites.map(function(fav) {
                return (
                  <div key={fav.id} style={{
                    backgroundColor: '#fdf2f5',
                    padding: '12px',
                    borderRadius: '12px',
                    border: '1px solid #fce4ec',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={function(e) { e.currentTarget.style.transform = 'translateY(-3px)'; }}
                  onMouseLeave={function(e) { e.currentTarget.style.transform = 'translateY(0)'; }}
                  >
                    <div style={{
                      width: '100%',
                      height: '30px',
                      backgroundColor: fav.color,
                      borderRadius: '6px',
                      marginBottom: '6px'
                    }} />
                    <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#4a1a2a' }}>
                      {fav.flavor} Cake
                    </div>
                    <div style={{ fontSize: '11px', color: '#5d3a4a' }}>
                      {fav.size} • {fav.toppings.length} toppings • {fav.candles} candles
                    </div>
                    <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                      <button
                        onClick={function() { loadFavorite(fav); }}
                        style={{
                          padding: '3px 12px',
                          backgroundColor: '#d81b60',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '10px',
                          fontSize: '11px',
                          cursor: 'pointer'
                        }}
                      >
                        Load
                      </button>
                      <button
                        onClick={function() { deleteFavorite(fav.id); }}
                        style={{
                          padding: '3px 12px',
                          backgroundColor: 'transparent',
                          color: '#f44336',
                          border: '1px solid #f44336',
                          borderRadius: '10px',
                          fontSize: '11px',
                          cursor: 'pointer'
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===== PRESET DESIGNS ===== */}
      <div style={{
        display: 'flex',
        gap: '8px',
        flexWrap: 'wrap',
        marginBottom: '20px',
        justifyContent: 'center'
      }}>
        <span style={{ fontSize: '13px', color: '#5d3a4a', fontWeight: '600' }}>Quick Presets:</span>
        {presetDesigns.map(function(preset, index) {
          return (
            <button
              key={index}
              onClick={function() { applyPreset(preset); }}
              style={{
                padding: '4px 14px',
                backgroundColor: '#fdf2f5',
                border: '1px solid #fce4ec',
                borderRadius: '15px',
                fontSize: '12px',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={function(e) {
                e.target.style.backgroundColor = '#fce4ec';
              }}
              onMouseLeave={function(e) {
                e.target.style.backgroundColor = '#fdf2f5';
              }}
            >
              {preset.name}
            </button>
          );
        })}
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

            {/* Cake Display */}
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

              {/* ===== 3D CAKE ===== */}
              <div style={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                width: '100%',
                maxWidth: '280px'
              }}>

                {/* CANDLES */}
                {candles > 0 && (
                  <div style={{
                    display: 'flex',
                    gap: '8px',
                    justifyContent: 'center',
                    marginBottom: '2px',
                    zIndex: 5,
                    flexWrap: 'wrap'
                  }}>
                    {[...Array(Math.min(candles, 8))].map(function(_, i) {
                      return (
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
                          </div>
                        </div>
                      );
                    })}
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

                {/* TOP TIER */}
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
                  {message && (
                    <div style={{
                      color: '#ffffff',
                      fontSize: size === '1lb' ? '11px' : size === '2lb' ? '14px' : '18px',
                      fontWeight: 'bold',
                      textShadow: '0 2px 8px rgba(0,0,0,0.3)',
                      textAlign: 'center',
                      padding: '6px',
                      maxWidth: '85%',
                      wordWrap: 'break-word',
                      zIndex: 4
                    }}>
                      {message}
                    </div>
                  )}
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
                      {toppings.slice(0, 5).map(function(t, i) {
                        var topping = toppingsList.find(function(tl) { return tl.name === t; });
                        return (
                          <span key={i} style={{
                            fontSize: size === '1lb' ? '12px' : '15px',
                            backgroundColor: 'rgba(255,255,255,0.9)',
                            padding: '1px 6px',
                            borderRadius: '10px'
                          }}>
                            {topping ? topping.icon : '🍬'}
                          </span>
                        );
                      })}
                      {toppings.length > 5 && <span>+{toppings.length - 5}</span>}
                    </div>
                  )}
                </div>

                {/* BOTTOM TIER */}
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
                </div>

                {/* PLATE */}
                <div style={{
                  width: size === '1lb' ? '150px' : size === '2lb' ? '210px' : '260px',
                  height: '6px',
                  backgroundColor: 'rgba(0,0,0,0.04)',
                  borderRadius: '50%',
                  marginTop: '5px',
                  filter: 'blur(2px)'
                }} />
              </div>

              {/* Labels */}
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
                <span style={{
                  backgroundColor: '#ffffff',
                  padding: '4px 14px',
                  borderRadius: '20px',
                  border: '1px solid #fce4ec'
                }}>
                  👥 {sizeServings[size]}
                </span>
              </div>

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
                🎁 Get a surprise gift on orders above Rs. 3,000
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
            <h3 style={{ fontSize: '16px', color: '#4a1a2a', marginBottom: '12px' }}>
              📏 1. Size & Servings
            </h3>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {['1lb', '2lb', '3lb'].map(function(s) {
                return (
                  <button
                    key={s}
                    onClick={function() { setSize(s); }}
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
                      fontSize: '11px',
                      color: size === s ? '#fce4ec' : '#8a6d5a'
                    }}>
                      Rs. {sizePrices[s]} • {sizeServings[s]}
                    </span>
                  </button>
                );
              })}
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
              <h3 style={{ fontSize: '16px', color: '#4a1a2a', marginBottom: '12px' }}>🧁 2. Flavor</h3>
              <select
                value={flavor}
                onChange={function(e) { setFlavor(e.target.value); }}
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
                {flavors.map(function(f) {
                  return <option key={f} value={f}>{f}</option>;
                })}
              </select>
            </div>

            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid #fce4ec'
            }}>
              <h3 style={{ fontSize: '16px', color: '#4a1a2a', marginBottom: '12px' }}>🎨 3. Cream Color</h3>
              <div style={{ marginBottom: '8px' }}>
                <input
                  type="color"
                  value={color}
                  onChange={function(e) { setColor(e.target.value); }}
                  style={{
                    width: '100%',
                    height: '45px',
                    padding: '2px',
                    border: '1px solid #fce4ec',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    backgroundColor: color
                  }}
                />
              </div>
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '4px',
                justifyContent: 'center'
              }}>
                {colorPresets.slice(0, 10).map(function(c) {
                  return (
                    <button
                      key={c}
                      onClick={function() { setColor(c); }}
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        backgroundColor: c,
                        border: color === c ? '2px solid #d81b60' : '1px solid #fce4ec',
                        cursor: 'pointer',
                        boxShadow: color === c ? '0 0 10px rgba(216,27,96,0.3)' : 'none'
                      }}
                    />
                  );
                })}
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
            <h3 style={{ fontSize: '16px', color: '#4a1a2a', marginBottom: '12px' }}>
              🍬 4. Toppings
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {toppingsList.map(function(t) {
                return (
                  <button
                    key={t.name}
                    onClick={function() { toggleTopping(t.name); }}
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
                );
              })}
            </div>
            {toppings.length > 0 && (
              <div style={{ marginTop: '8px', fontSize: '13px', color: '#5d3a4a' }}>
                Selected: {toppings.join(', ')}
              </div>
            )}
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
              <h3 style={{ fontSize: '16px', color: '#4a1a2a', marginBottom: '12px' }}>💬 5. Message</h3>
              <input
                type="text"
                value={message}
                onChange={function(e) { setMessage(e.target.value); }}
                placeholder="Write your message..."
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
              <h3 style={{ fontSize: '16px', color: '#4a1a2a', marginBottom: '12px' }}>🕯️ 6. Candles</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <button
                  onClick={function() { setCandles(Math.max(0, candles - 1)); }}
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
                  onClick={function() { setCandles(Math.min(10, candles + 1)); }}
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
            onClick={function() { navigate('/all-cakes'); }}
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
            onMouseEnter={function(e) {
              e.target.style.backgroundColor = '#d81b60';
              e.target.style.color = '#fff';
            }}
            onMouseLeave={function(e) {
              e.target.style.backgroundColor = 'transparent';
              e.target.style.color = '#d81b60';
            }}
          >
            ← Back to Cakes
          </button>

          {/* ===== ADD TO CART ===== */}
          <button
            onClick={handleAddToCart}
            disabled={loading}
            style={{
              width: '100%',
              padding: '16px',
              backgroundColor: loading ? '#cccccc' : '#d81b60',
              color: '#fff',
              border: 'none',
              borderRadius: '12px',
              fontSize: '18px',
              fontWeight: 'bold',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: loading ? 'none' : '0 4px 20px rgba(216, 27, 96, 0.25)'
            }}
          >
            {loading ? '⏳ Processing...' : '🛒 Add to Cart'}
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
          boxShadow: '0 4px 20px rgba(216, 27, 96, 0.06)'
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
              {sizeLabels[size]} • {sizeServings[size]}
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
              <span style={{ fontWeight: 'bold', color: '#4a1a2a' }}>{deliveryFee > 0 ? 'Rs. ' + deliveryFee : 'Free'}</span>
            </div>
            {discount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', color: '#4CAF50' }}>
                <span>Discount</span>
                <span style={{ fontWeight: 'bold' }}>-Rs. {discount}</span>
              </div>
            )}

            {/* Coupon */}
            <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
              <input
                type="text"
                value={coupon}
                onChange={function(e) { setCoupon(e.target.value); }}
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
                  backgroundColor: '#d81b60',
                  color: '#fff',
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
            disabled={loading}
            style={{
              width: '100%',
              padding: '14px',
              backgroundColor: loading ? '#cccccc' : '#d81b60',
              color: '#fff',
              border: 'none',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s ease',
              marginTop: '15px'
            }}
          >
            {loading ? '⏳ Processing...' : '🛒 Add to Cart'}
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
            onMouseEnter={function(e) {
              e.target.style.backgroundColor = '#fdf2f5';
            }}
            onMouseLeave={function(e) {
              e.target.style.backgroundColor = 'transparent';
            }}
          >
            🔄 Reset All
          </button>
        </div>
      </div>

      {/* ===== TRUST BADGES ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '15px',
        marginTop: '30px',
        padding: '20px',
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        border: '1px solid #fce4ec',
        textAlign: 'center'
      }}>
        <div>
          <div style={{ fontSize: '28px' }}>🚚</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Same Day Delivery</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Order before 4 PM</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>🔒</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Secure Payments</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>100% Safe & Secure</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>⭐</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Best Quality</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Premium Ingredients</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>🕐</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>24/7 Support</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>We're here for you</div>
        </div>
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