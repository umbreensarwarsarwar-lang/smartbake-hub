// frontend/src/pages/DessertBox.jsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import API from '../services/api';

function DessertBox() {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  // ===== STATE =====
  const [boxSize, setBoxSize] = useState('medium');
  const [selectedItems, setSelectedItems] = useState([]);
  const [giftWrap, setGiftWrap] = useState('none');
  const [message, setMessage] = useState('');
  const [ribbonColor, setRibbonColor] = useState('#d81b60');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('build');
  const [loading, setLoading] = useState(true);
  const [allDesserts, setAllDesserts] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [error, setError] = useState(null);

  // ===== BOX SIZES =====
  const boxSizes = {
    small: { 
      label: 'Small', 
      capacity: 6, 
      basePrice: 500, 
      emoji: '🟢',
      description: 'Perfect for 2-3 people',
      dimensions: '6" x 6" x 4"',
      image: '/images/cakes/box-small.jpg',
      badge: '6 Items'
    },
    medium: { 
      label: 'Medium', 
      capacity: 12, 
      basePrice: 900, 
      emoji: '🟡',
      description: 'Great for 4-6 people',
      dimensions: '8" x 8" x 5"',
      image: '/images/cakes/box-medium.jpg',
      badge: '12 Items'
    },
    large: { 
      label: 'Large', 
      capacity: 18, 
      basePrice: 1300, 
      emoji: '🔴',
      description: 'Ideal for parties',
      dimensions: '10" x 10" x 6"',
      image: '/images/cakes/box-large.jpg',
      badge: '18 Items'
    },
    premium: { 
      label: 'Premium', 
      capacity: 24, 
      basePrice: 1800, 
      emoji: '💎',
      description: 'Ultimate gift box',
      dimensions: '12" x 12" x 8"',
      image: '/images/cakes/box-premium.jpg',
      badge: '24 Items'
    }
  };

  // ===== PRE-MADE BOXES =====
  const preMadeBoxesData = [
    { 
      id: 30, 
      name: 'Small Dessert Box', 
      price: 1500, 
      image: '/images/cakes/small-dessert-box.jpg',
      category: 'Dessert Boxes', 
      items: 6,
      description: 'Perfect gift box with assorted treats',
      badge: '⭐ Best Seller',
      color: '#4CAF50'
    },
    { 
      id: 31, 
      name: 'Medium Dessert Box', 
      price: 2200, 
      image: '/images/cakes/medium-dessert-box.jpg',
      category: 'Dessert Boxes', 
      items: 12,
      description: 'Great for family gatherings',
      badge: '🔥 Popular',
      color: '#FF9800'
    },
    { 
      id: 32, 
      name: 'Large Dessert Box', 
      price: 3200, 
      image: '/images/cakes/large-dessert-box.jpg',
      category: 'Dessert Boxes', 
      items: 18,
      description: 'Perfect for parties & events',
      badge: '🎉 Party Favorite',
      color: '#9C27B0'
    },
    { 
      id: 33, 
      name: 'Premium Dessert Box', 
      price: 4500, 
      image: '/images/cakes/premium-dessert-box.jpg',
      category: 'Dessert Boxes', 
      items: 24,
      description: 'Ultimate luxury gift box',
      badge: '💎 Premium',
      color: '#d81b60'
    }
  ];

  // ===== GIFT WRAP OPTIONS =====
  const giftWrapOptions = [
    { id: 'none', label: 'No Wrap', price: 0, emoji: '📦' },
    { id: 'classic', label: 'Classic Brown', price: 100, emoji: '🟫' },
    { id: 'pink', label: 'Pink Elegance', price: 150, emoji: '🌸' },
    { id: 'gold', label: 'Gold Luxury', price: 200, emoji: '✨' },
    { id: 'rainbow', label: 'Rainbow Delight', price: 180, emoji: '🌈' }
  ];

  // ===== RIBBON COLORS =====
  const ribbonColors = [
    '#d81b60', '#FFD700', '#9C27B0', '#4CAF50', '#2196F3', '#FF6B6B', '#FF9800', '#ffffff'
  ];

  // ===== FETCH DESSERTS =====
  useEffect(() => {
    const fetchDesserts = async () => {
      try {
        setLoading(true);
        setError(null);
        
        console.log('📡 Fetching products...');
        const response = await API.get('/products');
        console.log('📦 Response:', response.data);
        
        let products = [];
        if (Array.isArray(response.data)) {
          products = response.data;
        } else if (response.data && response.data.data) {
          products = response.data.data;
        } else if (response.data && response.data.products) {
          products = response.data.products;
        }
        
        console.log('📊 Total products:', products.length);
        
        // Filter dessert products
        const dessertCategories = ['Cupcakes', 'Brownies', 'Cookies', 'Cheesecakes', 'Pastries', 'Donuts', 'Desserts', 'Dessert Boxes'];
        
        let dessertProducts = products.filter(p => {
          if (!p.category) return false;
          if (dessertCategories.includes(p.category)) return true;
          const categoryLower = p.category.toLowerCase();
          return categoryLower.includes('dessert') ||
                 categoryLower.includes('cupcake') ||
                 categoryLower.includes('brownie') ||
                 categoryLower.includes('cookie') ||
                 categoryLower.includes('cheesecake') ||
                 categoryLower.includes('pastry') ||
                 categoryLower.includes('donut');
        });
        
        console.log('🍪 Dessert products found:', dessertProducts.length);
        
        if (dessertProducts.length === 0) {
          console.log('⚠️ No desserts found, using fallback data');
          dessertProducts = getFallbackDesserts();
        }
        
        const formattedDesserts = dessertProducts.map(p => ({
          id: p._id || p.id || Date.now() + Math.random(),
          name: p.name || 'Dessert',
          price: p.price || 0,
          image: getProductImage(p),
          category: p.category || 'Desserts',
          emoji: getCategoryEmoji(p.category),
          unit: p.unit || '1 pc'
        }));
        
        setAllDesserts(formattedDesserts);
        
        const uniqueCategories = ['All', ...new Set(formattedDesserts.map(d => d.category).filter(Boolean))];
        setCategories(uniqueCategories);
        console.log('📁 Categories:', uniqueCategories);
        
      } catch (error) {
        console.error('❌ Error fetching desserts:', error);
        setError(error.message);
        
        const fallback = getFallbackDesserts();
        const formatted = fallback.map(p => ({
          id: p._id || p.id || Date.now() + Math.random(),
          name: p.name || 'Dessert',
          price: p.price || 0,
          image: getProductImage(p),
          category: p.category || 'Desserts',
          emoji: getCategoryEmoji(p.category),
          unit: p.unit || '1 pc'
        }));
        setAllDesserts(formatted);
        
        const uniqueCategories = ['All', ...new Set(formatted.map(d => d.category).filter(Boolean))];
        setCategories(uniqueCategories);
      } finally {
        setLoading(false);
      }
    };

    fetchDesserts();
  }, []);

  // ===== GET PRODUCT IMAGE =====
  const getProductImage = (product) => {
    if (product.images && product.images.length > 0 && product.images[0]) {
      return product.images[0];
    }
    if (product.image) {
      return product.image;
    }
    return '/images/cakes/placeholder.jpg';
  };

  // ===== GET CATEGORY EMOJI =====
  const getCategoryEmoji = (category) => {
    const emojis = {
      'Cupcakes': '🧁',
      'Brownies': '🍫',
      'Cookies': '🍪',
      'Cheesecakes': '🧀',
      'Pastries': '🥐',
      'Donuts': '🍩',
      'Desserts': '🍰',
      'Dessert Boxes': '🎁'
    };
    return emojis[category] || '🍰';
  };

  // ===== FALLBACK DESSERTS =====
  const getFallbackDesserts = () => {
    return [
      { name: 'Chocolate Cupcake', price: 1250, category: 'Cupcakes', image: '/images/cakes/chocolate-cupcake.jpg', unit: '6 pcs' },
      { name: 'Vanilla Cupcake', price: 1200, category: 'Cupcakes', image: '/images/cakes/vanilla-cupcake.jpg', unit: '6 pcs' },
      { name: 'Strawberry Cupcake', price: 1350, category: 'Cupcakes', image: '/images/cakes/strawberry-cupcake.jpg', unit: '6 pcs' },
      { name: 'Red Velvet Cupcake', price: 1400, category: 'Cupcakes', image: '/images/cakes/red-velvet-cupcake.jpg', unit: '6 pcs' },
      { name: 'Blueberry Cupcake', price: 1450, category: 'Cupcakes', image: '/images/cakes/blueberry-cupcake.jpg', unit: '6 pcs' },
      { name: 'Classic Brownie Box', price: 950, category: 'Brownies', image: '/images/cakes/classic-brownie.jpg', unit: '6 pcs' },
      { name: 'Walnut Brownie', price: 1050, category: 'Brownies', image: '/images/cakes/walnut-brownie.jpg', unit: '6 pcs' },
      { name: 'Chocolate Fudge Brownie', price: 1150, category: 'Brownies', image: '/images/cakes/fudge-brownie.jpg', unit: '6 pcs' },
      { name: 'Caramel Brownie', price: 1100, category: 'Brownies', image: '/images/cakes/caramel-brownie.jpg', unit: '6 pcs' },
      { name: 'Chocolate Chip Cookies', price: 750, category: 'Cookies', image: '/images/cakes/chocolate-chip-cookies.jpg', unit: '12 pcs' },
      { name: 'Double Chocolate Cookies', price: 850, category: 'Cookies', image: '/images/cakes/double-chocolate-cookies.jpg', unit: '12 pcs' },
      { name: 'Butter Cookies', price: 700, category: 'Cookies', image: '/images/cakes/butter-cookies.jpg', unit: '12 pcs' },
      { name: 'Oatmeal Raisin Cookies', price: 800, category: 'Cookies', image: '/images/cakes/oatmeal-cookies.jpg', unit: '12 pcs' },
      { name: 'Blueberry Cheesecake', price: 2600, category: 'Cheesecakes', image: '/images/cakes/blueberry-cheesecake.jpg', unit: 'Whole' },
      { name: 'Strawberry Cheesecake', price: 2500, category: 'Cheesecakes', image: '/images/cakes/strawberry-cheesecake.jpg', unit: 'Whole' },
      { name: 'Chocolate Cheesecake', price: 2700, category: 'Cheesecakes', image: '/images/cakes/chocolate-cheesecake.jpg', unit: 'Whole' },
      { name: 'New York Cheesecake', price: 2400, category: 'Cheesecakes', image: '/images/cakes/new-york-cheesecake.jpg', unit: 'Whole' },
      { name: 'Glazed Donut', price: 450, category: 'Donuts', image: '/images/cakes/glazed-donut.jpg', unit: 'Piece' },
      { name: 'Chocolate Donut', price: 500, category: 'Donuts', image: '/images/cakes/chocolate-donut.jpg', unit: 'Piece' },
      { name: 'Strawberry Donut', price: 550, category: 'Donuts', image: '/images/cakes/strawberry-donut.jpg', unit: 'Piece' },
      { name: 'Sprinkles Donut', price: 480, category: 'Donuts', image: '/images/cakes/sprinkles-donut.jpg', unit: 'Piece' },
      { name: 'Chocolate Pastry', price: 350, category: 'Pastries', image: '/images/cakes/chocolate-pastry.jpg', unit: 'Piece' },
      { name: 'Vanilla Pastry', price: 300, category: 'Pastries', image: '/images/cakes/vanilla-pastry.jpg', unit: 'Piece' },
      { name: 'Strawberry Pastry', price: 380, category: 'Pastries', image: '/images/cakes/strawberry-pastry.jpg', unit: 'Piece' },
      { name: 'Red Velvet Pastry', price: 400, category: 'Pastries', image: '/images/cakes/red-velvet-pastry.jpg', unit: 'Piece' }
    ];
  };

  // ===== FILTER DESSERTS =====
  const getFilteredDesserts = () => {
    let filtered = allDesserts;
    if (categoryFilter !== 'All') {
      filtered = filtered.filter(d => d.category === categoryFilter);
    }
    if (searchTerm) {
      filtered = filtered.filter(d => 
        d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    return filtered;
  };

  const filteredDesserts = getFilteredDesserts();

  // ===== UPDATE ITEM QUANTITY =====
  const updateItemQuantity = (itemId, change) => {
    setSelectedItems(prev => {
      const existing = prev.find(i => i.id === itemId);
      const maxCapacity = boxSizes[boxSize].capacity;

      if (existing) {
        const newQty = existing.quantity + change;
        if (newQty <= 0) {
          return prev.filter(i => i.id !== itemId);
        }
        const totalItems = prev.reduce((sum, i) => sum + (i.id === itemId ? 0 : i.quantity), 0);
        if (totalItems + newQty > maxCapacity) {
          alert(`⚠️ You can only add up to ${maxCapacity} items in this box!`);
          return prev;
        }
        return prev.map(i => i.id === itemId ? { ...i, quantity: newQty } : i);
      } else {
        if (prev.length >= maxCapacity) {
          alert(`⚠️ You can only add up to ${maxCapacity} items in this box!`);
          return prev;
        }
        const dessert = allDesserts.find(d => d.id === itemId);
        return [...prev, { ...dessert, quantity: 1 }];
      }
    });
  };

  // ===== REMOVE ITEM =====
  const removeItem = (itemId) => {
    setSelectedItems(prev => prev.filter(i => i.id !== itemId));
  };

  // ===== CLEAR BOX =====
  const clearBox = () => {
    setSelectedItems([]);
    setMessage('');
    setGiftWrap('none');
    setRibbonColor('#d81b60');
  };

  // ===== ✅ FIXED: ADD PRE-MADE BOX TO CART =====
  const addPreMadeBoxToCart = (box) => {
    const boxItem = {
      id: 'premade_' + box.id + '_' + Date.now(),
      name: box.name,
      price: box.price,
      image: box.image,
      quantity: 1,
      description: box.description,
      items: [{ name: box.name, quantity: 1, price: box.price }],
      customization: {
        type: 'premade',
        size: box.name,
        items: [{ name: box.name, quantity: 1, price: box.price }],
        totalItems: box.items,
        description: box.description,
        boxImage: box.image
      }
    };
    
    addToCart(boxItem);
    alert(`🎁 "${box.name}" added to cart!`);
  };

  // ===== CALCULATE TOTALS =====
  const calculateTotals = () => {
    const itemsTotal = selectedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const boxPrice = boxSizes[boxSize].basePrice;
    const wrapPrice = giftWrapOptions.find(w => w.id === giftWrap)?.price || 0;
    const total = itemsTotal + boxPrice + wrapPrice;
    return { itemsTotal, boxPrice, wrapPrice, total };
  };

  const totals = calculateTotals();
  const usedSlots = selectedItems.reduce((sum, item) => sum + item.quantity, 0);
  const maxSlots = boxSizes[boxSize].capacity;

  // ===== ✅ COMPLETE FIXED: HANDLE ADD TO CART =====
  const handleAddToCart = () => {
    if (selectedItems.length === 0) {
      alert('⚠️ Please add at least one item to your dessert box!');
      return;
    }

    // ✅ Build items list for display
    const itemsList = selectedItems.map(item => 
      `${item.emoji || '🍰'} ${item.name} x${item.quantity}`
    ).join('\n');

    // ✅ Calculate total items count
    const totalItems = selectedItems.reduce((sum, i) => sum + i.quantity, 0);

    // ✅ Get correct box image based on size
    const boxImage = boxSizes[boxSize].image || '/images/cakes/box-medium.jpg';

    // ✅ Create box object with ALL details including correct image
    const box = {
      id: 'dessertbox_' + Date.now(),
      name: `${boxSizes[boxSize].label} Dessert Box`,
      price: totals.total,
      image: boxImage,
      quantity: 1,
      // ✅ Store all items for detailed display
      items: selectedItems.map(item => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        emoji: item.emoji || '🍰'
      })),
      // ✅ Store description for quick view
      description: `${selectedItems.length} items: ${selectedItems.map(i => i.name).join(', ')}`,
      // ✅ Store ALL customization details
      customization: {
        type: 'custom',
        size: boxSizes[boxSize].label,
        capacity: boxSizes[boxSize].capacity,
        totalItems: totalItems,
        items: selectedItems.map(i => ({
          name: i.name,
          quantity: i.quantity,
          price: i.price,
          emoji: i.emoji || '🍰'
        })),
        giftWrap: giftWrapOptions.find(w => w.id === giftWrap)?.label || 'None',
        message: message || 'No message',
        ribbonColor: ribbonColor,
        boxImage: boxImage
      }
    };

    console.log('📦 Adding dessert box to cart:', JSON.stringify(box, null, 2));

    addToCart(box);
    
    alert(`🎁 "${box.name}" added to cart!\n\n` +
      `📦 Items:\n${itemsList}\n` +
      `📦 Total Items: ${totalItems}\n` +
      `💝 Gift Wrap: ${box.customization.giftWrap}\n` +
      `💬 Message: ${box.customization.message}\n` +
      `💰 Total: Rs. ${box.price}`);
    navigate('/cart');
  };

  // ===== COUNT TOTAL ITEMS =====
  const getTotalItems = () => {
    return selectedItems.reduce((sum, item) => sum + item.quantity, 0);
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
          <h2 style={{ color: '#4a1a2a' }}>Loading Dessert Boxes...</h2>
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

      {/* ===== HERO SECTION ===== */}
      <div style={{
        textAlign: 'center',
        padding: '40px 20px 30px',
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
        }}>📦</div>
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '-30px',
          fontSize: '120px',
          opacity: 0.08
        }}>🎁</div>
        
        <h1 style={{
          fontSize: '38px',
          color: '#ffffff',
          fontWeight: 'bold',
          marginBottom: '8px',
          position: 'relative',
          zIndex: 1
        }}>
          📦 Build Your Dessert Box
        </h1>
        <p style={{
          fontSize: '16px',
          color: 'rgba(255,255,255,0.9)',
          maxWidth: '550px',
          margin: '0 auto',
          position: 'relative',
          zIndex: 1
        }}>
          Create your perfect dessert box by selecting your favorite treats, size, and customizations!
        </p>
        <button
          onClick={() => navigate('/products')}
          style={{
            marginTop: '12px',
            padding: '10px 25px',
            backgroundColor: 'rgba(255,255,255,0.15)',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.3)',
            borderRadius: '25px',
            fontSize: '14px',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            position: 'relative',
            zIndex: 1,
            backdropFilter: 'blur(10px)'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = 'rgba(255,255,255,0.25)';
            e.target.style.transform = 'scale(1.05)';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = 'rgba(255,255,255,0.15)';
            e.target.style.transform = 'scale(1)';
          }}
        >
          ← Browse All Products
        </button>
      </div>

      {/* ===== TAB SELECTION ===== */}
      <div style={{
        display: 'flex',
        gap: '12px',
        marginBottom: '25px',
        justifyContent: 'center'
      }}>
        <button
          onClick={() => setActiveTab('premade')}
          style={{
            padding: '12px 30px',
            backgroundColor: activeTab === 'premade' ? '#d81b60' : '#ffffff',
            color: activeTab === 'premade' ? '#ffffff' : '#4a1a2a',
            border: activeTab === 'premade' ? 'none' : '2px solid #fce4ec',
            borderRadius: '15px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: activeTab === 'premade' ? '0 4px 20px rgba(216,27,96,0.25)' : 'none'
          }}
        >
          🎁 Pre-Made Boxes
        </button>
        <button
          onClick={() => setActiveTab('build')}
          style={{
            padding: '12px 30px',
            backgroundColor: activeTab === 'build' ? '#d81b60' : '#ffffff',
            color: activeTab === 'build' ? '#ffffff' : '#4a1a2a',
            border: activeTab === 'build' ? 'none' : '2px solid #fce4ec',
            borderRadius: '15px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: activeTab === 'build' ? '0 4px 20px rgba(216,27,96,0.25)' : 'none'
          }}
        >
          🛠️ Build Your Own
        </button>
      </div>

      {/* ===== PRE-MADE BOXES TAB ===== */}
      {activeTab === 'premade' && (
        <div>
          <div style={{
            backgroundColor: '#ffffff',
            padding: '25px',
            borderRadius: '16px',
            border: '1px solid #fce4ec',
            marginBottom: '20px'
          }}>
            <h3 style={{
              fontSize: '20px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '5px'
            }}>
              🎁 Ready-to-Gift Dessert Boxes
            </h3>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Beautifully packed and ready to impress! Choose your perfect box.
            </p>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
              gap: '20px'
            }}>
              {preMadeBoxesData.map(box => (
                <div
                  key={box.id}
                  style={{
                    backgroundColor: '#fdf2f5',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    border: '1px solid #fce4ec',
                    transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
                    position: 'relative'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-8px)';
                    e.currentTarget.style.boxShadow = '0 12px 40px rgba(216,27,96,0.12)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <div style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
                    backgroundColor: box.color,
                    color: '#fff',
                    padding: '4px 12px',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: 'bold',
                    zIndex: 2,
                    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
                  }}>
                    {box.badge}
                  </div>

                  <img
                    src={box.image}
                    alt={box.name}
                    style={{
                      width: '100%',
                      height: '180px',
                      objectFit: 'cover',
                      backgroundColor: '#fdf2f5'
                    }}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://via.placeholder.com/400x180/fdf2f5/d81b60?text=🎁';
                    }}
                  />

                  <div style={{ padding: '18px' }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start'
                    }}>
                      <h4 style={{
                        fontSize: '17px',
                        color: '#4a1a2a',
                        fontWeight: 'bold',
                        marginBottom: '3px'
                      }}>
                        {box.name}
                      </h4>
                      <span style={{
                        fontSize: '11px',
                        backgroundColor: '#fce4ec',
                        padding: '2px 10px',
                        borderRadius: '10px',
                        color: '#d81b60',
                        fontWeight: '600'
                      }}>
                        {box.items} Items
                      </span>
                    </div>

                    <p style={{
                      fontSize: '13px',
                      color: '#5d3a4a',
                      marginBottom: '10px'
                    }}>
                      {box.description}
                    </p>

                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <div>
                        <span style={{
                          fontSize: '20px',
                          fontWeight: 'bold',
                          color: '#d81b60'
                        }}>
                          Rs. {box.price}
                        </span>
                        <span style={{
                          fontSize: '12px',
                          color: '#8a6d5a',
                          marginLeft: '8px'
                        }}>
                          / box
                        </span>
                      </div>
                      <button
                        onClick={() => addPreMadeBoxToCart(box)}
                        style={{
                          padding: '10px 22px',
                          backgroundColor: '#d81b60',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '12px',
                          fontSize: '14px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease',
                          boxShadow: '0 4px 15px rgba(216,27,96,0.2)'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.backgroundColor = '#ad1457';
                          e.target.style.transform = 'scale(1.05)';
                          e.target.style.boxShadow = '0 6px 25px rgba(216,27,96,0.3)';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.backgroundColor = '#d81b60';
                          e.target.style.transform = 'scale(1)';
                          e.target.style.boxShadow = '0 4px 15px rgba(216,27,96,0.2)';
                        }}
                      >
                        🛒 Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Stats */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '15px',
            padding: '20px',
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            border: '1px solid #fce4ec'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '28px' }}>🎁</div>
              <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#4a1a2a' }}>4 Box Sizes</div>
              <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Small to Premium</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '28px' }}>✨</div>
              <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#4a1a2a' }}>Gift Ready</div>
              <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Beautifully packed</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '28px' }}>🚚</div>
              <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#4a1a2a' }}>Free Delivery</div>
              <div style={{ fontSize: '12px', color: '#5d3a4a' }}>On all boxes</div>
            </div>
          </div>
        </div>
      )}

      {/* ===== BUILD YOUR OWN TAB ===== */}
      {activeTab === 'build' && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 320px',
          gap: '25px'
        }}>

          {/* ===== LEFT SIDE: Builder ===== */}
          <div>

            {/* Box Size Selection */}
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
                📏 Choose Your Box Size
              </h3>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                gap: '10px'
              }}>
                {Object.entries(boxSizes).map(([key, size]) => (
                  <button
                    key={key}
                    onClick={() => {
                      setBoxSize(key);
                      setSelectedItems([]);
                    }}
                    style={{
                      padding: '14px 10px',
                      backgroundColor: boxSize === key ? '#d81b60' : '#fdf2f5',
                      color: boxSize === key ? '#ffffff' : '#4a1a2a',
                      border: boxSize === key ? '2px solid #d81b60' : '1px solid #fce4ec',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      textAlign: 'center',
                      position: 'relative'
                    }}
                  >
                    <img
                      src={size.image}
                      alt={size.label}
                      style={{
                        width: '70px',
                        height: '50px',
                        objectFit: 'cover',
                        borderRadius: '8px',
                        margin: '0 auto 4px',
                        display: 'block',
                        border: boxSize === key ? '2px solid #fff' : '1px solid #fce4ec'
                      }}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://via.placeholder.com/70x50/fdf2f5/d81b60?text=' + size.emoji;
                      }}
                    />
                    <div style={{
                      fontSize: '14px',
                      fontWeight: 'bold'
                    }}>
                      {size.emoji} {size.label}
                    </div>
                    <div style={{
                      fontSize: '10px',
                      opacity: 0.8
                    }}>
                      {size.badge}
                    </div>
                    <div style={{
                      fontSize: '12px',
                      fontWeight: 'bold',
                      marginTop: '2px'
                    }}>
                      Rs. {size.basePrice}
                    </div>
                    {boxSize === key && (
                      <div style={{
                        position: 'absolute',
                        top: '-8px',
                        right: '-8px',
                        backgroundColor: '#d81b60',
                        color: '#fff',
                        borderRadius: '50%',
                        width: '24px',
                        height: '24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '12px',
                        fontWeight: 'bold'
                      }}>
                        ✓
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Dessert Selection */}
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
                  🍪 Add Your Favorites
                </h3>
                <span style={{
                  fontSize: '14px',
                  color: '#5d3a4a',
                  backgroundColor: '#fdf2f5',
                  padding: '4px 14px',
                  borderRadius: '20px',
                  border: '1px solid #fce4ec'
                }}>
                  {usedSlots} / {maxSlots} slots used
                </span>
              </div>

              {/* Search & Filter */}
              <div style={{
                display: 'flex',
                gap: '10px',
                marginBottom: '12px',
                flexWrap: 'wrap'
              }}>
                <input
                  type="text"
                  placeholder="🔍 Search desserts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '10px 16px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    backgroundColor: '#fdf2f5',
                    outline: 'none',
                    color: '#4a1a2a',
                    minWidth: '150px',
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

              {/* Category Filter */}
              <div style={{
                display: 'flex',
                gap: '6px',
                flexWrap: 'wrap',
                marginBottom: '14px'
              }}>
                {categories.map(cat => (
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
                    {cat}
                  </button>
                ))}
              </div>

              {/* Desserts Grid */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
                gap: '10px',
                maxHeight: '400px',
                overflowY: 'auto',
                paddingRight: '5px'
              }}>
                {filteredDesserts.map(dessert => {
                  const inBox = selectedItems.find(i => i.id === dessert.id);
                  const quantity = inBox?.quantity || 0;
                  const isFull = usedSlots >= maxSlots;

                  return (
                    <div
                      key={dessert.id}
                      style={{
                        backgroundColor: inBox ? '#fce4ec' : '#fdf2f5',
                        border: inBox ? '2px solid #d81b60' : '1px solid #fce4ec',
                        borderRadius: '12px',
                        padding: '12px 8px',
                        textAlign: 'center',
                        transition: 'all 0.3s ease',
                        position: 'relative'
                      }}
                    >
                      <img
                        src={dessert.image}
                        alt={dessert.name}
                        style={{
                          width: '50px',
                          height: '50px',
                          borderRadius: '50%',
                          objectFit: 'cover',
                          margin: '0 auto 4px',
                          border: '2px solid #fce4ec'
                        }}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://via.placeholder.com/50x50/fdf2f5/d81b60?text=' + dessert.emoji;
                        }}
                      />
                      <div style={{
                        fontSize: '11px',
                        fontWeight: '600',
                        color: '#4a1a2a',
                        lineHeight: '1.2'
                      }}>
                        {dessert.name}
                      </div>
                      <div style={{
                        fontSize: '11px',
                        color: '#d81b60',
                        fontWeight: 'bold'
                      }}>
                        Rs. {dessert.price}
                      </div>
                      <div style={{
                        fontSize: '9px',
                        color: '#8a6d5a'
                      }}>
                        {dessert.unit}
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
                            onClick={() => updateItemQuantity(dessert.id, -1)}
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
                            minWidth: '18px',
                            textAlign: 'center'
                          }}>
                            {quantity}
                          </span>
                          <button
                            onClick={() => updateItemQuantity(dessert.id, 1)}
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
                          onClick={() => updateItemQuantity(dessert.id, 1)}
                          disabled={isFull}
                          style={{
                            marginTop: '5px',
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

              {filteredDesserts.length === 0 && (
                <div style={{
                  textAlign: 'center',
                  padding: '30px',
                  color: '#5d3a4a',
                  fontSize: '14px'
                }}>
                  <div style={{ fontSize: '40px' }}>🔍</div>
                  No desserts found matching your search
                </div>
              )}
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
                🎨 Customize Your Box
              </h3>

              {/* Gift Wrap */}
              <div style={{ marginBottom: '14px' }}>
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
                  {giftWrapOptions.map(opt => (
                    <button
                      key={opt.id}
                      onClick={() => setGiftWrap(opt.id)}
                      style={{
                        padding: '6px 14px',
                        backgroundColor: giftWrap === opt.id ? '#d81b60' : '#fdf2f5',
                        color: giftWrap === opt.id ? '#ffffff' : '#4a1a2a',
                        border: giftWrap === opt.id ? 'none' : '1px solid #fce4ec',
                        borderRadius: '15px',
                        fontSize: '12px',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      {opt.emoji} {opt.label} (+Rs.{opt.price})
                    </button>
                  ))}
                </div>
              </div>

              {/* Ribbon Color */}
              <div style={{ marginBottom: '14px' }}>
                <label style={{
                  fontSize: '13px',
                  color: '#4a1a2a',
                  fontWeight: '600',
                  display: 'block',
                  marginBottom: '6px'
                }}>
                  🎗️ Ribbon Color
                </label>
                <div style={{
                  display: 'flex',
                  gap: '8px',
                  flexWrap: 'wrap'
                }}>
                  {ribbonColors.map(color => (
                    <button
                      key={color}
                      onClick={() => setRibbonColor(color)}
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: color,
                        border: ribbonColor === color ? '3px solid #d81b60' : '2px solid #fce4ec',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        boxShadow: ribbonColor === color ? '0 0 15px rgba(216,27,96,0.3)' : 'none'
                      }}
                    />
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
                onClick={clearBox}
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
                🗑️ Clear Box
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
                  e.target.style.boxShadow = '0 6px 30px rgba(216,27,96,0.35)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = '#d81b60';
                  e.target.style.transform = 'scale(1)';
                  e.target.style.boxShadow = '0 4px 20px rgba(216,27,96,0.25)';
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
                📋 Box Summary
              </h3>

              {/* Box Preview */}
              <div style={{
                backgroundColor: '#fdf2f5',
                borderRadius: '12px',
                padding: '15px',
                textAlign: 'center',
                marginBottom: '15px',
                border: '1px solid #fce4ec'
              }}>
                <img
                  src={boxSizes[boxSize].image}
                  alt={boxSizes[boxSize].label}
                  style={{
                    width: '80px',
                    height: '55px',
                    objectFit: 'cover',
                    borderRadius: '8px',
                    margin: '0 auto 6px',
                    display: 'block'
                  }}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://via.placeholder.com/80x55/fdf2f5/d81b60?text=🎁';
                  }}
                />
                <div style={{
                  fontSize: '16px',
                  fontWeight: 'bold',
                  color: '#4a1a2a'
                }}>
                  {boxSizes[boxSize].label} Dessert Box
                </div>
                <div style={{
                  fontSize: '12px',
                  color: '#5d3a4a'
                }}>
                  {boxSizes[boxSize].description}
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '15px',
                  marginTop: '6px',
                  fontSize: '12px',
                  color: '#5d3a4a'
                }}>
                  <span>📐 {boxSizes[boxSize].dimensions}</span>
                  <span>📦 {maxSlots} items max</span>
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
                    padding: '25px',
                    color: '#5d3a4a',
                    fontSize: '13px'
                  }}>
                    <div style={{ fontSize: '40px' }}>🍪</div>
                    <div>No items selected yet</div>
                    <div style={{ fontSize: '11px', marginTop: '4px' }}>
                      Start adding your favorites!
                    </div>
                  </div>
                ) : (
                  selectedItems.map(item => (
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
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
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
                            fontSize: '14px',
                            padding: '0 4px'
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
                  <span>Box Base</span>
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
                  padding: '12px 0',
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
                  padding: '10px',
                  borderRadius: '8px',
                  textAlign: 'center',
                  border: '1px solid #fce4ec'
                }}>
                  <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Items Added</div>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#4a1a2a' }}>
                    {getTotalItems()}
                  </div>
                </div>
                <div style={{
                  backgroundColor: '#fdf2f5',
                  padding: '10px',
                  borderRadius: '8px',
                  textAlign: 'center',
                  border: '1px solid #fce4ec'
                }}>
                  <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Slots Left</div>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#d81b60' }}>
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
                  <div style={{ fontSize: '22px' }}>🚚</div>
                  <div style={{ fontSize: '10px', color: '#5d3a4a' }}>Free Delivery</div>
                </div>
                <div>
                  <div style={{ fontSize: '22px' }}>💎</div>
                  <div style={{ fontSize: '10px', color: '#5d3a4a' }}>Premium Quality</div>
                </div>
                <div>
                  <div style={{ fontSize: '22px' }}>🎁</div>
                  <div style={{ fontSize: '10px', color: '#5d3a4a' }}>Gift Ready</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DessertBox;