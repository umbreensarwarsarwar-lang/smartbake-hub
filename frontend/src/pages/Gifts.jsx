import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function Gifts() {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  // ===== STATE =====
  const [hamperSize, setHamperSize] = useState('medium');
  const [selectedItems, setSelectedItems] = useState([]);
  const [giftWrap, setGiftWrap] = useState('premium');
  const [message, setMessage] = useState('');
  const [cardType, setCardType] = useState('birthday');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // ===== HAMPER SIZES =====
  const hamperSizes = {
    small: {
      label: 'Small',
      capacity: 4,
      basePrice: 500,
      emoji: '🟢',
      description: 'Perfect for personal gifts',
      items: '3-4 items'
    },
    medium: {
      label: 'Medium',
      capacity: 7,
      basePrice: 900,
      emoji: '🟡',
      description: 'Great for family & friends',
      items: '5-7 items'
    },
    large: {
      label: 'Large',
      capacity: 10,
      basePrice: 1300,
      emoji: '🔴',
      description: 'Ideal for corporate/events',
      items: '8-10 items'
    },
    premium: {
      label: 'Premium',
      capacity: 15,
      basePrice: 2000,
      emoji: '💎',
      description: 'Ultimate luxury gift',
      items: '12-15 items'
    }
  };

  // ===== AVAILABLE GIFT ITEMS =====
  const giftItems = [
    // ===== CAKES =====
    { id: 1, name: 'Chocolate Truffle Cake', price: 2450, image: '/images/cakes/birthday-chocolate.jpg', category: 'Cakes', emoji: '🎂' },
    { id: 2, name: 'Red Velvet Cake', price: 2200, image: '/images/cakes/wedding-red-velvet.jpg', category: 'Cakes', emoji: '🎂' },
    { id: 3, name: 'Vanilla Classic Cake', price: 1800, image: '/images/cakes/birthday-vanilla.jpg', category: 'Cakes', emoji: '🎂' },
    { id: 4, name: 'Strawberry Cake', price: 2000, image: '/images/cakes/birthday-strawberry.jpg', category: 'Cakes', emoji: '🎂' },
    { id: 5, name: 'Rainbow Cake', price: 2200, image: '/images/cakes/birthday-rainbow.jpg', category: 'Cakes', emoji: '🎂' },
    
    // ===== DESSERTS =====
    { id: 6, name: 'Chocolate Cupcake', price: 1250, image: '/images/cakes/chocolate-cupcake.jpg', category: 'Desserts', emoji: '🧁' },
    { id: 7, name: 'Vanilla Cupcake', price: 1200, image: '/images/cakes/vanilla-cupcake.jpg', category: 'Desserts', emoji: '🧁' },
    { id: 8, name: 'Classic Brownie Box', price: 950, image: '/images/cakes/classic-brownie.jpg', category: 'Desserts', emoji: '🍫' },
    { id: 9, name: 'Chocolate Chip Cookies', price: 750, image: '/images/cakes/chocolate-chip-cookies.jpg', category: 'Desserts', emoji: '🍪' },
    { id: 10, name: 'Butter Cookies', price: 700, image: '/images/cakes/butter-cookies.jpg', category: 'Desserts', emoji: '🍪' },
    
    // ===== CHOCOLATES =====
    { id: 11, name: 'Premium Chocolate Box', price: 1500, image: '/images/cakes/chocolate-cheesecake.jpg', category: 'Chocolates', emoji: '🍫' },
    { id: 12, name: 'Dark Chocolate Gift', price: 1200, image: '/images/cakes/fudge-brownie.jpg', category: 'Chocolates', emoji: '🍫' },
    { id: 13, name: 'Milk Chocolate Box', price: 1000, image: '/images/cakes/walnut-brownie.jpg', category: 'Chocolates', emoji: '🍫' },
    
    // ===== FLOWERS =====
    { id: 14, name: 'Rose Bouquet', price: 800, image: '/images/cakes/wedding-rose.jpg', category: 'Flowers', emoji: '🌹' },
    { id: 15, name: 'Mixed Flower Bouquet', price: 600, image: '/images/cakes/anniversary-fruit.jpg', category: 'Flowers', emoji: '🌸' },
    { id: 16, name: 'Lily Flower Basket', price: 1000, image: '/images/cakes/party-floral-watercolor.jpg', category: 'Flowers', emoji: '🌺' },
    
    // ===== GIFTS =====
    { id: 17, name: 'Teddy Bear', price: 500, image: '/images/cakes/grad-book-stack.jpg', category: 'Gifts', emoji: '🧸' },
    { id: 18, name: 'Heart Jewelry Box', price: 800, image: '/images/cakes/anniversary-cake.png', category: 'Gifts', emoji: '💎' },
    { id: 19, name: 'Scented Candles', price: 400, image: '/images/cakes/party-unicorn.jpg', category: 'Gifts', emoji: '🕯️' }
  ];

  // ===== CARD TYPES =====
  const cardTypes = [
    { id: 'birthday', label: '🎂 Birthday', desc: 'Happy Birthday wishes' },
    { id: 'anniversary', label: '💕 Anniversary', desc: 'Love & romance' },
    { id: 'thanks', label: '🙏 Thank You', desc: 'Gratitude messages' },
    { id: 'love', label: '❤️ Love', desc: 'Romantic messages' },
    { id: 'sorry', label: '💝 Sorry', desc: 'Apology messages' },
    { id: 'custom', label: '✏️ Custom', desc: 'Write your own' }
  ];

  // ===== GIFT WRAP OPTIONS =====
  const wrapOptions = [
    { id: 'classic', label: 'Classic Brown', price: 100, emoji: '🟫' },
    { id: 'pink', label: 'Pink Elegance', price: 150, emoji: '🌸' },
    { id: 'gold', label: 'Gold Luxury', price: 200, emoji: '✨' },
    { id: 'premium', label: 'Premium Velvet', price: 300, emoji: '💎' }
  ];

  // ===== PRE-MADE HAMPERS =====
  const preMadeHampers = [
    {
      id: 1,
      name: 'Sweet Love Hamper',
      description: 'Red Velvet Cake + Chocolates + Rose Bouquet + Card',
      price: 3500,
      image: '/images/cakes/premium-dessert-box.jpg',
      items: ['Red Velvet Cake', 'Premium Chocolate Box', 'Rose Bouquet'],
      size: 'medium'
    },
    {
      id: 2,
      name: 'Birthday Surprise',
      description: 'Chocolate Cake + Cupcakes + Balloons + Card',
      price: 2800,
      image: '/images/cakes/medium-dessert-box.jpg',
      items: ['Chocolate Truffle Cake', 'Chocolate Cupcake', 'Vanilla Cupcake'],
      size: 'medium'
    },
    {
      id: 3,
      name: 'Anniversary Special',
      description: 'Rose Cake + Chocolates + Teddy Bear + Card',
      price: 4200,
      image: '/images/cakes/large-dessert-box.jpg',
      items: ['Strawberry Cake', 'Premium Chocolate Box', 'Teddy Bear'],
      size: 'large'
    },
    {
      id: 4,
      name: 'Corporate Gift Box',
      description: 'Premium Cake + Dessert Box + Flowers + Card',
      price: 5500,
      image: '/images/cakes/premium-dessert-box.jpg',
      items: ['Rainbow Cake', 'Classic Brownie Box', 'Mixed Flower Bouquet'],
      size: 'premium'
    }
  ];

  // ===== CATEGORIES =====
  const categories = ['All', ...new Set(giftItems.map(item => item.category))];

  // ===== FILTER ITEMS =====
  const getFilteredItems = () => {
    if (categoryFilter === 'All') return giftItems;
    return giftItems.filter(item => item.category === categoryFilter);
  };

  const filteredItems = getFilteredItems();

  // ===== GET CATEGORY COUNT =====
  const getCategoryCount = (category) => {
    if (category === 'All') return giftItems.length;
    return giftItems.filter(item => item.category === category).length;
  };

  // ===== UPDATE ITEM QUANTITY =====
  const updateItemQuantity = (itemId, change) => {
    setSelectedItems(prev => {
      const existing = prev.find(i => i.id === itemId);
      const maxCapacity = hamperSizes[hamperSize].capacity;

      if (existing) {
        const newQty = existing.quantity + change;
        if (newQty <= 0) {
          return prev.filter(i => i.id !== itemId);
        }
        const totalItems = prev.reduce((sum, i) => sum + (i.id === itemId ? 0 : i.quantity), 0);
        if (totalItems + newQty > maxCapacity) {
          alert('⚠️ You can only add up to ' + maxCapacity + ' items in this hamper!');
          return prev;
        }
        return prev.map(i => i.id === itemId ? { ...i, quantity: newQty } : i);
      } else {
        if (prev.length >= maxCapacity) {
          alert('⚠️ You can only add up to ' + maxCapacity + ' items in this hamper!');
          return prev;
        }
        const item = giftItems.find(d => d.id === itemId);
        return [...prev, { ...item, quantity: 1 }];
      }
    });
  };

  // ===== REMOVE ITEM =====
  const removeItem = (itemId) => {
    setSelectedItems(prev => prev.filter(i => i.id !== itemId));
  };

  // ===== CLEAR HAMPER =====
  const clearHamper = () => {
    setSelectedItems([]);
    setMessage('');
    setGiftWrap('premium');
  };

  // ===== LOAD PRE-MADE HAMPER =====
  const loadPreMadeHamper = (hamper) => {
    setSelectedItems([]);
    if (hamperSizes[hamper.size]) {
      setHamperSize(hamper.size);
    }
    
    hamper.items.forEach(itemName => {
      const giftItem = giftItems.find(i => i.name === itemName);
      if (giftItem) {
        setSelectedItems(prev => {
          const existing = prev.find(i => i.id === giftItem.id);
          if (existing) {
            return prev.map(i => i.id === giftItem.id ? { ...i, quantity: i.quantity + 1 } : i);
          } else {
            return [...prev, { ...giftItem, quantity: 1 }];
          }
        });
      }
    });
  };

  // ===== CALCULATE TOTALS =====
  const calculateTotals = () => {
    const itemsTotal = selectedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const boxPrice = hamperSizes[hamperSize].basePrice;
    const wrapPrice = wrapOptions.find(w => w.id === giftWrap)?.price || 0;
    const total = itemsTotal + boxPrice + wrapPrice;
    return { itemsTotal, boxPrice, wrapPrice, total };
  };

  const totals = calculateTotals();
  const usedSlots = selectedItems.reduce((sum, item) => sum + item.quantity, 0);
  const maxSlots = hamperSizes[hamperSize].capacity;

  // ===== GET TOTAL ITEMS =====
  const getTotalItems = () => {
    return selectedItems.reduce((sum, item) => sum + item.quantity, 0);
  };

  // ===== HANDLE ADD TO CART =====
  const handleAddToCart = () => {
    if (selectedItems.length === 0) {
      alert('⚠️ Please add at least one item to your gift hamper!');
      return;
    }

    const hamper = {
      id: Date.now(),
      name: hamperSizes[hamperSize].label + ' Gift Hamper',
      price: totals.total,
      image: '/images/cakes/premium-dessert-box.jpg',
      items: selectedItems,
      size: hamperSize,
      giftWrap: wrapOptions.find(w => w.id === giftWrap)?.label || 'Premium',
      message: message || 'No message',
      cardType: cardTypes.find(c => c.id === cardType)?.label || 'Birthday'
    };

    addToCart(hamper);
    alert('🎁 "' + hamper.name + '" added to cart!\n\n' +
      '📦 Items: ' + selectedItems.reduce((sum, i) => sum + i.quantity, 0) + ' items\n' +
      '🎀 Gift Wrap: ' + hamper.giftWrap + '\n' +
      '💬 Message: ' + hamper.message + '\n' +
      '💰 Total: Rs. ' + hamper.price);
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

      {/* ===== HERO SECTION ===== */}
      <div style={{
        textAlign: 'center',
        padding: '40px 20px 30px',
        background: 'linear-gradient(135deg, #d81b60 0%, #ad1457 70%, #1a1a2e 100%)',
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
        }}>🎁</div>
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '-30px',
          fontSize: '120px',
          opacity: 0.08
        }}>💝</div>
        
        <h1 style={{
          fontSize: '38px',
          color: '#ffffff',
          fontWeight: 'bold',
          marginBottom: '8px',
          position: 'relative',
          zIndex: 1
        }}>
          🎁 Gift Hampers
        </h1>
        <p style={{
          fontSize: '16px',
          color: 'rgba(255,255,255,0.9)',
          maxWidth: '550px',
          margin: '0 auto',
          position: 'relative',
          zIndex: 1
        }}>
          Create the perfect gift hamper for any occasion. Customize with cakes, chocolates, flowers & more!
        </p>
      </div>

      {/* ===== PRE-MADE HAMPERS ===== */}
      <div style={{
        backgroundColor: '#ffffff',
        padding: '20px',
        borderRadius: '16px',
        border: '1px solid #fce4ec',
        marginBottom: '25px'
      }}>
        <h3 style={{
          fontSize: '18px',
          color: '#4a1a2a',
          fontWeight: 'bold',
          marginBottom: '5px'
        }}>
          ✨ Pre-Made Gift Hampers
        </h3>
        <p style={{
          fontSize: '13px',
          color: '#5d3a4a',
          marginBottom: '15px'
        }}>
          Quick-select these beautifully curated hampers or customize your own!
        </p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: '15px'
        }}>
          {preMadeHampers.map((hamper) => (
            <div
              key={hamper.id}
              style={{
                backgroundColor: '#fdf2f5',
                borderRadius: '12px',
                overflow: 'hidden',
                border: '1px solid #fce4ec',
                transition: 'all 0.3s ease',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.08)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
              onClick={() => loadPreMadeHamper(hamper)}
            >
              <img
                src={hamper.image}
                alt={hamper.name}
                style={{
                  width: '100%',
                  height: '130px',
                  objectFit: 'cover',
                  backgroundColor: '#fdf2f5'
                }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://via.placeholder.com/400x130/fdf2f5/d81b60?text=🎁';
                }}
              />
              <div style={{ padding: '12px' }}>
                <h4 style={{
                  fontSize: '14px',
                  color: '#4a1a2a',
                  fontWeight: 'bold',
                  marginBottom: '3px'
                }}>
                  {hamper.name}
                </h4>
                <p style={{
                  fontSize: '11px',
                  color: '#5d3a4a',
                  marginBottom: '6px'
                }}>
                  {hamper.description}
                </p>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <span style={{
                    fontSize: '14px',
                    fontWeight: 'bold',
                    color: '#d81b60'
                  }}>
                    Rs. {hamper.price}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      loadPreMadeHamper(hamper);
                    }}
                    style={{
                      padding: '4px 14px',
                      backgroundColor: '#d81b60',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = '#ad1457';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = '#d81b60';
                    }}
                  >
                    Select
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ===== MAIN LAYOUT ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 320px',
        gap: '25px'
      }}>

        {/* ===== LEFT SIDE: Builder ===== */}
        <div>

          {/* Hamper Size Selection */}
          <div style={{
            backgroundColor: '#ffffff',
            padding: '20px',
            borderRadius: '16px',
            border: '1px solid #fce4ec',
            marginBottom: '20px'
          }}>
            <h3 style={{
              fontSize: '16px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '12px'
            }}>
              📦 Choose Hamper Size
            </h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
              gap: '10px'
            }}>
              {Object.entries(hamperSizes).map(([key, size]) => (
                <button
                  key={key}
                  onClick={() => {
                    setHamperSize(key);
                    setSelectedItems([]);
                  }}
                  style={{
                    padding: '14px',
                    backgroundColor: hamperSize === key ? '#d81b60' : '#fdf2f5',
                    color: hamperSize === key ? '#ffffff' : '#4a1a2a',
                    border: hamperSize === key ? 'none' : '1px solid #fce4ec',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    textAlign: 'center'
                  }}
                >
                  <div style={{ fontSize: '28px' }}>{size.emoji}</div>
                  <div style={{
                    fontSize: '14px',
                    fontWeight: 'bold'
                  }}>
                    {size.label}
                  </div>
                  <div style={{
                    fontSize: '10px',
                    opacity: 0.8
                  }}>
                    {size.items}
                  </div>
                  <div style={{
                    fontSize: '12px',
                    fontWeight: 'bold',
                    marginTop: '2px'
                  }}>
                    Rs. {size.basePrice}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Add Items */}
          <div style={{
            backgroundColor: '#ffffff',
            padding: '20px',
            borderRadius: '16px',
            border: '1px solid #fce4ec',
            marginBottom: '20px'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '12px',
              flexWrap: 'wrap',
              gap: '10px'
            }}>
              <h3 style={{
                fontSize: '16px',
                color: '#4a1a2a',
                fontWeight: 'bold'
              }}>
                🛒 Add Items
              </h3>
              <span style={{
                fontSize: '13px',
                color: '#5d3a4a'
              }}>
                {usedSlots} / {maxSlots} items used
              </span>
            </div>

            {/* Category Filter */}
            <div style={{
              display: 'flex',
              gap: '6px',
              flexWrap: 'wrap',
              marginBottom: '12px'
            }}>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  style={{
                    padding: '4px 14px',
                    backgroundColor: categoryFilter === cat ? '#d81b60' : '#fdf2f5',
                    color: categoryFilter === cat ? '#ffffff' : '#4a1a2a',
                    border: categoryFilter === cat ? 'none' : '1px solid #fce4ec',
                    borderRadius: '15px',
                    fontSize: '12px',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                >
                  {cat} ({getCategoryCount(cat)})
                </button>
              ))}
            </div>

            {/* Items Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
              gap: '10px',
              maxHeight: '350px',
              overflowY: 'auto',
              paddingRight: '5px'
            }}>
              {filteredItems.map((item) => {
                const inBox = selectedItems.find(i => i.id === item.id);
                const quantity = inBox?.quantity || 0;
                const isFull = usedSlots >= maxSlots;

                return (
                  <div
                    key={item.id}
                    style={{
                      backgroundColor: inBox ? '#fce4ec' : '#fdf2f5',
                      border: inBox ? '2px solid #d81b60' : '1px solid #fce4ec',
                      borderRadius: '12px',
                      padding: '10px',
                      textAlign: 'center',
                      transition: 'all 0.3s ease',
                      position: 'relative'
                    }}
                  >
                    <div style={{ fontSize: '28px' }}>{item.emoji}</div>
                    <div style={{
                      fontSize: '11px',
                      fontWeight: '600',
                      color: '#4a1a2a',
                      lineHeight: '1.2'
                    }}>
                      {item.name}
                    </div>
                    <div style={{
                      fontSize: '11px',
                      color: '#d81b60',
                      fontWeight: 'bold'
                    }}>
                      Rs. {item.price}
                    </div>

                    {inBox ? (
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px',
                        marginTop: '4px'
                      }}>
                        <button
                          onClick={() => updateItemQuantity(item.id, -1)}
                          style={{
                            padding: '1px 8px',
                            backgroundColor: '#d81b60',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            fontWeight: 'bold'
                          }}
                        >
                          −
                        </button>
                        <span style={{
                          fontSize: '13px',
                          fontWeight: 'bold',
                          color: '#4a1a2a',
                          minWidth: '18px'
                        }}>
                          {quantity}
                        </span>
                        <button
                          onClick={() => updateItemQuantity(item.id, 1)}
                          disabled={isFull}
                          style={{
                            padding: '1px 8px',
                            backgroundColor: isFull ? '#ccc' : '#d81b60',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: isFull ? 'not-allowed' : 'pointer',
                            fontSize: '12px',
                            fontWeight: 'bold'
                          }}
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => updateItemQuantity(item.id, 1)}
                        disabled={isFull}
                        style={{
                          marginTop: '4px',
                          padding: '3px 12px',
                          backgroundColor: isFull ? '#ccc' : '#d81b60',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '10px',
                          fontSize: '11px',
                          fontWeight: '600',
                          cursor: isFull ? 'not-allowed' : 'pointer',
                          transition: 'all 0.3s ease'
                        }}
                      >
                        {isFull ? '🔒 Full' : '➕ Add'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Customizations */}
          <div style={{
            backgroundColor: '#ffffff',
            padding: '20px',
            borderRadius: '16px',
            border: '1px solid #fce4ec',
            marginBottom: '20px'
          }}>
            <h3 style={{
              fontSize: '16px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '15px'
            }}>
              🎨 Personalize
            </h3>

            {/* Card Type */}
            <div style={{ marginBottom: '12px' }}>
              <label style={{
                fontSize: '13px',
                color: '#4a1a2a',
                fontWeight: '600',
                display: 'block',
                marginBottom: '6px'
              }}>
                💌 Greeting Card
              </label>
              <div style={{
                display: 'flex',
                gap: '8px',
                flexWrap: 'wrap'
              }}>
                {cardTypes.map((card) => (
                  <button
                    key={card.id}
                    onClick={() => setCardType(card.id)}
                    style={{
                      padding: '5px 14px',
                      backgroundColor: cardType === card.id ? '#d81b60' : '#fdf2f5',
                      color: cardType === card.id ? '#ffffff' : '#4a1a2a',
                      border: cardType === card.id ? 'none' : '1px solid #fce4ec',
                      borderRadius: '15px',
                      fontSize: '12px',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    {card.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Gift Wrap */}
            <div style={{ marginBottom: '12px' }}>
              <label style={{
                fontSize: '13px',
                color: '#4a1a2a',
                fontWeight: '600',
                display: 'block',
                marginBottom: '6px'
              }}>
                🎀 Gift Wrap
              </label>
              <div style={{
                display: 'flex',
                gap: '8px',
                flexWrap: 'wrap'
              }}>
                {wrapOptions.map((wrap) => (
                  <button
                    key={wrap.id}
                    onClick={() => setGiftWrap(wrap.id)}
                    style={{
                      padding: '5px 14px',
                      backgroundColor: giftWrap === wrap.id ? '#d81b60' : '#fdf2f5',
                      color: giftWrap === wrap.id ? '#ffffff' : '#4a1a2a',
                      border: giftWrap === wrap.id ? 'none' : '1px solid #fce4ec',
                      borderRadius: '15px',
                      fontSize: '12px',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    {wrap.emoji} {wrap.label} (+Rs.{wrap.price})
                  </button>
                ))}
              </div>
            </div>

            {/* Message */}
            <div>
              <label style={{
                fontSize: '13px',
                color: '#4a1a2a',
                fontWeight: '600',
                display: 'block',
                marginBottom: '4px'
              }}>
                💬 Personal Message
              </label>
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message here..."
                maxLength="60"
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: '1px solid #fce4ec',
                  fontSize: '14px',
                  backgroundColor: '#fdf2f5',
                  outline: 'none',
                  color: '#4a1a2a',
                  boxSizing: 'border-box'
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
              <div style={{
                fontSize: '11px',
                color: '#5d3a4a',
                textAlign: 'right',
                marginTop: '3px'
              }}>
                {message.length}/60
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap'
          }}>
            <button
              onClick={clearHamper}
              style={{
                padding: '12px 25px',
                backgroundColor: 'transparent',
                color: '#5d3a4a',
                border: '1px solid #fce4ec',
                borderRadius: '12px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                flex: 1
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#fdf2f5';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'transparent';
              }}
            >
              🗑️ Clear Hamper
            </button>
            <button
              onClick={handleAddToCart}
              style={{
                padding: '12px 30px',
                backgroundColor: '#d81b60',
                color: '#fff',
                border: 'none',
                borderRadius: '12px',
                fontSize: '15px',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                flex: 2,
                boxShadow: '0 4px 20px rgba(216,27,96,0.25)'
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
        </div>

        {/* ===== RIGHT SIDE: Summary ===== */}
        <div style={{
          position: 'sticky',
          top: '100px',
          alignSelf: 'start'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            padding: '25px',
            borderRadius: '16px',
            border: '1px solid #fce4ec',
            boxShadow: '0 4px 20px rgba(216,27,96,0.04)'
          }}>

            <h3 style={{
              fontSize: '18px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '15px'
            }}>
              📋 Hamper Summary
            </h3>

            {/* Hamper Preview */}
            <div style={{
              backgroundColor: '#fdf2f5',
              borderRadius: '12px',
              padding: '15px',
              textAlign: 'center',
              marginBottom: '15px',
              border: '1px solid #fce4ec'
            }}>
              <div style={{ fontSize: '42px' }}>🎁</div>
              <div style={{
                fontSize: '16px',
                fontWeight: 'bold',
                color: '#4a1a2a'
              }}>
                {hamperSizes[hamperSize].label} Gift Hamper
              </div>
              <div style={{
                fontSize: '12px',
                color: '#5d3a4a'
              }}>
                {hamperSizes[hamperSize].description}
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '15px',
                marginTop: '6px',
                fontSize: '12px',
                color: '#5d3a4a'
              }}>
                <span>📦 {maxSlots} items max</span>
                <span>🎀 {wrapOptions.find(w => w.id === giftWrap)?.label || 'Premium'}</span>
              </div>
            </div>

            {/* Selected Items */}
            <div style={{
              maxHeight: '200px',
              overflowY: 'auto',
              marginBottom: '15px'
            }}>
              {selectedItems.length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  padding: '20px',
                  color: '#5d3a4a',
                  fontSize: '13px'
                }}>
                  <div style={{ fontSize: '32px' }}>🎁</div>
                  No items selected yet
                </div>
              ) : (
                selectedItems.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '6px 0',
                      borderBottom: '1px solid #fce4ec'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '16px' }}>{item.emoji}</span>
                      <span style={{ fontSize: '12px', color: '#4a1a2a' }}>
                        {item.name}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '12px', color: '#5d3a4a' }}>
                        x{item.quantity}
                      </span>
                      <span style={{
                        fontSize: '12px',
                        fontWeight: 'bold',
                        color: '#d81b60'
                      }}>
                        Rs. {item.price * item.quantity}
                      </span>
                      <button
                        onClick={() => removeItem(item.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#ff6b6b',
                          cursor: 'pointer',
                          fontSize: '14px'
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Price Breakdown */}
            <div style={{
              borderTop: '1px solid #fce4ec',
              paddingTop: '12px',
              marginTop: '6px'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '13px',
                color: '#5d3a4a',
                padding: '3px 0'
              }}>
                <span>Hamper Base</span>
                <span>Rs. {totals.boxPrice}</span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '13px',
                color: '#5d3a4a',
                padding: '3px 0'
              }}>
                <span>Items</span>
                <span>Rs. {totals.itemsTotal}</span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '13px',
                color: '#5d3a4a',
                padding: '3px 0'
              }}>
                <span>Gift Wrap</span>
                <span>Rs. {totals.wrapPrice}</span>
              </div>

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '18px',
                fontWeight: 'bold',
                color: '#4a1a2a',
                padding: '10px 0',
                borderTop: '2px solid #d81b60',
                marginTop: '6px'
              }}>
                <span>Total</span>
                <span style={{ color: '#d81b60' }}>Rs. {totals.total}</span>
              </div>
            </div>

            {/* Quick Stats */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '8px',
              marginTop: '12px'
            }}>
              <div style={{
                backgroundColor: '#fdf2f5',
                padding: '8px',
                borderRadius: '8px',
                textAlign: 'center',
                border: '1px solid #fce4ec'
              }}>
                <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Items</div>
                <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#4a1a2a' }}>
                  {getTotalItems()}
                </div>
              </div>
              <div style={{
                backgroundColor: '#fdf2f5',
                padding: '8px',
                borderRadius: '8px',
                textAlign: 'center',
                border: '1px solid #fce4ec'
              }}>
                <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Slots Left</div>
                <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#d81b60' }}>
                  {maxSlots - getTotalItems()}
                </div>
              </div>
            </div>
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
                <div style={{ fontSize: '20px' }}>🎁</div>
                <div style={{ fontSize: '10px', color: '#5d3a4a' }}>Gift Ready</div>
              </div>
              <div>
                <div style={{ fontSize: '20px' }}>💎</div>
                <div style={{ fontSize: '10px', color: '#5d3a4a' }}>Premium Quality</div>
              </div>
              <div>
                <div style={{ fontSize: '20px' }}>🚚</div>
                <div style={{ fontSize: '10px', color: '#5d3a4a' }}>Free Delivery</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== FOOTER ===== */}
      <div style={{
        marginTop: '30px',
        padding: '20px',
        textAlign: 'center',
        color: '#5d3a4a',
        fontSize: '13px',
        borderTop: '1px solid #fce4ec'
      }}>
        © 2024 SmartBake Hub. All rights reserved.
      </div>

    </div>
  );
}

export default Gifts;