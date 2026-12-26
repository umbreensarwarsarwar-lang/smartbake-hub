// frontend/src/pages/Cart.jsx
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { useState, useEffect } from 'react';

function Cart() {
  const navigate = useNavigate();
  
  // ===== GET CART CONTEXT =====
  const { 
    cart, 
    removeFromCart, 
    updateQuantity, 
    clearCart, 
    getCartTotal, 
    getCartCount,
    loading,
    refreshCart
  } = useCart();

  const [isProcessing, setIsProcessing] = useState(false);
  const [localCart, setLocalCart] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  // ===== SYNC LOCAL CART WITH CONTEXT =====
  useEffect(() => {
    if (cart && Array.isArray(cart)) {
      console.log('🛒 Cart updated:', cart);
      setLocalCart(cart);
    } else {
      setLocalCart([]);
    }
  }, [cart]);

  // ===== GET CART DATA =====
  const cartItems = localCart || [];
  const subtotal = getCartTotal ? getCartTotal() : 0;
  const cartCount = getCartCount ? getCartCount() : 0;
  const deliveryFee = subtotal > 0 ? 150 : 0;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + deliveryFee + tax;

  // ===== 🔥 FIXED: GET PRODUCT IMAGE =====
  const getProductImage = (item) => {
    if (!item) return '/images/cakes/birthday-chocolate.jpg';
    
    console.log('🖼️ Getting image for:', item.name || 'Unnamed', 'ID:', item.id || item._id);
    
    // ✅ If item has direct image
    if (item.image && item.image !== '') {
      console.log('✅ Using direct image:', item.image);
      return item.image;
    }
    
    // ✅ If item has images array
    if (item.images && Array.isArray(item.images) && item.images.length > 0) {
      console.log('✅ Using images array:', item.images[0]);
      return item.images[0];
    }
    
    // ✅ If item has product object with image
    if (item.product) {
      if (item.product.image) {
        console.log('✅ Using product.image:', item.product.image);
        return item.product.image;
      }
      if (item.product.images && Array.isArray(item.product.images) && item.product.images.length > 0) {
        console.log('✅ Using product.images:', item.product.images[0]);
        return item.product.images[0];
      }
    }
    
    // ✅ Check if it's a dessert box
    const itemId = item.id ? String(item.id) : '';
    if (itemId.startsWith('dessertbox_') || itemId.startsWith('premade_')) {
      const size = item.customization?.size || item.size || 'Medium';
      const boxImages = {
        'Small': '/images/cakes/box-small.jpg',
        'Medium': '/images/cakes/box-medium.jpg',
        'Large': '/images/cakes/box-large.jpg',
        'Premium': '/images/cakes/box-premium.jpg'
      };
      const boxImage = boxImages[size] || '/images/cakes/box-medium.jpg';
      console.log('✅ Dessert box image:', boxImage);
      return boxImage;
    }
    
    // ✅ Check customization for custom cake image
    if (item.customization) {
      const custom = item.customization;
      if (custom.image) {
        console.log('✅ Custom image:', custom.image);
        return custom.image;
      }
      
      // Map flavor to image
      const flavorImages = {
        'Chocolate': '/images/cakes/birthday-chocolate.jpg',
        'Vanilla': '/images/cakes/birthday-vanilla.jpg',
        'Strawberry': '/images/cakes/birthday-strawberry.jpg',
        'Red Velvet': '/images/cakes/anniversary-velvet.jpg',
        'Pineapple': '/images/cakes/pineapple-cake.jpg',
        'Blueberry': '/images/cakes/blueberry-cake.jpg',
        'Mango': '/images/cakes/birthday-mango.jpg',
        'Caramel': '/images/cakes/birthday-caramel.jpg',
        'Lemon': '/images/cakes/anniversary-fruit.jpg',
        'Carrot': '/images/cakes/birthday-caramel.jpg'
      };
      
      if (custom.flavor && flavorImages[custom.flavor]) {
        console.log('✅ Flavor image:', flavorImages[custom.flavor]);
        return flavorImages[custom.flavor];
      }
    }
    
    // ✅ Fallback - use product name to find image
    const name = (item.name || '').toLowerCase();
    const fallbackImages = {
      'chocolate': '/images/cakes/birthday-chocolate.jpg',
      'strawberry': '/images/cakes/birthday-strawberry.jpg',
      'vanilla': '/images/cakes/birthday-vanilla.jpg',
      'red velvet': '/images/cakes/anniversary-velvet.jpg',
      'blueberry': '/images/cakes/blueberry-cake.jpg',
      'mango': '/images/cakes/birthday-mango.jpg',
      'butterscotch': '/images/cakes/birthday-caramel.jpg',
      'caramel': '/images/cakes/birthday-caramel.jpg',
      'rainbow': '/images/cakes/birthday-rainbow.jpg',
      'fruit': '/images/cakes/birthday-fruit.jpg',
      'cookie': '/images/cakes/birthday-cookies.jpg',
      'wedding': '/images/cakes/wedding-chocolate.jpg',
      'anniversary': '/images/cakes/anniversary-cake.png',
      'cheesecake': '/images/cakes/blueberry-cheesecake.jpg',
      'cupcake': '/images/cakes/chocolate-cupcake.jpg',
      'brownie': '/images/cakes/classic-brownie.jpg',
      'donut': '/images/cakes/chocolate-donut.jpg',
      'pastry': '/images/cakes/chocolate-pastry.jpg',
    };
    
    for (const [key, value] of Object.entries(fallbackImages)) {
      if (name.includes(key)) {
        console.log('✅ Fallback by name:', key, '->', value);
        return value;
      }
    }
    
    // ✅ Final fallback
    console.log('⚠️ Using default fallback image');
    return '/images/cakes/birthday-chocolate.jpg';
  };

  // ===== GET PRODUCT NAME =====
  const getProductName = (item) => {
    if (!item) return 'Product';
    if (item.name) return item.name;
    if (item.product && item.product.name) return item.product.name;
    return 'Product';
  };

  // ===== GET PRODUCT PRICE =====
  const getProductPrice = (item) => {
    if (!item) return 0;
    if (item.price) return item.price;
    if (item.product && item.product.price) return item.product.price;
    return 0;
  };

  // ===== GET PRODUCT ID =====
  const getProductId = (item) => {
    if (!item) return null;
    return item._id || item.id || (item.product && (item.product._id || item.product.id));
  };

  // ===== GET QUANTITY =====
  const getQuantity = (item) => {
    if (!item) return 1;
    return item.quantity || 1;
  };

  // ===== GET CUSTOMIZATION DATA =====
  const getCustomizationData = (item) => {
    if (!item) return null;
    if (item.customization && Object.keys(item.customization).length > 0) {
      return item.customization;
    }
    if (item.customizations && Object.keys(item.customizations).length > 0) {
      return item.customizations;
    }
    return null;
  };

  // ===== CHECK IF ITEM IS CUSTOM =====
  const isCustomItem = (item) => {
    if (!item) return false;
    const customization = getCustomizationData(item);
    if (customization) {
      return Object.keys(customization).length > 0;
    }
    return false;
  };

  // ===== CHECK IF ITEM IS DESSERT BOX =====
  const isDessertBox = (item) => {
    if (!item) return false;
    const itemId = item.id ? String(item.id) : '';
    return itemId.startsWith('dessertbox_') || itemId.startsWith('premade_');
  };

  // ===== RENDER CUSTOM DETAILS =====
  const renderCustomDetails = (item) => {
    const customization = getCustomizationData(item);
    if (!customization) return null;
    const { size, flavor, color, toppings, message, candles } = customization;
    if (!size && !flavor && !toppings?.length && !message && !candles) return null;
    
    return (
      <div style={{
        marginTop: '8px',
        padding: '12px 14px',
        backgroundColor: '#fdf2f5',
        borderRadius: '10px',
        border: '1px solid #fce4ec'
      }}>
        <div style={{
          fontWeight: '600',
          color: '#d81b60',
          fontSize: '12px',
          marginBottom: '6px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}>
          🎨 Custom Details
        </div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '4px 14px',
          fontSize: '13px'
        }}>
          {size && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#5d3a4a' }}>📏 Size</span>
              <span style={{ fontWeight: '600', color: '#4a1a2a' }}>{size}</span>
            </div>
          )}
          {flavor && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#5d3a4a' }}>🧁 Flavor</span>
              <span style={{ fontWeight: '600', color: '#4a1a2a' }}>{flavor}</span>
            </div>
          )}
          {color && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#5d3a4a' }}>🎨 Color</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{
                  display: 'inline-block',
                  width: '16px',
                  height: '16px',
                  backgroundColor: color,
                  borderRadius: '4px',
                  border: '1px solid #ddd'
                }} />
                <span style={{ fontWeight: '600', color: '#4a1a2a' }}>{color}</span>
              </span>
            </div>
          )}
          {toppings?.length > 0 && (
            <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#5d3a4a' }}>🍬 Toppings</span>
              <span style={{ fontWeight: '600', color: '#4a1a2a', textAlign: 'right' }}>
                {toppings.join(', ')}
              </span>
            </div>
          )}
          {message && (
            <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#5d3a4a' }}>💬 Message</span>
              <span style={{ fontWeight: '600', color: '#d81b60', fontStyle: 'italic' }}>
                "{message}"
              </span>
            </div>
          )}
          {candles > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#5d3a4a' }}>🕯️ Candles</span>
              <span style={{ fontWeight: '600', color: '#4a1a2a' }}>{candles}</span>
            </div>
          )}
        </div>
      </div>
    );
  };

  // ===== RENDER DESSERT BOX DETAILS =====
  const renderDessertBoxDetails = (item) => {
    if (!isDessertBox(item)) return null;
    const customization = item.customization;
    if (!customization) return null;
    const { size, capacity, items, giftWrap, message, totalItems, type, description } = customization;
    
    if (type === 'premade' && description) {
      return (
        <div style={{
          marginTop: '8px',
          padding: '12px 14px',
          backgroundColor: '#fdf2f5',
          borderRadius: '10px',
          border: '1px solid #fce4ec'
        }}>
          <div style={{
            fontWeight: '600',
            color: '#FF9800',
            fontSize: '12px',
            marginBottom: '6px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            🎁 Dessert Box Details
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '2px 12px',
            fontSize: '12px',
            marginBottom: '4px'
          }}>
            <span>📦 Size: <strong>{size || 'Standard'}</strong></span>
            <span>📊 Items: <strong>{totalItems || items?.length || 0}</strong></span>
          </div>
          {description && (
            <div style={{
              fontSize: '12px',
              color: '#5d3a4a',
              marginTop: '4px'
            }}>
              📝 {description}
            </div>
          )}
          {message && message !== 'No message' && (
            <div style={{
              marginTop: '4px',
              fontSize: '12px',
              color: '#d81b60',
              fontStyle: 'italic'
            }}>
              💬 "{message}"
            </div>
          )}
        </div>
      );
    }
    
    if (!items || items.length === 0) return null;
    
    return (
      <div style={{
        marginTop: '8px',
        padding: '12px 14px',
        backgroundColor: '#fdf2f5',
        borderRadius: '10px',
        border: '1px solid #fce4ec'
      }}>
        <div style={{
          fontWeight: '600',
          color: '#FF9800',
          fontSize: '12px',
          marginBottom: '6px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}>
          🎁 Dessert Box Details
        </div>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '2px 12px',
          fontSize: '12px',
          marginBottom: '6px'
        }}>
          <span>📦 Size: <strong>{size || 'Standard'}</strong></span>
          <span>📊 Capacity: <strong>{capacity || 0} items</strong></span>
          <span>🎀 Gift Wrap: <strong>{giftWrap || 'None'}</strong></span>
          <span>📦 Total Items: <strong>{totalItems || 0}</strong></span>
        </div>
        
        {items && items.length > 0 && (
          <div style={{
            marginTop: '4px',
            padding: '6px 8px',
            backgroundColor: '#ffffff',
            borderRadius: '6px',
            border: '1px solid #fce4ec'
          }}>
            <div style={{ fontSize: '11px', fontWeight: '600', color: '#4a1a2a', marginBottom: '4px' }}>
              🍪 Items Included:
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '2px 8px',
              fontSize: '11px',
              color: '#5d3a4a'
            }}>
              {items.map((item, index) => (
                <span key={index}>
                  {item.emoji || '🍰'} {item.name} × {item.quantity}
                </span>
              ))}
            </div>
          </div>
        )}
        
        {message && message !== 'No message' && (
          <div style={{
            marginTop: '4px',
            fontSize: '12px',
            color: '#d81b60',
            fontStyle: 'italic'
          }}>
            💬 "{message}"
          </div>
        )}
      </div>
    );
  };

  // ===== HANDLE ITEM CLICK =====
  const handleItemClick = (item) => {
    console.log('🖱️ Item clicked:', item);
    setSelectedItem(item);
    setShowDetailsModal(true);
  };

  // ===== HANDLE UPDATE QUANTITY =====
  const handleUpdateQuantity = (item, newQuantity) => {
    if (newQuantity < 1) return;
    const itemId = getProductId(item);
    if (itemId && typeof updateQuantity === 'function') {
      setIsProcessing(true);
      updateQuantity(itemId, newQuantity);
      setTimeout(() => setIsProcessing(false), 500);
    }
  };

  // ===== HANDLE REMOVE ITEM =====
  const handleRemoveItem = (item) => {
    const itemId = getProductId(item);
    if (itemId && typeof removeFromCart === 'function') {
      if (window.confirm('Remove this item from cart?')) {
        setIsProcessing(true);
        removeFromCart(itemId);
        setTimeout(() => setIsProcessing(false), 500);
      }
    }
  };

  // ===== HANDLE CHECKOUT =====
  const handleCheckout = () => {
    if (cartItems.length === 0) {
      alert('🛒 Your cart is empty!');
      return;
    }
    navigate('/checkout');
  };

  // ===== HANDLE CONTINUE SHOPPING =====
  const handleContinueShopping = () => {
    navigate('/products');
  };

  // ===== HANDLE CLEAR CART =====
  const handleClearCart = () => {
    if (window.confirm('Clear your entire cart?')) {
      if (typeof clearCart === 'function') {
        clearCart();
      }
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
          <h2 style={{ color: '#4a1a2a' }}>Loading your cart...</h2>
        </div>
      </div>
    );
  }

  // ===== EMPTY CART VIEW =====
  if (!cartItems || cartItems.length === 0) {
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
        background: 'linear-gradient(135deg, #fff5f7 0%, #ffffff 50%, #fce4ec 100%)'
      }}>
        <div style={{ fontSize: '100px', marginBottom: '15px' }}>🛒</div>
        <h1 style={{
          fontSize: '36px',
          color: '#4a1a2a',
          marginTop: '20px',
          marginBottom: '10px',
          fontWeight: 'bold'
        }}>
          Your Cart is Empty
        </h1>
        <p style={{
          color: '#5d3a4a',
          fontSize: '18px',
          marginBottom: '30px'
        }}>
          Looks like you haven't added any items to your cart yet.
        </p>
        <button
          onClick={handleContinueShopping}
          style={{
            backgroundColor: '#d81b60',
            color: '#fff',
            padding: '15px 45px',
            border: 'none',
            borderRadius: '30px',
            fontSize: '18px',
            fontWeight: 'bold',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 20px rgba(216, 27, 96, 0.3)'
          }}
        >
          🛍️ Browse Products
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
        }}>🛒</div>
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '-30px',
          fontSize: '120px',
          opacity: 0.08
        }}>🧁</div>
        
        <h1 style={{
          fontSize: '34px',
          color: '#ffffff',
          fontWeight: 'bold',
          marginBottom: '8px',
          position: 'relative',
          zIndex: 1
        }}>
          🛒 Your Cart
        </h1>
        <p style={{
          fontSize: '16px',
          color: 'rgba(255,255,255,0.9)',
          maxWidth: '500px',
          margin: '0 auto',
          position: 'relative',
          zIndex: 1
        }}>
          {cartItems.length} item{cartItems.length > 1 ? 's' : ''} in your cart
        </p>
      </div>

      {/* ===== MAIN LAYOUT ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 350px',
        gap: '30px',
        alignItems: 'start'
      }}>

        {/* ===== LEFT SIDE: Cart Items ===== */}
        <div>
          {cartItems.map((item, index) => {
            const itemId = getProductId(item);
            const name = getProductName(item);
            const price = getProductPrice(item);
            const image = getProductImage(item);
            const quantity = getQuantity(item);
            const customization = getCustomizationData(item);
            const itemTotal = price * quantity;
            const isCustom = isCustomItem(item);
            const isBox = isDessertBox(item);
            
            console.log(`📦 Item ${index}:`, { 
              name, 
              isCustom, 
              isBox,
              image,
              customization,
              item: item
            });
            
            return (
              <div
                key={itemId || index}
                onClick={() => handleItemClick(item)}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '16px',
                  padding: '20px',
                  marginBottom: '15px',
                  boxShadow: '0 4px 20px rgba(216, 27, 96, 0.06)',
                  display: 'grid',
                  gridTemplateColumns: '120px 1fr auto',
                  gap: '20px',
                  alignItems: 'center',
                  border: isCustom ? '2px solid #d81b60' : (isBox ? '2px solid #FF9800' : '1px solid #fce4ec'),
                  transition: 'all 0.3s ease',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = '0 8px 30px rgba(216, 27, 96, 0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 20px rgba(216, 27, 96, 0.06)';
                }}
              >
                {/* ===== IMAGE ===== */}
                <div style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  backgroundColor: isCustom ? '#fce4ec' : (isBox ? '#fff3e0' : '#fdf2f5'),
                  position: 'relative'
                }}>
                  {isCustom && (
                    <div style={{
                      position: 'absolute',
                      top: '6px',
                      left: '6px',
                      backgroundColor: '#d81b60',
                      color: '#fff',
                      padding: '2px 8px',
                      borderRadius: '10px',
                      fontSize: '9px',
                      fontWeight: '600',
                      zIndex: 2
                    }}>
                      🎨 Custom
                    </div>
                  )}
                  {isBox && (
                    <div style={{
                      position: 'absolute',
                      top: '6px',
                      left: '6px',
                      backgroundColor: '#FF9800',
                      color: '#fff',
                      padding: '2px 8px',
                      borderRadius: '10px',
                      fontSize: '9px',
                      fontWeight: '600',
                      zIndex: 2
                    }}>
                      🎁 Box
                    </div>
                  )}
                  
                  <img
                    src={image}
                    alt={name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                    onError={(e) => {
                      e.target.onerror = null;
                      // Try to find better image based on name
                      const nameLower = (name || '').toLowerCase();
                      if (nameLower.includes('chocolate')) {
                        e.target.src = '/images/cakes/birthday-chocolate.jpg';
                      } else if (nameLower.includes('strawberry')) {
                        e.target.src = '/images/cakes/birthday-strawberry.jpg';
                      } else if (nameLower.includes('vanilla')) {
                        e.target.src = '/images/cakes/birthday-vanilla.jpg';
                      } else if (nameLower.includes('red velvet')) {
                        e.target.src = '/images/cakes/anniversary-velvet.jpg';
                      } else if (nameLower.includes('blueberry')) {
                        e.target.src = '/images/cakes/blueberry-cake.jpg';
                      } else if (nameLower.includes('mango')) {
                        e.target.src = '/images/cakes/birthday-mango.jpg';
                      } else if (isBox) {
                        const size = item.customization?.size || 'Medium';
                        const boxImages = {
                          'Small': '/images/cakes/box-small.jpg',
                          'Medium': '/images/cakes/box-medium.jpg',
                          'Large': '/images/cakes/box-large.jpg',
                          'Premium': '/images/cakes/box-premium.jpg'
                        };
                        e.target.src = boxImages[size] || '/images/cakes/box-medium.jpg';
                      } else {
                        e.target.src = '/images/cakes/birthday-chocolate.jpg';
                      }
                    }}
                  />
                  
                  {isCustom && customization?.color && (
                    <div style={{
                      position: 'absolute',
                      bottom: '6px',
                      right: '6px',
                      backgroundColor: 'rgba(255,255,255,0.9)',
                      padding: '2px 8px',
                      borderRadius: '10px',
                      fontSize: '9px',
                      border: '1px solid #fce4ec'
                    }}>
                      <span style={{
                        display: 'inline-block',
                        width: '10px',
                        height: '10px',
                        backgroundColor: customization.color,
                        borderRadius: '3px',
                        verticalAlign: 'middle',
                        marginRight: '4px'
                      }} />
                      Color
                    </div>
                  )}
                </div>

                {/* ===== DETAILS ===== */}
                <div>
                  <h3 style={{
                    fontSize: '18px',
                    color: '#4a1a2a',
                    marginBottom: '4px',
                    fontWeight: 'bold'
                  }}>
                    {name}
                    {isCustom && (
                      <span style={{
                        fontSize: '11px',
                        backgroundColor: '#d81b60',
                        color: '#fff',
                        padding: '2px 10px',
                        borderRadius: '10px',
                        marginLeft: '8px',
                        fontWeight: '500',
                        verticalAlign: 'middle'
                      }}>
                        Custom
                      </span>
                    )}
                    {isBox && (
                      <span style={{
                        fontSize: '11px',
                        backgroundColor: '#FF9800',
                        color: '#fff',
                        padding: '2px 10px',
                        borderRadius: '10px',
                        marginLeft: '8px',
                        fontWeight: '500',
                        verticalAlign: 'middle'
                      }}>
                        🎁 Box
                      </span>
                    )}
                  </h3>
                  
                  {isCustom && renderCustomDetails(item)}
                  {isBox && renderDessertBoxDetails(item)}

                  <div style={{
                    fontSize: '20px',
                    fontWeight: 'bold',
                    color: '#d81b60',
                    marginTop: '6px'
                  }}>
                    Rs. {price.toLocaleString()}
                  </div>
                  
                  <div style={{
                    fontSize: '14px',
                    color: '#888',
                    marginTop: '2px'
                  }}>
                    Total: Rs. {itemTotal.toLocaleString()}
                  </div>
                  
                  {(isCustom || isBox) && (
                    <div style={{
                      fontSize: '11px',
                      color: '#d81b60',
                      marginTop: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      👆 Click for full details
                    </div>
                  )}
                </div>

                {/* ===== QUANTITY CONTROLS ===== */}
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
                    backgroundColor: '#fdf2f5',
                    borderRadius: '25px',
                    padding: '4px',
                    border: '1px solid #fce4ec'
                  }}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUpdateQuantity(item, quantity - 1);
                      }}
                      disabled={isProcessing}
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: '#ffffff',
                        border: '1px solid #fce4ec',
                        fontSize: '18px',
                        cursor: isProcessing ? 'not-allowed' : 'pointer',
                        fontWeight: 'bold',
                        color: '#4a1a2a',
                        transition: 'all 0.3s ease',
                        opacity: isProcessing ? 0.6 : 1
                      }}
                    >
                      −
                    </button>
                    <span style={{
                      fontSize: '18px',
                      fontWeight: 'bold',
                      color: '#4a1a2a',
                      minWidth: '30px',
                      textAlign: 'center'
                    }}>
                      {quantity}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUpdateQuantity(item, quantity + 1);
                      }}
                      disabled={isProcessing}
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: '#d81b60',
                        color: '#fff',
                        border: 'none',
                        fontSize: '18px',
                        cursor: isProcessing ? 'not-allowed' : 'pointer',
                        fontWeight: 'bold',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 2px 10px rgba(216,27,96,0.2)',
                        opacity: isProcessing ? 0.6 : 1
                      }}
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveItem(item);
                    }}
                    disabled={isProcessing}
                    style={{
                      backgroundColor: 'transparent',
                      color: '#f44336',
                      border: 'none',
                      fontSize: '13px',
                      cursor: isProcessing ? 'not-allowed' : 'pointer',
                      padding: '5px 10px',
                      borderRadius: '8px',
                      transition: 'all 0.3s ease',
                      opacity: isProcessing ? 0.6 : 1
                    }}
                  >
                    🗑️ Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* ===== RIGHT SIDE: Order Summary ===== */}
        <div style={{
          position: 'sticky',
          top: '100px'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            padding: '25px',
            boxShadow: '0 4px 20px rgba(216, 27, 96, 0.06)',
            border: '1px solid #fce4ec'
          }}>
            <h2 style={{
              fontSize: '20px',
              color: '#4a1a2a',
              marginBottom: '20px',
              fontWeight: 'bold'
            }}>
              📋 Order Summary
            </h2>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '10px 0',
              borderBottom: '1px solid #fce4ec'
            }}>
              <span style={{ color: '#5d3a4a' }}>Items ({cartItems.length})</span>
              <span style={{ fontWeight: 'bold', color: '#4a1a2a' }}>Rs. {subtotal.toLocaleString()}</span>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '10px 0',
              borderBottom: '1px solid #fce4ec'
            }}>
              <span style={{ color: '#5d3a4a' }}>🚚 Delivery Fee</span>
              <span style={{ fontWeight: 'bold', color: '#4a1a2a' }}>
                {deliveryFee > 0 ? 'Rs. ' + deliveryFee.toLocaleString() : 'Free'}
              </span>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '10px 0',
              borderBottom: '1px solid #fce4ec'
            }}>
              <span style={{ color: '#5d3a4a' }}>📊 Tax (5%)</span>
              <span style={{ fontWeight: 'bold', color: '#4a1a2a' }}>Rs. {tax.toLocaleString()}</span>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '15px 0',
              borderBottom: '2px solid #d81b60',
              marginBottom: '20px'
            }}>
              <span style={{
                fontSize: '20px',
                fontWeight: 'bold',
                color: '#4a1a2a'
              }}>Total</span>
              <span style={{
                fontSize: '24px',
                fontWeight: 'bold',
                color: '#d81b60'
              }}>Rs. {total.toLocaleString()}</span>
            </div>

            <button
              onClick={handleCheckout}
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
                boxShadow: '0 4px 20px rgba(216, 27, 96, 0.25)',
                marginBottom: '12px'
              }}
            >
              💳 Proceed to Checkout
            </button>

            <button
              onClick={handleContinueShopping}
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: 'transparent',
                color: '#5d3a4a',
                border: '1px solid #fce4ec',
                borderRadius: '12px',
                fontSize: '15px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                marginBottom: '12px'
              }}
            >
              🛍️ Continue Shopping
            </button>

            <button
              onClick={handleClearCart}
              style={{
                width: '100%',
                padding: '8px',
                backgroundColor: 'transparent',
                color: '#f44336',
                border: 'none',
                borderRadius: '8px',
                fontSize: '13px',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
            >
              🗑️ Clear Cart
            </button>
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

          <button
            onClick={() => {
              if (typeof refreshCart === 'function') refreshCart();
            }}
            style={{
              width: '100%',
              padding: '10px',
              marginTop: '10px',
              backgroundColor: 'transparent',
              color: '#5d3a4a',
              border: '1px dashed #fce4ec',
              borderRadius: '8px',
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
          >
            🔄 Refresh Cart
          </button>
        </div>
      </div>

      {/* ===== FULL DETAILS MODAL ===== */}
      {showDetailsModal && selectedItem && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px',
          backdropFilter: 'blur(5px)'
        }}
        onClick={() => setShowDetailsModal(false)}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            maxWidth: '500px',
            width: '100%',
            padding: '30px',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
          }}
          onClick={(e) => e.stopPropagation()}>
            
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <h2 style={{
                fontSize: '22px',
                color: '#4a1a2a',
                fontWeight: 'bold'
              }}>
                🎂 Order Details
              </h2>
              <button
                onClick={() => setShowDetailsModal(false)}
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
              width: '100%',
              height: '200px',
              borderRadius: '12px',
              overflow: 'hidden',
              backgroundColor: '#fdf2f5',
              marginBottom: '15px'
            }}>
              <img
                src={getProductImage(selectedItem)}
                alt={selectedItem.name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/images/cakes/birthday-chocolate.jpg';
                }}
              />
            </div>

            <h3 style={{
              fontSize: '20px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '5px'
            }}>
              {selectedItem.name}
              {isCustomItem(selectedItem) && (
                <span style={{
                  fontSize: '12px',
                  backgroundColor: '#d81b60',
                  color: '#fff',
                  padding: '2px 12px',
                  borderRadius: '12px',
                  marginLeft: '8px',
                  fontWeight: '500'
                }}>
                  🎨 Custom
                </span>
              )}
              {isDessertBox(selectedItem) && (
                <span style={{
                  fontSize: '12px',
                  backgroundColor: '#FF9800',
                  color: '#fff',
                  padding: '2px 12px',
                  borderRadius: '12px',
                  marginLeft: '8px',
                  fontWeight: '500'
                }}>
                  🎁 Box
                </span>
              )}
            </h3>

            <div style={{
              fontSize: '22px',
              fontWeight: 'bold',
              color: '#d81b60',
              marginBottom: '15px'
            }}>
              Rs. {selectedItem.price.toLocaleString()}
            </div>

            {/* Custom Details */}
            {isCustomItem(selectedItem) && selectedItem.customization && (
              <div style={{
                marginTop: '15px',
                padding: '18px',
                backgroundColor: '#fdf2f5',
                borderRadius: '12px',
                border: '1px solid #fce4ec'
              }}>
                <h4 style={{
                  fontSize: '16px',
                  color: '#d81b60',
                  fontWeight: 'bold',
                  marginBottom: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  🎨 Customization Details
                </h4>
                <div style={{ display: 'grid', gap: '10px' }}>
                  {selectedItem.customization.size && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#5d3a4a' }}>📏 Size</span>
                      <span style={{ fontWeight: '600', color: '#4a1a2a', fontSize: '15px' }}>
                        {selectedItem.customization.size}
                      </span>
                    </div>
                  )}
                  {selectedItem.customization.flavor && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#5d3a4a' }}>🧁 Flavor</span>
                      <span style={{ fontWeight: '600', color: '#4a1a2a', fontSize: '15px' }}>
                        {selectedItem.customization.flavor}
                      </span>
                    </div>
                  )}
                  {selectedItem.customization.color && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#5d3a4a' }}>🎨 Color</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{
                          display: 'inline-block',
                          width: '24px',
                          height: '24px',
                          backgroundColor: selectedItem.customization.color,
                          borderRadius: '4px',
                          border: '1px solid #ddd'
                        }} />
                        <span style={{ fontWeight: '600', color: '#4a1a2a', fontSize: '15px' }}>
                          {selectedItem.customization.color}
                        </span>
                      </span>
                    </div>
                  )}
                  {selectedItem.customization.toppings?.length > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#5d3a4a' }}>🍬 Toppings</span>
                      <span style={{ fontWeight: '600', color: '#4a1a2a', fontSize: '15px' }}>
                        {selectedItem.customization.toppings.join(', ')}
                      </span>
                    </div>
                  )}
                  {selectedItem.customization.message && (
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      backgroundColor: '#ffffff',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #fce4ec'
                    }}>
                      <span style={{ color: '#5d3a4a' }}>💬 Message</span>
                      <span style={{ fontWeight: '600', color: '#d81b60', fontSize: '15px', fontStyle: 'italic' }}>
                        "{selectedItem.customization.message}"
                      </span>
                    </div>
                  )}
                  {selectedItem.customization.candles > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#5d3a4a' }}>🕯️ Candles</span>
                      <span style={{ fontWeight: '600', color: '#4a1a2a', fontSize: '15px' }}>
                        {selectedItem.customization.candles}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Dessert Box Details */}
            {isDessertBox(selectedItem) && selectedItem.customization && (
              <div style={{
                marginTop: '15px',
                padding: '18px',
                backgroundColor: '#fff3e0',
                borderRadius: '12px',
                border: '1px solid #FF9800'
              }}>
                <h4 style={{
                  fontSize: '16px',
                  color: '#FF9800',
                  fontWeight: 'bold',
                  marginBottom: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  🎁 Dessert Box Details
                </h4>
                <div style={{ display: 'grid', gap: '10px' }}>
                  {selectedItem.customization.size && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#5d3a4a' }}>📦 Size</span>
                      <span style={{ fontWeight: '600', color: '#4a1a2a', fontSize: '15px' }}>
                        {selectedItem.customization.size}
                      </span>
                    </div>
                  )}
                  {selectedItem.customization.totalItems > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#5d3a4a' }}>📊 Total Items</span>
                      <span style={{ fontWeight: '600', color: '#4a1a2a', fontSize: '15px' }}>
                        {selectedItem.customization.totalItems}
                      </span>
                    </div>
                  )}
                  {selectedItem.customization.giftWrap && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#5d3a4a' }}>🎀 Gift Wrap</span>
                      <span style={{ fontWeight: '600', color: '#4a1a2a', fontSize: '15px' }}>
                        {selectedItem.customization.giftWrap}
                      </span>
                    </div>
                  )}
                  {selectedItem.customization.items && selectedItem.customization.items.length > 0 && (
                    <div style={{
                      marginTop: '6px',
                      padding: '10px',
                      backgroundColor: '#ffffff',
                      borderRadius: '8px',
                      border: '1px solid #fce4ec'
                    }}>
                      <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a', marginBottom: '6px' }}>
                        🍪 Items:
                      </div>
                      {selectedItem.customization.items.map((item, index) => (
                        <div key={index} style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          padding: '3px 0',
                          fontSize: '14px',
                          borderBottom: index < selectedItem.customization.items.length - 1 ? '1px solid #fce4ec' : 'none'
                        }}>
                          <span style={{ color: '#5d3a4a' }}>
                            {item.emoji || '🍰'} {item.name}
                          </span>
                          <span style={{ fontWeight: '600', color: '#4a1a2a' }}>
                            × {item.quantity}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  {selectedItem.customization.message && selectedItem.customization.message !== 'No message' && (
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      backgroundColor: '#ffffff',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #fce4ec'
                    }}>
                      <span style={{ color: '#5d3a4a' }}>💬 Message</span>
                      <span style={{ fontWeight: '600', color: '#FF9800', fontSize: '15px', fontStyle: 'italic' }}>
                        "{selectedItem.customization.message}"
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div style={{
              marginTop: '15px',
              padding: '12px',
              backgroundColor: '#fdf2f5',
              borderRadius: '10px',
              display: 'flex',
              justifyContent: 'space-between'
            }}>
              <span style={{ color: '#5d3a4a' }}>📦 Quantity</span>
              <span style={{ fontWeight: '600', color: '#4a1a2a' }}>{selectedItem.quantity || 1}</span>
            </div>

            <div style={{
              marginTop: '15px',
              padding: '15px',
              backgroundColor: '#d81b60',
              borderRadius: '12px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span style={{ color: '#fff', fontSize: '16px', fontWeight: '600' }}>Total Price</span>
              <span style={{ color: '#fff', fontSize: '20px', fontWeight: 'bold' }}>
                Rs. {((selectedItem.price || 0) * (selectedItem.quantity || 1)).toLocaleString()}
              </span>
            </div>

            <button
              onClick={() => setShowDetailsModal(false)}
              style={{
                width: '100%',
                padding: '12px',
                marginTop: '15px',
                backgroundColor: '#d81b60',
                color: '#fff',
                border: 'none',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default Cart;