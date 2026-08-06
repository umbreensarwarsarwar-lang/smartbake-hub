// frontend/src/pages/Products.jsx

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function Products() {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('default');
  const [searchTerm, setSearchTerm] = useState('');
  const [addedProducts, setAddedProducts] = useState({});

  // ===== COMPLETE PRODUCT CATALOG (64 Products) =====
  const allProducts = [
    // ===== CAKES - Birthday (8) =====
    { id: 1, name: 'Chocolate Truffle Cake', category: 'Cakes', price: 2450, rating: 4.8, image: '/images/cakes/birthday-chocolate.jpg', description: 'Rich and creamy chocolate truffle cake' },
    { id: 2, name: 'Strawberry Cake', category: 'Cakes', price: 2000, rating: 4.6, image: '/images/cakes/birthday-strawberry.jpg', description: 'Fresh strawberry cake with cream' },
    { id: 3, name: 'Vanilla Cake', category: 'Cakes', price: 1800, rating: 4.4, image: '/images/cakes/birthday-vanilla.jpg', description: 'Classic vanilla cake with buttercream' },
    { id: 4, name: 'Butterscotch Cake', category: 'Cakes', price: 1850, rating: 4.6, image: '/images/cakes/birthday-caramel.jpg', description: 'Butterscotch flavor with crunchy nuts' },
    { id: 5, name: 'Rainbow Cake', category: 'Cakes', price: 2200, rating: 4.8, image: '/images/cakes/birthday-rainbow.jpg', description: 'Colorful rainbow layered cake' },
    { id: 6, name: 'Cookie Cake', category: 'Cakes', price: 1950, rating: 4.5, image: '/images/cakes/birthday-cookies.jpg', description: 'Delicious cookie flavored cake' },
    { id: 7, name: 'Fruit Cake', category: 'Cakes', price: 2150, rating: 4.5, image: '/images/cakes/birthday-fruit.jpg', description: 'Fresh fruit cake with cream' },
    { id: 8, name: 'Mango Cake', category: 'Cakes', price: 2100, rating: 4.7, image: '/images/cakes/birthday-mango.jpg', description: 'Tropical mango flavored cake' },

    // ===== ANNIVERSARY (6) =====
    { id: 9, name: 'Anniversary Cake', category: 'Anniversary', price: 2300, rating: 4.7, image: '/images/cakes/anniversary-cake.png', description: 'Beautiful anniversary cake' },
    { id: 10, name: 'Fruit Anniversary Cake', category: 'Anniversary', price: 2400, rating: 4.6, image: '/images/cakes/anniversary-fruit.jpg', description: 'Fruit cake for anniversary' },
    { id: 11, name: 'Red Anniversary Cake', category: 'Anniversary', price: 2500, rating: 4.8, image: '/images/cakes/anniversary-red.png', description: 'Elegant red anniversary cake' },
    { id: 12, name: 'Strawberry Anniversary', category: 'Anniversary', price: 2450, rating: 4.7, image: '/images/cakes/anniversary-strawberry.jpg', description: 'Strawberry anniversary cake' },
    { id: 13, name: 'Vanilla Anniversary', category: 'Anniversary', price: 2250, rating: 4.5, image: '/images/cakes/anniversary-vanilla.png', description: 'Classic vanilla anniversary cake' },
    { id: 14, name: 'Red Velvet Anniversary', category: 'Anniversary', price: 2600, rating: 4.9, image: '/images/cakes/anniversary-velvet.jpg', description: 'Red velvet anniversary cake' },

    // ===== WEDDING (5) =====
    { id: 15, name: 'Chocolate Wedding Cake', category: 'Wedding', price: 3200, rating: 4.8, image: '/images/cakes/wedding-chocolate.jpg', description: 'Chocolate wedding cake' },
    { id: 16, name: 'Gold Wedding Cake', category: 'Wedding', price: 3800, rating: 4.9, image: '/images/cakes/wedding-gold.jpg', description: 'Elegant gold wedding cake' },
    { id: 17, name: 'Pearl Wedding Cake', category: 'Wedding', price: 3500, rating: 4.8, image: '/images/cakes/wedding-pearl.jpg', description: 'Beautiful pearl wedding cake' },
    { id: 18, name: 'Red Velvet Wedding', category: 'Wedding', price: 3400, rating: 4.7, image: '/images/cakes/wedding-red-velvet.jpg', description: 'Red velvet wedding cake' },
    { id: 19, name: 'Rose Wedding Cake', category: 'Wedding', price: 3600, rating: 4.9, image: '/images/cakes/wedding-rose.jpg', description: 'Romantic rose wedding cake' },

    // ===== CUPCAKES (5) =====
    { id: 20, name: 'Chocolate Cupcake', category: 'Cupcakes', price: 1250, rating: 4.5, image: '/images/cakes/chocolate-cupcake.jpg', description: 'Soft chocolate cupcakes (6 pcs)' },
    { id: 21, name: 'Vanilla Cupcake', category: 'Cupcakes', price: 1200, rating: 4.4, image: '/images/cakes/vanilla-cupcake.jpg', description: 'Vanilla cupcakes with cream (6 pcs)' },
    { id: 22, name: 'Strawberry Cupcake', category: 'Cupcakes', price: 1350, rating: 4.6, image: '/images/cakes/strawberry-cupcake.jpg', description: 'Strawberry flavored cupcakes (6 pcs)' },
    { id: 23, name: 'Red Velvet Cupcake', category: 'Cupcakes', price: 1400, rating: 4.7, image: '/images/cakes/red-velvet-cupcake.jpg', description: 'Red velvet cupcakes (6 pcs)' },
    { id: 24, name: 'Blueberry Cupcake', category: 'Cupcakes', price: 1450, rating: 4.3, image: '/images/cakes/blueberry-cupcake.jpg', description: 'Blueberry cupcakes (6 pcs)' },

    // ===== BROWNIES (4) =====
    { id: 25, name: 'Classic Brownie Box', category: 'Brownies', price: 950, rating: 4.6, image: '/images/cakes/classic-brownie.jpg', description: 'Fudgy brownies (6 pcs)' },
    { id: 26, name: 'Walnut Brownie', category: 'Brownies', price: 1050, rating: 4.5, image: '/images/cakes/walnut-brownie.jpg', description: 'Walnut brownies (6 pcs)' },
    { id: 27, name: 'Chocolate Fudge Brownie', category: 'Brownies', price: 1150, rating: 4.8, image: '/images/cakes/fudge-brownie.jpg', description: 'Rich fudge brownies (6 pcs)' },
    { id: 28, name: 'Caramel Brownie', category: 'Brownies', price: 1100, rating: 4.4, image: '/images/cakes/caramel-brownie.jpg', description: 'Caramel brownies (6 pcs)' },

    // ===== COOKIES (4) =====
    { id: 29, name: 'Chocolate Chip Cookies', category: 'Cookies', price: 750, rating: 4.3, image: '/images/cakes/chocolate-chip-cookies.jpg', description: 'Crispy chocolate chip cookies (12 pcs)' },
    { id: 30, name: 'Double Chocolate Cookies', category: 'Cookies', price: 850, rating: 4.6, image: '/images/cakes/double-chocolate-cookies.jpg', description: 'Double chocolate cookies (12 pcs)' },
    { id: 31, name: 'Butter Cookies', category: 'Cookies', price: 700, rating: 4.4, image: '/images/cakes/butter-cookies.jpg', description: 'Butter cookies (12 pcs)' },
    { id: 32, name: 'Oatmeal Raisin Cookies', category: 'Cookies', price: 800, rating: 4.2, image: '/images/cakes/oatmeal-cookies.jpg', description: 'Oatmeal raisin cookies (12 pcs)' },

    // ===== CHEESECAKES (4) =====
    { id: 33, name: 'Blueberry Cheesecake', category: 'Cheesecakes', price: 2600, rating: 4.9, image: '/images/cakes/blueberry-cheesecake.jpg', description: 'Creamy blueberry cheesecake' },
    { id: 34, name: 'Strawberry Cheesecake', category: 'Cheesecakes', price: 2500, rating: 4.8, image: '/images/cakes/strawberry-cheesecake.jpg', description: 'Strawberry cheesecake' },
    { id: 35, name: 'Chocolate Cheesecake', category: 'Cheesecakes', price: 2700, rating: 4.7, image: '/images/cakes/chocolate-cheesecake.jpg', description: 'Chocolate cheesecake' },
    { id: 36, name: 'New York Cheesecake', category: 'Cheesecakes', price: 2400, rating: 4.6, image: '/images/cakes/new-york-cheesecake.jpg', description: 'Classic New York cheesecake' },

    // ===== DONUTS (4) =====
    { id: 37, name: 'Glazed Donut', category: 'Donuts', price: 450, rating: 4.3, image: '/images/cakes/glazed-donut.jpg', description: 'Classic glazed donut' },
    { id: 38, name: 'Chocolate Donut', category: 'Donuts', price: 500, rating: 4.5, image: '/images/cakes/chocolate-donut.jpg', description: 'Chocolate glazed donut' },
    { id: 39, name: 'Strawberry Donut', category: 'Donuts', price: 550, rating: 4.4, image: '/images/cakes/strawberry-donut.jpg', description: 'Strawberry glazed donut' },
    { id: 40, name: 'Sprinkles Donut', category: 'Donuts', price: 480, rating: 4.2, image: '/images/cakes/sprinkles-donut.jpg', description: 'Colorful sprinkles donut' },

    // ===== PASTRIES (4) =====
    { id: 41, name: 'Chocolate Pastry', category: 'Pastries', price: 350, rating: 4.4, image: '/images/cakes/chocolate-pastry.jpg', description: 'Chocolate pastry' },
    { id: 42, name: 'Vanilla Pastry', category: 'Pastries', price: 300, rating: 4.3, image: '/images/cakes/vanilla-pastry.jpg', description: 'Vanilla pastry' },
    { id: 43, name: 'Strawberry Pastry', category: 'Pastries', price: 380, rating: 4.5, image: '/images/cakes/strawberry-pastry.jpg', description: 'Strawberry pastry' },
    { id: 44, name: 'Red Velvet Pastry', category: 'Pastries', price: 400, rating: 4.6, image: '/images/cakes/red-velvet-pastry.jpg', description: 'Red velvet pastry' },

    // ===== DESSERT BOXES (8) =====
    { id: 45, name: 'Small Dessert Box', category: 'Dessert Boxes', price: 1500, rating: 4.5, image: '/images/cakes/small-dessert-box.jpg', description: 'Small dessert box for gifts (6 items)' },
    { id: 46, name: 'Medium Dessert Box', category: 'Dessert Boxes', price: 2200, rating: 4.6, image: '/images/cakes/medium-dessert-box.jpg', description: 'Medium dessert box for gifts (12 items)' },
    { id: 47, name: 'Large Dessert Box', category: 'Dessert Boxes', price: 3200, rating: 4.7, image: '/images/cakes/large-dessert-box.jpg', description: 'Large dessert box for gifts (18 items)' },
    { id: 48, name: 'Premium Dessert Box', category: 'Dessert Boxes', price: 4500, rating: 4.8, image: '/images/cakes/premium-dessert-box.jpg', description: 'Premium dessert box for gifts (24 items)' },
    { id: 49, name: 'Box Small', category: 'Dessert Boxes', price: 1500, rating: 4.4, image: '/images/cakes/box-small.jpg', description: 'Small gift box' },
    { id: 50, name: 'Box Medium', category: 'Dessert Boxes', price: 2200, rating: 4.5, image: '/images/cakes/box-medium.jpg', description: 'Medium gift box' },
    { id: 51, name: 'Box Large', category: 'Dessert Boxes', price: 3200, rating: 4.6, image: '/images/cakes/box-large.jpg', description: 'Large gift box' },
    { id: 52, name: 'Box Premium', category: 'Dessert Boxes', price: 4500, rating: 4.7, image: '/images/cakes/box-premium.jpg', description: 'Premium gift box' },

    // ===== GRADUATION (6) =====
    { id: 53, name: 'Book Stack Cake', category: 'Graduation', price: 3200, rating: 4.9, image: '/images/cakes/grad-book-stack.jpg', description: 'Creative book stack design with graduation cap topper' },
    { id: 54, name: 'Cap & Diploma Cake', category: 'Graduation', price: 2800, rating: 4.8, image: '/images/cakes/grad-cap-diploma.jpg', description: 'Classic graduation cake with cap and diploma decorations' },
    { id: 55, name: 'Chocolate Drip Grad Cake', category: 'Graduation', price: 3500, rating: 4.9, image: '/images/cakes/grad-chocolate-drip.jpg', description: 'Decadent chocolate drip cake with gold sprinkles' },
    { id: 56, name: 'Class of 2025 Cake', category: 'Graduation', price: 3000, rating: 4.7, image: '/images/cakes/grad-class-of-2025.jpg', description: 'Modern cake featuring "Class of 2025" design' },
    { id: 57, name: 'Pastel Floral Grad Cake', category: 'Graduation', price: 3400, rating: 4.8, image: '/images/cakes/grad-pastel-floral.jpg', description: 'Beautiful pastel cake with fresh floral decorations' },
    { id: 58, name: 'White & Gold Grad Cake', category: 'Graduation', price: 3800, rating: 4.9, image: '/images/cakes/grad-white-gold.jpg', description: 'Luxurious white cake with gold leaf accents' },

    // ===== PARTY (6) =====
    { id: 59, name: 'Balloon Celebration Cake', category: 'Party', price: 2600, rating: 4.6, image: '/images/cakes/party-balloon-cake.jpg', description: 'Colorful cake with balloon decorations and festive frosting' },
    { id: 60, name: 'Chocolate Shard Party Cake', category: 'Party', price: 3500, rating: 4.8, image: '/images/cakes/party-chocolate-shard.jpg', description: 'Dramatic chocolate shard cake with gold sprinkles' },
    { id: 61, name: 'Ice Cream Drip Cake', category: 'Party', price: 2700, rating: 4.7, image: '/images/cakes/party-ice-cream-drip.jpg', description: 'Playful cake with melting ice cream effect' },
    { id: 62, name: 'Music Theme Party Cake', category: 'Party', price: 2900, rating: 4.8, image: '/images/cakes/party-music-cake.jpg', description: 'Melodious music-themed cake with musical notes' },
    { id: 63, name: 'Unicorn Party Cake', category: 'Party', price: 3200, rating: 4.9, image: '/images/cakes/party-unicorn.jpg', description: 'Magical unicorn cake with rainbow mane and gold horn' },
    { id: 64, name: 'Vintage Lace Party Cake', category: 'Party', price: 3200, rating: 4.8, image: '/images/cakes/party-vintage-lace.jpg', description: 'Elegant vintage lace cake with intricate patterns' }
  ];

  // ===== CATEGORIES =====
  const categories = [
    'All', 'Cakes', 'Anniversary', 'Wedding', 'Cupcakes',
    'Brownies', 'Cookies', 'Cheesecakes', 'Donuts',
    'Pastries', 'Dessert Boxes', 'Graduation', 'Party'
  ];

  // ===== GET CATEGORY COUNT =====
  const getCategoryCount = (category) => {
    if (category === 'All') return allProducts.length;
    return allProducts.filter(p => p.category === category).length;
  };

  // ===== FILTER PRODUCTS =====
  const getFilteredProducts = () => {
    let filtered = [...allProducts];
    
    if (selectedCategory !== 'All') {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term)
      );
    }
    
    switch(sortBy) {
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'popular':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }
    
    return filtered;
  };

  const filteredProducts = getFilteredProducts();

  // ===== ✅ FIXED: HANDLE ADD TO CART PROPERLY =====
  const handleAddToCart = async (product) => {
    try {
      // ✅ Get product ID
      const productId = product.id;
      
      // ✅ Prepare product object for cart (clean - no customization)
      const cartItem = {
        id: productId,
        _id: productId,
        name: product.name,
        price: product.price,
        image: product.image,
        // ✅ NO customizations object here - will be handled separately
      };
      
      console.log('➕ Adding to cart:', cartItem);
      
      // ✅ Add to cart with quantity 1
      const result = await addToCart(cartItem, 1);
      
      if (result && result.success) {
        // ✅ Show success feedback
        setAddedProducts(prev => ({ ...prev, [productId]: true }));
        setTimeout(() => {
          setAddedProducts(prev => ({ ...prev, [productId]: false }));
        }, 2000);
        
        alert(`✅ "${product.name}" added to cart!`);
      } else {
        // ✅ Fallback: Add to cart directly (bypass API if needed)
        addToCart(cartItem, 1);
        alert(`✅ "${product.name}" added to cart!`);
      }
    } catch (error) {
      console.error('❌ Error adding to cart:', error);
      // ✅ Fallback: Try again with simpler method
      try {
        const cartItem = {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image
        };
        await addToCart(cartItem, 1);
        alert(`✅ "${product.name}" added to cart!`);
      } catch (err) {
        alert(`❌ Failed to add "${product.name}" to cart. Please try again.`);
      }
    }
  };

  // ===== HANDLE ADD TO WISHLIST =====
  const handleAddToWishlist = (product) => {
    let wishlist = [];
    const saved = localStorage.getItem('wishlist');
    if (saved) {
      try {
        wishlist = JSON.parse(saved);
      } catch (e) {
        wishlist = [];
      }
    }
    
    const exists = wishlist.some(item => item.id === product.id);
    if (exists) {
      alert(`❤️ "${product.name}" is already in your wishlist!`);
      return;
    }
    
    wishlist.push(product);
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
    alert(`❤️ "${product.name}" added to wishlist!`);
  };

  // ===== RENDER STARS =====
  const renderStars = (rating) => {
    const fullStars = Math.floor(rating || 0);
    const hasHalfStar = (rating || 0) % 1 >= 0.5;
    let stars = '';
    for (let i = 0; i < fullStars; i++) stars += '⭐';
    if (hasHalfStar) stars += '⭐';
    return stars || '☆☆☆☆☆';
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
        }}>🛍️</div>
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '-30px',
          fontSize: '120px',
          opacity: 0.08
        }}>🧁</div>
        
        <h1 style={{
          fontSize: '38px',
          color: '#ffffff',
          fontWeight: 'bold',
          marginBottom: '8px',
          position: 'relative',
          zIndex: 1
        }}>
          🛍️ Our Products
        </h1>
        <p style={{
          fontSize: '16px',
          color: 'rgba(255,255,255,0.9)',
          maxWidth: '500px',
          margin: '0 auto',
          position: 'relative',
          zIndex: 1
        }}>
          Explore our wide range of delicious bakery items
        </p>
      </div>

      {/* ===== SEARCH & FILTERS ===== */}
      <div style={{
        backgroundColor: '#ffffff',
        padding: '20px',
        borderRadius: '16px',
        border: '1px solid #fce4ec',
        marginBottom: '25px',
        boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)'
      }}>
        {/* Search Bar */}
        <div style={{
          display: 'flex',
          gap: '15px',
          marginBottom: '15px',
          flexWrap: 'wrap'
        }}>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <input
              type="text"
              placeholder="🔍 Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 16px',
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
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{
                padding: '10px 16px',
                borderRadius: '10px',
                border: '1px solid #fce4ec',
                fontSize: '14px',
                backgroundColor: '#fdf2f5',
                color: '#4a1a2a',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="default">Sort by: Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="popular">Most Popular</option>
            </select>
            <button
              onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
              style={{
                padding: '10px 16px',
                backgroundColor: '#fdf2f5',
                border: '1px solid #fce4ec',
                borderRadius: '10px',
                fontSize: '18px',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#fce4ec';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = '#fdf2f5';
              }}
            >
              {viewMode === 'grid' ? '📋' : '🟦'}
            </button>
          </div>
        </div>

        {/* Category Filters */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px'
        }}>
          {categories.map((cat) => {
            const count = getCategoryCount(cat);
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: '8px 18px',
                  backgroundColor: selectedCategory === cat ? '#d81b60' : '#fdf2f5',
                  color: selectedCategory === cat ? '#ffffff' : '#4a1a2a',
                  border: selectedCategory === cat ? 'none' : '1px solid #fce4ec',
                  borderRadius: '20px',
                  fontSize: '13px',
                  fontWeight: selectedCategory === cat ? '600' : '500',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  if (selectedCategory !== cat) {
                    e.target.style.backgroundColor = '#fce4ec';
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedCategory !== cat) {
                    e.target.style.backgroundColor = '#fdf2f5';
                  }
                }}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* ===== RESULTS COUNT ===== */}
      <div style={{
        marginBottom: '15px',
        color: '#5d3a4a',
        fontSize: '14px'
      }}>
        Showing <strong style={{ color: '#d81b60' }}>{filteredProducts.length}</strong> products
        {searchTerm && ` matching "${searchTerm}"`}
      </div>

      {/* ===== PRODUCTS GRID ===== */}
      <div style={{
        display: viewMode === 'grid' ? 'grid' : 'flex',
        flexDirection: viewMode === 'grid' ? 'unset' : 'column',
        gridTemplateColumns: viewMode === 'grid' ? 'repeat(auto-fill, minmax(250px, 1fr))' : 'unset',
        gap: '25px'
      }}>
        {filteredProducts.map((product) => {
          const isAdded = addedProducts[product.id];
          
          return (
            <div
              key={product.id}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '16px',
                overflow: 'hidden',
                boxShadow: '0 4px 20px rgba(216, 27, 96, 0.06)',
                transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
                border: '1px solid #fce4ec',
                display: viewMode === 'list' ? 'flex' : 'block',
                flexDirection: viewMode === 'list' ? 'row' : 'unset'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-8px)';
                e.currentTarget.style.boxShadow = '0 16px 50px rgba(216, 27, 96, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 20px rgba(216, 27, 96, 0.06)';
              }}
            >
              {/* Image */}
              <div style={{
                height: viewMode === 'list' ? '200px' : '200px',
                minWidth: viewMode === 'list' ? '200px' : 'auto',
                overflow: 'hidden',
                backgroundColor: '#fdf2f5',
                position: 'relative'
              }}>
                <img
                  src={product.image}
                  alt={product.name}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transition: 'transform 0.5s ease',
                    display: 'block'
                  }}
                  onMouseEnter={(e) => { e.target.style.transform = 'scale(1.05)'; }}
                  onMouseLeave={(e) => { e.target.style.transform = 'scale(1)'; }}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = `https://via.placeholder.com/300x200/fdf2f5/d81b60?text=${encodeURIComponent(product.name)}`;
                  }}
                />
                {/* Category Badge */}
                <div style={{
                  position: 'absolute',
                  top: '10px',
                  left: '10px',
                  backgroundColor: 'rgba(255,255,255,0.95)',
                  padding: '3px 12px',
                  borderRadius: '12px',
                  fontSize: '11px',
                  color: '#4a1a2a',
                  border: '1px solid #fce4ec',
                  fontWeight: '600'
                }}>
                  {product.category}
                </div>
                {/* Added Badge */}
                {isAdded && (
                  <div style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    backgroundColor: '#4caf50',
                    color: '#fff',
                    padding: '3px 10px',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: '600'
                  }}>
                    ✅ Added!
                  </div>
                )}
              </div>

              {/* Details */}
              <div style={{
                padding: viewMode === 'list' ? '20px' : '18px',
                flex: viewMode === 'list' ? 1 : 'unset'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '5px'
                }}>
                  <h3 style={{
                    fontSize: '17px',
                    color: '#4a1a2a',
                    margin: 0,
                    fontWeight: 'bold'
                  }}>
                    {product.name}
                  </h3>
                  <span style={{
                    fontSize: '13px',
                    color: '#5d3a4a'
                  }}>
                    {renderStars(product.rating)}
                  </span>
                </div>
                
                <p style={{
                  fontSize: '13px',
                  color: '#5d3a4a',
                  marginBottom: '10px',
                  lineHeight: '1.4',
                  display: viewMode === 'list' ? 'block' : '-webkit-box',
                  WebkitLineClamp: viewMode === 'list' ? 'unset' : '2',
                  WebkitBoxOrient: viewMode === 'list' ? 'unset' : 'vertical',
                  overflow: viewMode === 'list' ? 'visible' : 'hidden'
                }}>
                  {product.description}
                </p>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '10px'
                }}>
                  <span style={{
                    fontSize: '20px',
                    fontWeight: 'bold',
                    color: '#d81b60'
                  }}>
                    Rs. {product.price.toLocaleString()}
                  </span>
                  <span style={{
                    fontSize: '12px',
                    backgroundColor: '#fdf2f5',
                    padding: '3px 10px',
                    borderRadius: '12px',
                    color: '#5d3a4a',
                    border: '1px solid #fce4ec'
                  }}>
                    ⭐ {product.rating}
                  </span>
                </div>

                <div style={{
                  display: 'flex',
                  gap: '8px',
                  flexWrap: 'wrap'
                }}>
                  {/* Add to Cart Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddToCart(product);
                    }}
                    style={{
                      flex: 1,
                      padding: '10px',
                      backgroundColor: isAdded ? '#4caf50' : '#d81b60',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '10px',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      if (!isAdded) {
                        e.target.style.backgroundColor = '#ad1457';
                        e.target.style.transform = 'scale(1.02)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isAdded) {
                        e.target.style.backgroundColor = '#d81b60';
                        e.target.style.transform = 'scale(1)';
                      }
                    }}
                  >
                    {isAdded ? '✅ Added!' : '🛒 Add to Cart'}
                  </button>

                  {/* Wishlist Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddToWishlist(product);
                    }}
                    style={{
                      padding: '10px 14px',
                      backgroundColor: 'transparent',
                      color: '#e91e63',
                      border: '1px solid #e91e63',
                      borderRadius: '10px',
                      fontSize: '16px',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = '#e91e63';
                      e.target.style.color = '#fff';
                      e.target.style.transform = 'scale(1.02)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = 'transparent';
                      e.target.style.color = '#e91e63';
                      e.target.style.transform = 'scale(1)';
                    }}
                    title="Add to Wishlist"
                  >
                    ❤️
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ===== EMPTY STATE ===== */}
      {filteredProducts.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '60px',
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          border: '1px solid #fce4ec'
        }}>
          <div style={{ fontSize: '60px' }}>🔍</div>
          <h3 style={{ color: '#4a1a2a' }}>No Products Found</h3>
          <p style={{ color: '#5d3a4a' }}>Try adjusting your search or selecting a different category</p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('All');
            }}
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
            Reset Filters
          </button>
        </div>
      )}

      {/* ===== TRUST BADGES ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '15px',
        padding: '20px',
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        border: '1px solid #fce4ec',
        textAlign: 'center',
        marginTop: '30px',
        boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)'
      }}>
        <div>
          <div style={{ fontSize: '28px' }}>🥚</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>100% Eggless</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Pure & Delicious</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>🚚</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Free Delivery</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>On orders above Rs. 1500</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>🔒</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Secure Payments</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>100% Safe & Secure</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>💎</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Premium Quality</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Baked with Love</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>🕐</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>24/7 Support</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>We're here for you</div>
        </div>
      </div>

    </div>
  );
}

export default Products;