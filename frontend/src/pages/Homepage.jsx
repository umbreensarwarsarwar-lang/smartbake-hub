// frontend/src/pages/Homepage.jsx

import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import API from '../services/api';
import { motion } from 'framer-motion';

// ===== SPRINKLE TEXT COMPONENT =====
const SprinkleText = ({ text, className = '', tag: Tag = 'h2' }) => {
  const letters = text.split('');
  
  return (
    <Tag className={`sprinkle-text ${className}`}>
      {letters.map((letter, index) => (
        <motion.span
          key={index}
          className="sprinkle-letter-global"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.04, duration: 0.3 }}
          style={{ display: 'inline-block' }}
        >
          {letter}
        </motion.span>
      ))}
    </Tag>
  );
};

// ===== SCALLOP DIVIDER =====
function ScallopDivider({ flip = false, color = '#FBF3EC' }) {
  return (
    <div className={`scallop-divider ${flip ? 'flip' : ''}`}>
      <svg viewBox="0 0 1200 40" preserveAspectRatio="none">
        <path
          d="M0,40 L0,20 C25,0 75,0 100,20 C125,40 175,40 200,20 C225,0 275,0 300,20 C325,40 375,40 400,20 C425,0 475,0 500,20 C525,40 575,40 600,20 C625,0 675,0 700,20 C725,40 775,40 800,20 C825,0 875,0 900,20 C925,40 975,40 1000,20 C1025,0 1075,0 1100,20 C1125,40 1175,40 1200,20 L1200,40 Z"
          fill={color}
        />
      </svg>
    </div>
  );
}

function Homepage() {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  // ===== STATE =====
  const [loading, setLoading] = useState(true);
  const [popularCakes, setPopularCakes] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [stats, setStats] = useState({
    totalProducts: 0,
    happyCustomers: 0,
    totalOrders: 0
  });
  const [addedToCart, setAddedToCart] = useState({});
  const [wishlistIds, setWishlistIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('wishlist') || '[]');
      return new Set(saved.map(item => item.id));
    } catch {
      return new Set();
    }
  });

  // ===== TOAST =====
  const [toast, setToast] = useState(null);
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  }, []);

  // ===== IMAGE MAP =====
  const IMAGE_MAP = {
    'chocolate truffle cake': '/images/cakes/birthday-chocolate.jpg',
    'birthday chocolate cake': '/images/cakes/birthday-chocolate.jpg',
    'strawberry cake': '/images/cakes/birthday-strawberry.jpg',
    'vanilla cake': '/images/cakes/birthday-vanilla.jpg',
    'butterscotch cake': '/images/cakes/birthday-caramel.jpg',
    'caramel cake': '/images/cakes/birthday-caramel.jpg',
    'rainbow cake': '/images/cakes/birthday-rainbow.jpg',
    'mango cake': '/images/cakes/birthday-mango.jpg',
    'fruit cake': '/images/cakes/birthday-fruit.jpg',
    'cookie cake': '/images/cakes/birthday-cookies.jpg',
    'anniversary cake': '/images/cakes/anniversary-cake.png',
    'red velvet cake': '/images/cakes/anniversary-velvet.jpg',
    'blueberry cheesecake': '/images/cakes/blueberry-cheesecake.jpg',
    'chocolate cheesecake': '/images/cakes/chocolate-cheesecake.jpg',
    'chocolate cupcake': '/images/cakes/chocolate-cupcake.jpg',
    'red velvet cupcake': '/images/cakes/red-velvet-cupcake.jpg',
    'blueberry cupcake': '/images/cakes/blueberry-cupcake.jpg',
    'classic brownie box': '/images/cakes/classic-brownie.jpg',
    'walnut brownie': '/images/cakes/walnut-brownie.jpg',
    'chocolate fudge brownie': '/images/cakes/fudge-brownie.jpg',
    'caramel brownie': '/images/cakes/caramel-brownie.jpg',
    'chocolate chip cookies': '/images/cakes/chocolate-chip-cookies.jpg',
    'double chocolate cookies': '/images/cakes/double-chocolate-cookies.jpg',
    'butter cookies': '/images/cakes/butter-cookies.jpg',
    'oatmeal raisin cookies': '/images/cakes/oatmeal-cookies.jpg',
    'glazed donut': '/images/cakes/glazed-donut.jpg',
    'chocolate donut': '/images/cakes/chocolate-donut.jpg',
    'strawberry donut': '/images/cakes/strawberry-donut.jpg',
    'sprinkles donut': '/images/cakes/sprinkles-donut.jpg',
    'chocolate pastry': '/images/cakes/chocolate-pastry.jpg',
    'vanilla pastry': '/images/cakes/vanilla-pastry.jpg',
    'strawberry pastry': '/images/cakes/strawberry-pastry.jpg',
    'red velvet pastry': '/images/cakes/red-velvet-pastry.jpg',
    'small dessert box': '/images/cakes/small-dessert-box.jpg',
    'medium dessert box': '/images/cakes/medium-dessert-box.jpg',
    'large dessert box': '/images/cakes/large-dessert-box.jpg',
    'premium dessert box': '/images/cakes/premium-dessert-box.jpg',
    'chocolate wedding cake': '/images/cakes/wedding-chocolate.jpg',
    'gold wedding cake': '/images/cakes/wedding-gold.jpg',
    'rose wedding cake': '/images/cakes/wedding-rose.jpg',
    'book stack cake': '/images/cakes/grad-book-stack.jpg',
    'cap diploma cake': '/images/cakes/grad-cap-diploma.jpg',
    'balloon celebration cake': '/images/cakes/party-balloon-cake.jpg',
    'unicorn party cake': '/images/cakes/party-unicorn.jpg',
    'default': '/images/cakes/birthday-chocolate.jpg'
  };

  const getProductImage = (product) => {
    if (!product) return IMAGE_MAP.default;
    if (product.image && product.image !== '/images/cakes/placeholder.jpg') {
      return product.image;
    }
    if (product.images && Array.isArray(product.images) && product.images.length > 0) {
      const img = product.images[0];
      if (img && img !== '/images/cakes/placeholder.jpg') {
        return img;
      }
    }
    const name = (product.name || '').toLowerCase().trim();
    if (IMAGE_MAP[name]) return IMAGE_MAP[name];
    for (const [key, value] of Object.entries(IMAGE_MAP)) {
      if (name.includes(key) || key.includes(name)) {
        return value;
      }
    }
    return IMAGE_MAP.default;
  };

  // ===== FALLBACK DATA =====
  const fallbackCakes = [
    { id: 'fb-1', _id: 'fb-1', name: 'Chocolate Truffle Cake', price: 2450, rating: 4.8, image: '/images/cakes/birthday-chocolate.jpg', category: 'Cakes' },
    { id: 'fb-2', _id: 'fb-2', name: 'Red Velvet Cake', price: 2200, rating: 4.9, image: '/images/cakes/anniversary-velvet.jpg', category: 'Cakes' },
    { id: 'fb-3', _id: 'fb-3', name: 'Rainbow Cake', price: 2600, rating: 4.7, image: '/images/cakes/birthday-rainbow.jpg', category: 'Cakes' },
    { id: 'fb-4', _id: 'fb-4', name: 'Vanilla Dream Cake', price: 1800, rating: 4.6, image: '/images/cakes/birthday-vanilla.jpg', category: 'Cakes' },
    { id: 'fb-5', _id: 'fb-5', name: 'Strawberry Cake', price: 2100, rating: 4.7, image: '/images/cakes/birthday-strawberry.jpg', category: 'Cakes' },
    { id: 'fb-6', _id: 'fb-6', name: 'Blueberry Cheesecake', price: 2800, rating: 4.9, image: '/images/cakes/blueberry-cheesecake.jpg', category: 'Cheesecakes' },
    { id: 'fb-7', _id: 'fb-7', name: 'Mango Cake', price: 2300, rating: 4.6, image: '/images/cakes/birthday-mango.jpg', category: 'Cakes' },
    { id: 'fb-8', _id: 'fb-8', name: 'Anniversary Cake', price: 2500, rating: 4.8, image: '/images/cakes/anniversary-cake.png', category: 'Anniversary' },
  ];

  // ===== FETCH DATA =====
  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setLoading(true);
        const [productsRes, reviewsRes, ordersRes] = await Promise.all([
          API.get('/products?limit=30&sort=popular'),
          API.get('/admin/reviews?limit=3'),
          API.get('/admin/orders/stats/summary')
        ]);

        let products = [];
        if (Array.isArray(productsRes.data)) {
          products = productsRes.data;
        } else if (productsRes.data?.data) {
          products = productsRes.data.data;
        } else if (productsRes.data?.products) {
          products = productsRes.data.products;
        }

        const cakeProducts = products.filter(p => {
          const category = (p.category || '').toLowerCase();
          const name = (p.name || '').toLowerCase();
          return category === 'cakes' || category === 'birthday' || category === 'anniversary' ||
                 category === 'wedding' || category === 'graduation' || category === 'party' ||
                 category === 'cheesecakes' || category === 'cupcakes' || category === 'brownies' ||
                 category === 'cookies' || category === 'donuts' || category === 'pastries' ||
                 name.includes('cake') || name.includes('birthday') || name.includes('anniversary') ||
                 name.includes('wedding') || name.includes('cheesecake') || name.includes('truffle') ||
                 name.includes('velvet') || name.includes('cupcake') || name.includes('brownie') ||
                 name.includes('cookie') || name.includes('donut') || name.includes('pastry');
        });

        let formattedCakes = [];
        if (cakeProducts.length >= 8) {
          formattedCakes = cakeProducts.slice(0, 8).map((p, index) => {
            const stableId = p._id || p.id || `api-${index}`;
            return {
              id: stableId,
              _id: stableId,
              name: p.name || 'Delicious Cake',
              price: p.price || 0,
              rating: p.rating || p.averageRating || 4.5,
              image: getProductImage(p),
              category: p.category || 'Cakes'
            };
          });
        } else {
          const apiCakes = cakeProducts.slice(0, Math.min(cakeProducts.length, 4)).map((p, index) => {
            const stableId = p._id || p.id || `api-${index}`;
            return {
              id: stableId,
              _id: stableId,
              name: p.name || 'Delicious Cake',
              price: p.price || 0,
              rating: p.rating || p.averageRating || 4.5,
              image: getProductImage(p),
              category: p.category || 'Cakes'
            };
          });
          const apiNames = new Set(apiCakes.map(c => c.name.toLowerCase()));
          const remainingCount = 8 - apiCakes.length;
          const fallbackToUse = fallbackCakes
            .filter(f => !apiNames.has(f.name.toLowerCase()))
            .slice(0, remainingCount);
          formattedCakes = [...apiCakes, ...fallbackToUse];
        }

        setPopularCakes(formattedCakes);

        let reviews = [];
        if (Array.isArray(reviewsRes.data)) {
          reviews = reviewsRes.data;
        } else if (reviewsRes.data?.data) {
          reviews = reviewsRes.data.data;
        }
        let formattedTestimonials = [];
        if (reviews.length > 0) {
          formattedTestimonials = reviews.slice(0, 3).map(r => ({
            name: r.userName || r.name || 'Customer',
            comment: r.comment || r.review || 'Amazing cakes!',
            rating: r.rating || 5,
            date: r.createdAt
          }));
        } else {
          formattedTestimonials = [
            { name: 'Ahmed Khan', comment: 'Best cakes in town! Absolutely delicious!', rating: 5 },
            { name: 'Fatima Ali', comment: 'Amazing quality and timely delivery. Love it!', rating: 5 },
            { name: 'Usman Raza', comment: 'The customization options are fantastic!', rating: 5 }
          ];
        }
        setTestimonials(formattedTestimonials);

        const statsData = ordersRes.data?.data || ordersRes.data || {};
        setStats({
          totalProducts: products.length || 37,
          happyCustomers: statsData.happyCustomers ?? statsData.totalCustomers ?? 1200,
          totalOrders: statsData.totalOrders || 450
        });

      } catch (error) {
        console.error('Error fetching homepage data:', error);
        setPopularCakes(fallbackCakes);
        setTestimonials([
          { name: 'Ahmed Khan', comment: 'Best cakes in town! Absolutely delicious!', rating: 5 },
          { name: 'Fatima Ali', comment: 'Amazing quality and timely delivery. Love it!', rating: 5 },
          { name: 'Usman Raza', comment: 'The customization options are fantastic!', rating: 5 }
        ]);
        setStats({ totalProducts: 37, happyCustomers: 1200, totalOrders: 450 });
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  // ===== HANDLE ADD TO CART =====
  const handleAddToCart = async (cake) => {
    const productId = cake._id || cake.id;
    if (!productId) {
      showToast('Product ID not found', 'error');
      return;
    }
    const cartItem = {
      id: productId,
      _id: productId,
      name: cake.name || 'Cake',
      price: cake.price || 0,
      image: cake.image || '/images/cakes/birthday-chocolate.jpg',
      quantity: 1,
      customization: { size: '2lb', flavor: 'Chocolate', message: '', toppings: [] }
    };
    try {
      await addToCart(cartItem, 1);
      setAddedToCart(prev => ({ ...prev, [productId]: true }));
      setTimeout(() => {
        setAddedToCart(prev => ({ ...prev, [productId]: false }));
      }, 2000);
      showToast(`✨ "${cake.name}" added to cart!`, 'success');
    } catch (error) {
      console.error('Error adding to cart:', error);
      showToast('Failed to add to cart. Please try again.', 'error');
    }
  };

  // ===== HANDLE WISHLIST =====
  const handleWishlist = (cake) => {
    const productId = cake._id || cake.id;
    let wishlist = [];
    try {
      wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    } catch {
      wishlist = [];
    }
    const exists = wishlist.some(item => item.id === productId);
    if (exists) {
      showToast(`💕 "${cake.name}" is already in your wishlist!`, 'info');
      return;
    }
    wishlist.push({ id: productId, name: cake.name, price: cake.price, image: cake.image });
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
    setWishlistIds(prev => new Set(prev).add(productId));
    showToast(`💖 "${cake.name}" added to wishlist!`, 'success');
  };

  // ===== FEATURES DATA =====
  const features = [
    { icon: '🎨', title: 'Customize Cake', link: '/customize', color: '#C2185B' },
    { icon: '🤖', title: 'AI Recommendations', link: '/recommendations', color: '#6BCB77' },
    { icon: '🧠', title: 'Personality Test', link: '/personality-test', color: '#4D96FF' },
    { icon: '📱', title: 'AR Preview', link: '/ar-viewer', color: '#FFD93D' },
    { icon: '📦', title: 'Dessert Box', link: '/desserts', color: '#FF6BFF' },
    { icon: '🎉', title: 'Occasions', link: '/occasions', color: '#FF9F43' },
    { icon: '💬', title: 'AI Chatbot', link: '/chatbot', color: '#00D2D3' },
    { icon: '🔔', title: 'Reminders', link: '/reminders', color: '#F368E0' },
    { icon: '🚚', title: 'Track Order', link: '/track/1', color: '#FF9F43' },
    { icon: '🏆', title: 'Secret Menu', link: '/secret-menu', color: '#FFD93D' },
  ];

  // ===== LOADING STATE =====
  if (loading) {
    return (
      <div className="homepage loading-screen">
        <GlobalStyles />
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          style={{ textAlign: 'center' }}
        >
          <motion.div
            className="loading-icon"
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          >
            🎂
          </motion.div>
          <h2 className="loading-text">Preheating the oven…</h2>
        </motion.div>
      </div>
    );
  }

  // ===== MAIN RENDER =====
  return (
    <div className="homepage">
      <GlobalStyles />

      {toast && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className={`toast toast-${toast.type}`}
          role="status"
          aria-live="polite"
        >
          {toast.message}
        </motion.div>
      )}

      {/* ===== ✅ UPDATED HERO SECTION WITH BACKGROUND IMAGE ===== */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="hero hero-with-bg"
      >
        {/* ✅ Background Image */}
        <div className="hero-background">
          <img 
            src="/images/cakes/my-cake.jpg" 
            alt="Delicious Cake Background"
            className="hero-bg-image"
          />
          <div className="hero-overlay"></div>
        </div>

        {/* Decorative Elements */}
        <div className="hero-blob hero-blob-1" />
        <div className="hero-blob hero-blob-2" />
        <div className="hero-sprinkle s1">✦</div>
        <div className="hero-sprinkle s2">✧</div>
        <div className="hero-sprinkle s3">✦</div>

        <div className="hero-content">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="hero-title-wrapper">
              <h1 className="hero-title hero-title-light">
                {['F','r','o','m',' ','O','u','r',' ','O','v','e','n'].map((letter, i) => (
                  <motion.span
                    key={i}
                    className="hero-letter hero-letter-light"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04, duration: 0.3 }}
                    style={{ display: 'inline-block' }}
                  >
                    {letter}
                  </motion.span>
                ))}
              </h1>
              <h1 className="hero-title hero-title-light">
                {['T','o',' ','Y','o','u','r',' ','H','e','a','r','t'].map((letter, i) => (
                  <motion.span
                    key={i}
                    className="hero-letter hero-letter-light hero-letter-accent"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: (i + 13) * 0.04, duration: 0.3 }}
                    style={{ display: 'inline-block' }}
                  >
                    {letter}
                  </motion.span>
                ))}
              </h1>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="hero-subtitle hero-subtitle-light"
            >
              AI-powered cakes, personalized for your every celebration —
              <br />
              designed with you, baked for you.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.5 }}
              className="hero-actions"
            >
              <button className="btn btn-primary" onClick={() => navigate('/customize')}>
                Order Now
              </button>
              <button className="btn btn-outline-light" onClick={() => navigate('/products')}>
                Explore Products
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.5 }}
              className="hero-rating hero-rating-light"
            >
              <span className="hero-stars hero-stars-light">★★★★★</span>
              <span className="hero-rating-text hero-rating-text-light">
                4.9 out of 5{stats.happyCustomers > 0 ? ` from over ${stats.happyCustomers.toLocaleString()} reviews` : ''}
              </span>
            </motion.div>
          </motion.div>
        </div>
      </motion.section>

      <ScallopDivider color="#FFFFFF" />

      {/* ===== FEATURES GRID ===== */}
      <motion.section
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true, margin: '-100px' }}
        className="section section-white section-center"
      >
        <SprinkleText text="Explore SmartBake Hub" className="section-title" tag="h2" />
        <p className="section-subtitle">Discover amazing features for your perfect cake experience</p>

        <div className="features-grid">
          {features.map((feature, index) => (
            <motion.button
              key={feature.link}
              type="button"
              className="feature-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.4 }}
              viewport={{ once: true }}
              onClick={() => {
                try {
                  navigate(feature.link);
                } catch {
                  showToast(`"${feature.title}" page coming soon!`, 'info');
                }
              }}
              whileHover={{ scale: 1.03, y: -5 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="feature-icon" style={{ backgroundColor: `${feature.color}20`, color: feature.color }}>
                {feature.icon}
              </div>
              <h3 className="feature-title">{feature.title}</h3>
            </motion.button>
          ))}
        </div>
      </motion.section>

      <ScallopDivider color="#FBF3EC" />

      {/* ===== POPULAR CAKES ===== */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true, margin: '-100px' }}
        className="section section-cream section-center"
      >
        <SprinkleText text="Popular Cakes" className="section-title" tag="h2" />
        <p className="section-subtitle">Customer favorites that never disappoint</p>

        <div className="cakes-grid">
          {popularCakes.map((cake, idx) => {
            const productId = cake._id || cake.id;
            const isAdded = addedToCart[productId];
            const isWishlisted = wishlistIds.has(productId);
            const imageUrl = cake.image || getProductImage(cake);

            return (
              <motion.div
                key={productId || idx}
                className="cake-card"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06, duration: 0.4 }}
                viewport={{ once: true }}
                whileHover={{ y: -8 }}
              >
                {idx < 2 && <span className="cake-badge">⭐ Bestseller</span>}

                <motion.button
                  type="button"
                  className="wishlist-btn"
                  aria-label={isWishlisted ? `Remove ${cake.name} from wishlist` : `Add ${cake.name} to wishlist`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleWishlist(cake);
                  }}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  {isWishlisted ? '❤️' : '🤍'}
                </motion.button>

                <div className="cake-image-wrap">
                  <motion.img
                    src={imageUrl}
                    alt={cake.name}
                    className="cake-image"
                    loading="lazy"
                    whileHover={{ scale: 1.06 }}
                    transition={{ duration: 0.4 }}
                    onError={(e) => {
                      e.target.onerror = null;
                      const name = (cake.name || '').toLowerCase();
                      for (const [key, value] of Object.entries(IMAGE_MAP)) {
                        if (name.includes(key) || key.includes(name)) {
                          e.target.src = value;
                          return;
                        }
                      }
                      e.target.src = '/images/cakes/birthday-chocolate.jpg';
                    }}
                  />
                </div>

                <div className="cake-details">
                  <h4 className="cake-name">{cake.name}</h4>
                  <div className="cake-price-row">
                    <p className="cake-price">Rs. {cake.price ? cake.price.toLocaleString() : '0'}</p>
                    <span className="cake-rating">★ {cake.rating || 4.5}</span>
                  </div>

                  <motion.button
                    type="button"
                    onClick={() => handleAddToCart(cake)}
                    className={`btn-add-cart ${isAdded ? 'added' : ''}`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {isAdded ? '✅ Added!' : '🛒 Add to Cart'}
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          viewport={{ once: true }}
          style={{ marginTop: '36px' }}
        >
          <button className="btn btn-outline" onClick={() => navigate('/products')}>
            View All Products →
          </button>
        </motion.div>
      </motion.section>

      <ScallopDivider color="#FFFFFF" />

      {/* ===== AR PREVIEW SECTION ===== */}
      <motion.section
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="section section-white"
        style={{ maxWidth: '1200px', margin: '0 auto' }}
      >
        <div className="section-center" style={{ marginBottom: '30px' }}>
          <SprinkleText text="AR Cake Preview" className="section-title" tag="h2" />
          <p className="section-subtitle" style={{ marginBottom: 0 }}>
            See our cakes in your space with Augmented Reality
          </p>
        </div>

        <motion.div
          className="ar-card"
          whileHover={{ scale: 1.01 }}
          transition={{ duration: 0.3 }}
        >
          <div className="ar-card-content">
            <motion.div
              className="ar-card-icon"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              📱
            </motion.div>
            <h3 className="ar-card-title">Augmented Reality Cake Preview</h3>
            <p className="ar-card-desc">
              Point your camera at any flat surface and see our cakes in real-time!
              Select from our collection and preview before you order.
            </p>

            <div className="ar-features">
              {[
                { icon: '📷', text: 'Live Camera' },
                { icon: '🎂', text: 'Real Images' },
                { icon: '🔄', text: 'Switch Cakes' },
                { icon: '📸', text: 'Capture & Share' }
              ].map((item, index) => (
                <motion.div
                  key={item.text}
                  className="ar-feature-item"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.3 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -3 }}
                >
                  <div className="ar-feature-icon">{item.icon}</div>
                  <div className="ar-feature-text">{item.text}</div>
                </motion.div>
              ))}
            </div>

            <motion.button
              onClick={() => navigate('/ar-viewer')}
              className="btn btn-ar"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              🔮 Launch AR Preview
            </motion.button>

            <p className="ar-card-hint">💡 Works best on Chrome browser with camera access</p>
          </div>
        </motion.div>
      </motion.section>

      <ScallopDivider color="#FBF3EC" />

      {/* ===== TESTIMONIALS ===== */}
      {testimonials.length > 0 && (
        <motion.section
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true, margin: '-100px' }}
          className="section section-cream section-center"
        >
          <SprinkleText text="What Our Customers Say" className="section-title" tag="h2" />
          <p className="section-subtitle">Real reviews from real customers</p>

          <div className="testimonials-grid">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={`${testimonial.name}-${index}`}
                className="testimonial-card"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.4 }}
                viewport={{ once: true }}
                whileHover={{ y: -4 }}
              >
                <span className="testimonial-quote">"</span>
                <div className="testimonial-header">
                  <div className="testimonial-avatar">{index % 2 === 0 ? '👩' : '🧑'}</div>
                  <div>
                    <div className="testimonial-name">{testimonial.name}</div>
                    <div className="testimonial-stars">
                      {'★'.repeat(Math.floor(testimonial.rating || 5))}
                    </div>
                  </div>
                </div>
                <p className="testimonial-comment">{testimonial.comment}</p>
              </motion.div>
            ))}
          </div>
        </motion.section>
      )}

      {/* ===== STATS ===== */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="stats-grid"
      >
        {[
          { icon: '🎂', label: 'Products', value: stats.totalProducts + '+' },
          { icon: '👥', label: 'Happy Customers', value: stats.happyCustomers.toLocaleString() + '+' },
          { icon: '📦', label: 'Orders Delivered', value: stats.totalOrders.toLocaleString() + '+' }
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            className="stat-card"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.4 }}
            viewport={{ once: true }}
            whileHover={{ y: -3 }}
          >
            <div className="stat-icon">{stat.icon}</div>
            <h3 className="stat-value">{stat.value}</h3>
            <p className="stat-label">{stat.label}</p>
          </motion.div>
        ))}
      </motion.section>

      {/* ===== TRUST BADGES ===== */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="badges-grid"
      >
        {[
          { icon: '🥚', title: '100% Eggless', desc: 'Pure & Delicious' },
          { icon: '🚚', title: 'Fast Delivery', desc: 'On-time Guarantee' },
          { icon: '🔒', title: 'Secure Payment', desc: '100% Safe' },
          { icon: '⭐', title: 'Best Quality', desc: 'Premium Ingredients' },
          { icon: '🕐', title: '24/7 Support', desc: "We're here for you" }
        ].map((badge, index) => (
          <motion.div
            key={badge.title}
            className="badge-card"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.06, duration: 0.3 }}
            viewport={{ once: true }}
            whileHover={{ y: -3 }}
          >
            <div className="badge-icon">{badge.icon}</div>
            <h4 className="badge-title">{badge.title}</h4>
            <p className="badge-desc">{badge.desc}</p>
          </motion.div>
        ))}
      </motion.section>

      {/* ===== FOOTER ===== */}
      <footer className="footer">
        <div className="footer-logo">🧁 SmartBake Hub</div>
        <nav className="footer-links">
          <span onClick={() => navigate('/about')} className="footer-link">About</span>
          <span onClick={() => navigate('/contact')} className="footer-link">Contact</span>
          <span onClick={() => navigate('/products')} className="footer-link">Products</span>
          <span onClick={() => navigate('/customize')} className="footer-link">Custom Cakes</span>
          <span onClick={() => navigate('/desserts')} className="footer-link footer-link-accent">📦 Dessert Box</span>
          <span onClick={() => navigate('/checkout')} className="footer-link footer-link-accent">💳 Checkout</span>
        </nav>
        <p className="footer-copyright">© 2024 SmartBake Hub. All rights reserved. 🧁</p>
      </footer>
    </div>
  );
}

// ===== GLOBAL STYLES =====
function GlobalStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Outfit:wght@400;500;600;700&display=swap');

      @keyframes float-letter {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-6px); }
      }
      @keyframes twinkle {
        0%, 100% { opacity: 0.3; transform: scale(0.9); }
        50% { opacity: 1; transform: scale(1.1); }
      }
      @keyframes spin-slow {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      @keyframes toast-in {
        from { opacity: 0; transform: translate(-50%, 10px); }
        to { opacity: 1; transform: translate(-50%, 0); }
      }

      .homepage {
        background: #FBF3EC;
        overflow: hidden;
        min-height: 100vh;
        font-family: 'Outfit', sans-serif;
        color: #3B1F2B;
      }
      .homepage h1, .homepage h2, .homepage h3, .homepage h4 {
        font-family: 'Fraunces', serif;
      }

      .sprinkle-text {
        display: inline-block;
        line-height: 1.2;
      }
      .sprinkle-text .sprinkle-letter-global {
        display: inline-block !important;
        animation: float-letter 3s ease-in-out infinite;
        transition: all 0.3s ease;
        opacity: 1 !important;
        visibility: visible !important;
        background: linear-gradient(135deg, #C2185B, #FF6B6B);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }
      .sprinkle-text .sprinkle-letter-global:hover {
        transform: scale(1.08);
        -webkit-text-fill-color: #FF6B6B !important;
      }

      .loading-screen {
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 100vh;
      }
      .loading-icon {
        font-size: 48px;
        margin-bottom: 10px;
        display: inline-block;
      }
      .loading-text {
        color: #7A1E3C;
      }

      .toast {
        position: fixed;
        bottom: 30px;
        left: 50%;
        transform: translateX(-50%);
        padding: 14px 28px;
        border-radius: 50px;
        color: #fff;
        font-weight: 600;
        font-size: 14px;
        z-index: 1000;
        box-shadow: 0 8px 25px rgba(0,0,0,0.18);
        animation: toast-in 0.25s ease;
      }
      .toast-success { background: #6B8F71; }
      .toast-error { background: #B3261E; }
      .toast-info { background: #7A1E3C; }

      .scallop-divider {
        position: relative;
        line-height: 0;
        margin-top: -1px;
      }
      .scallop-divider svg {
        display: block;
        width: 100%;
        height: 32px;
      }
      .scallop-divider.flip {
        transform: scaleY(-1);
      }

      /* ===== ✅ UPDATED HERO STYLES WITH BACKGROUND ===== */
      .hero {
        display: grid;
        grid-template-columns: 1.1fr 0.9fr;
        align-items: center;
        min-height: 88vh;
        padding: 40px 60px;
        position: relative;
        overflow: hidden;
      }

      .hero-with-bg {
        background: none;
      }

      .hero-background {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 0;
      }

      .hero-bg-image {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      .hero-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(135deg, rgba(20, 10, 5, 0.7) 0%, rgba(30, 15, 10, 0.5) 50%, rgba(10, 5, 3, 0.6) 100%);
        z-index: 1;
      }

      .hero-blob {
        position: absolute;
        border-radius: 50%;
        filter: blur(60px);
        opacity: 0.3;
        z-index: 1;
      }
      .hero-blob-1 {
        top: 50px;
        left: 50px;
        width: 200px;
        height: 200px;
        background: rgba(194, 24, 91, 0.15);
        animation: float 8s ease-in-out infinite;
      }
      .hero-blob-2 {
        right: 80px;
        bottom: 50px;
        width: 150px;
        height: 150px;
        background: rgba(201, 162, 39, 0.15);
        animation: float 10s ease-in-out infinite reverse;
      }

      .hero-sprinkle {
        position: absolute;
        color: #C9A227;
        font-size: 22px;
        animation: twinkle 3s ease-in-out infinite;
        pointer-events: none;
        z-index: 1;
      }
      .hero-sprinkle.s1 { top: 18%; right: 38%; animation-delay: 0s; }
      .hero-sprinkle.s2 { bottom: 30%; right: 8%; animation-delay: 0.8s; color: #FF6B6B; }
      .hero-sprinkle.s3 { top: 65%; left: 6%; animation-delay: 1.5s; }

      .hero-content {
        display: flex;
        flex-direction: column;
        justify-content: center;
        padding: 20px 40px;
        position: relative;
        z-index: 2;
      }

      .hero-title-wrapper {
        margin-bottom: 18px;
        display: block;
      }

      .hero-title {
        font-size: clamp(36px, 5vw, 60px);
        font-weight: 700;
        line-height: 1.15;
        margin: 0;
        display: block;
      }

      .hero-title-light {
        color: #ffffff;
        text-shadow: 0 2px 30px rgba(0, 0, 0, 0.2);
      }

      .hero-letter {
        display: inline-block !important;
        animation: float-letter 3s ease-in-out infinite;
        transition: all 0.3s ease;
        opacity: 1 !important;
        visibility: visible !important;
        background: linear-gradient(135deg, #C2185B, #FF6B6B);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }

      .hero-letter-light {
        background: linear-gradient(135deg, #ffffff, #f8e8e8);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }

      .hero-letter-accent {
        background: linear-gradient(135deg, #FFD700, #FF6B6B, #FFD700);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }

      .hero-subtitle {
        font-size: 18px;
        color: #6b5560;
        max-width: 480px;
        line-height: 1.75;
        margin-bottom: 32px;
      }

      .hero-subtitle-light {
        color: rgba(255, 255, 255, 0.9);
        text-shadow: 0 2px 20px rgba(0, 0, 0, 0.2);
      }

      .hero-actions {
        display: flex;
        gap: 15px;
        flex-wrap: wrap;
        margin-bottom: 36px;
      }

      .btn {
        padding: 15px 38px;
        border-radius: 50px;
        font-size: 16px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        border: none;
        font-family: 'Outfit', sans-serif;
      }
      .btn-primary {
        background: #C2185B;
        color: #fff;
        box-shadow: 0 8px 25px rgba(194, 24, 91, 0.28);
      }
      .btn-primary:hover {
        transform: translateY(-3px);
        box-shadow: 0 12px 32px rgba(194, 24, 91, 0.38);
        background: #a91650;
      }
      .btn-outline {
        background: transparent;
        color: #7A1E3C;
        border: 2px solid #7A1E3C;
      }
      .btn-outline:hover {
        background: #7A1E3C;
        color: #fff;
        transform: translateY(-3px);
      }

      .btn-outline-light {
        background: transparent;
        color: #ffffff;
        border: 2px solid rgba(255, 255, 255, 0.6);
      }
      .btn-outline-light:hover {
        background: rgba(255, 255, 255, 0.15);
        color: #ffffff;
        transform: translateY(-3px);
        border-color: #ffffff;
        box-shadow: 0 8px 30px rgba(255, 255, 255, 0.1);
      }

      .hero-rating {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .hero-stars {
        font-size: 18px;
        color: #C9A227;
        letter-spacing: 2px;
      }
      .hero-stars-light {
        color: #FFD700;
      }
      .hero-rating-text {
        font-size: 14px;
        color: #6b5560;
        font-weight: 500;
      }
      .hero-rating-text-light {
        color: rgba(255, 255, 255, 0.85);
        text-shadow: 0 2px 20px rgba(0, 0, 0, 0.15);
      }

      /* ===== REST OF THE STYLES (same as before) ===== */
      .section {
        padding: 70px 20px;
      }
      .section-white { background: #FFFFFF; }
      .section-cream { background: #FBF3EC; }
      .section-center { text-align: center; }
      .section-title {
        font-size: clamp(28px, 4vw, 38px);
        margin-bottom: 14px;
        font-weight: 700;
        display: inline-block;
      }
      .section-subtitle {
        font-size: 16px;
        color: #6b5560;
        margin-bottom: 44px;
        max-width: 600px;
        margin-left: auto;
        margin-right: auto;
      }

      .features-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 20px;
        max-width: 1100px;
        margin: 0 auto;
      }
      .feature-card {
        background: #FFF9F5;
        padding: 28px 15px;
        border-radius: 18px;
        transition: all 0.3s ease;
        cursor: pointer;
        border: 1px solid #f1e4da;
        font-family: inherit;
      }
      .feature-card:hover {
        transform: translateY(-5px);
        box-shadow: 0 10px 28px rgba(122, 30, 60, 0.08);
        border-color: #C2185B;
      }
      .feature-icon {
        width: 56px;
        height: 56px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 26px;
        margin: 0 auto 12px;
      }
      .feature-title {
        font-size: 15px;
        color: #3B1F2B;
        font-weight: 600;
        font-family: 'Outfit', sans-serif;
      }

      .cakes-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
        gap: 26px;
        max-width: 1100px;
        margin: 0 auto;
      }
      .cake-card {
        background: #ffffff;
        border-radius: 18px;
        overflow: hidden;
        transition: all 0.3s ease;
        border: 1px solid #f1e4da;
        box-shadow: 0 4px 16px rgba(122, 30, 60, 0.05);
        position: relative;
        text-align: left;
      }
      .cake-card:hover {
        transform: translateY(-6px);
        box-shadow: 0 14px 36px rgba(122, 30, 60, 0.14);
      }
      .cake-badge {
        position: absolute;
        top: 12px;
        left: 12px;
        z-index: 5;
        background: #C9A227;
        color: #fff;
        font-size: 11px;
        font-weight: 700;
        padding: 5px 12px;
        border-radius: 50px;
        letter-spacing: 0.5px;
      }
      .wishlist-btn {
        position: absolute;
        top: 12px;
        right: 12px;
        width: 38px;
        height: 38px;
        background: #fff;
        border: none;
        border-radius: 50%;
        display: flex;
        justify-content: center;
        align-items: center;
        box-shadow: 0 4px 15px rgba(0,0,0,0.1);
        cursor: pointer;
        z-index: 5;
        transition: all 0.3s ease;
        font-size: 18px;
      }
      .wishlist-btn:hover {
        transform: scale(1.1);
        background: #FBF3EC;
      }
      .cake-image-wrap {
        overflow: hidden;
        height: 200px;
        background: #FBF3EC;
      }
      .cake-image {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.4s ease;
      }
      .cake-card:hover .cake-image {
        transform: scale(1.06);
      }
      .cake-details {
        padding: 18px;
      }
      .cake-name {
        font-size: 17px;
        color: #3B1F2B;
        font-weight: 600;
        margin-bottom: 6px;
        font-family: 'Outfit', sans-serif;
      }
      .cake-price-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 14px;
      }
      .cake-price {
        font-size: 20px;
        color: #C2185B;
        font-weight: 700;
      }
      .cake-rating {
        font-size: 13px;
        color: #C9A227;
        font-weight: 600;
      }
      .btn-add-cart {
        width: 100%;
        padding: 11px;
        background: #C2185B;
        color: #fff;
        border: none;
        border-radius: 30px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        font-family: 'Outfit', sans-serif;
      }
      .btn-add-cart:hover {
        background: #a91650;
        transform: scale(1.02);
      }
      .btn-add-cart.added {
        background: #6B8F71;
      }
      .btn-add-cart.added:hover {
        transform: none;
      }

      .ar-card {
        background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
        border-radius: 24px;
        padding: 50px 40px;
        text-align: center;
        border: 1px solid rgba(255, 255, 255, 0.08);
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        position: relative;
        overflow: hidden;
      }
      .ar-card-content {
        position: relative;
        z-index: 1;
      }
      .ar-card-icon {
        font-size: 64px;
        margin-bottom: 16px;
        display: inline-block;
      }
      .ar-card-title {
        color: #ffffff;
        font-size: 28px;
        font-weight: 700;
        margin-bottom: 12px;
        font-family: 'Fraunces', serif;
      }
      .ar-card-desc {
        color: rgba(255, 255, 255, 0.7);
        font-size: 16px;
        max-width: 500px;
        margin: 0 auto 24px;
        line-height: 1.7;
      }
      .ar-features {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
        gap: 12px;
        max-width: 500px;
        margin: 0 auto 28px;
      }
      .ar-feature-item {
        background: rgba(255, 255, 255, 0.05);
        padding: 12px;
        border-radius: 14px;
        border: 1px solid rgba(255, 255, 255, 0.06);
        transition: all 0.3s ease;
      }
      .ar-feature-item:hover {
        background: rgba(255, 255, 255, 0.08);
        transform: translateY(-3px);
      }
      .ar-feature-icon {
        font-size: 28px;
        margin-bottom: 4px;
      }
      .ar-feature-text {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.6);
        font-weight: 500;
      }
      .btn-ar {
        background: linear-gradient(135deg, #f7971e, #ffd200);
        border: none;
        color: #1a1a2e;
        padding: 16px 44px;
        border-radius: 50px;
        font-size: 18px;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.3s ease;
        box-shadow: 0 8px 30px rgba(247, 151, 30, 0.3);
        font-family: 'Outfit', sans-serif;
      }
      .btn-ar:hover {
        transform: scale(1.05);
        box-shadow: 0 12px 40px rgba(247, 151, 30, 0.5);
      }
      .ar-card-hint {
        color: rgba(255, 255, 255, 0.3);
        font-size: 12px;
        margin-top: 16px;
      }

      .testimonials-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        gap: 22px;
        max-width: 1000px;
        margin: 0 auto;
      }
      .testimonial-card {
        background: #ffffff;
        padding: 28px;
        border-radius: 18px;
        text-align: left;
        box-shadow: 0 4px 20px rgba(122, 30, 60, 0.06);
        transition: all 0.3s ease;
        position: relative;
        border: 1px solid #f1e4da;
      }
      .testimonial-card:hover {
        transform: translateY(-4px);
        box-shadow: 0 10px 30px rgba(122, 30, 60, 0.1);
      }
      .testimonial-quote {
        position: absolute;
        top: 10px;
        right: 20px;
        font-family: 'Fraunces', serif;
        font-size: 60px;
        color: #f1e4da;
        line-height: 1;
      }
      .testimonial-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 10px;
        position: relative;
        z-index: 1;
      }
      .testimonial-avatar {
        width: 45px;
        height: 45px;
        border-radius: 50%;
        background: #FBF3EC;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 22px;
      }
      .testimonial-name {
        font-weight: 700;
        color: #3B1F2B;
      }
      .testimonial-stars {
        font-size: 12px;
        color: #C9A227;
      }
      .testimonial-comment {
        font-size: 15px;
        color: #4a3a42;
        line-height: 1.6;
        position: relative;
        z-index: 1;
      }

      .stats-grid {
        padding: 44px 20px;
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 20px;
        max-width: 1000px;
        margin: 0 auto;
        text-align: center;
        background: #FFFFFF;
      }
      .stat-card {
        background: #FBF3EC;
        padding: 22px;
        border-radius: 18px;
        border: 1px solid #f1e4da;
        transition: all 0.3s ease;
      }
      .stat-card:hover {
        transform: translateY(-3px);
        box-shadow: 0 10px 26px rgba(122, 30, 60, 0.06);
      }
      .stat-icon {
        font-size: 32px;
        margin-bottom: 8px;
      }
      .stat-value {
        font-size: 28px;
        color: #C2185B;
        font-weight: 700;
        margin-bottom: 4px;
        font-family: 'Fraunces', serif;
      }
      .stat-label {
        color: #6b5560;
        font-size: 13px;
      }

      .badges-grid {
        padding: 40px 20px;
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 15px;
        max-width: 1000px;
        margin: 0 auto;
        text-align: center;
        background: #FBF3EC;
      }
      .badge-card {
        background: #ffffff;
        padding: 18px;
        border-radius: 14px;
        border: 1px solid #f1e4da;
        transition: all 0.3s ease;
      }
      .badge-card:hover {
        transform: translateY(-3px);
        box-shadow: 0 10px 26px rgba(122, 30, 60, 0.06);
      }
      .badge-icon {
        font-size: 30px;
        margin-bottom: 6px;
      }
      .badge-title {
        font-size: 13px;
        font-weight: 700;
        color: #3B1F2B;
        font-family: 'Outfit', sans-serif;
      }
      .badge-desc {
        font-size: 11px;
        color: #6b5560;
        margin: 0;
      }

      .footer {
        background: #3B1F2B;
        padding: 36px 20px;
        text-align: center;
      }
      .footer-logo {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 8px;
        margin-bottom: 16px;
        font-size: 22px;
        font-weight: 700;
        color: #FBF3EC;
        font-family: 'Fraunces', serif;
      }
      .footer-links {
        display: flex;
        justify-content: center;
        gap: 22px;
        flex-wrap: wrap;
        margin-bottom: 16px;
      }
      .footer-link {
        color: #d8c7ce;
        font-size: 13px;
        cursor: pointer;
        transition: color 0.2s ease;
      }
      .footer-link:hover {
        color: #C9A227;
      }
      .footer-link-accent {
        color: #C9A227;
        font-weight: 600;
      }
      .footer-copyright {
        color: #a58f98;
        font-size: 13px;
      }

      button:focus-visible,
      .footer-link:focus-visible {
        outline: 2px solid #C2185B;
        outline-offset: 2px;
      }

      @keyframes float {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-10px); }
      }

      @media (max-width: 900px) {
        .hero {
          grid-template-columns: 1fr;
          min-height: auto;
          padding: 30px 20px;
          text-align: center;
        }
        .hero-content {
          padding: 20px 0;
          align-items: center;
        }
        .hero-title-wrapper {
          align-items: center;
        }
        .hero-actions,
        .hero-rating {
          justify-content: center;
        }
        .hero-background {
          position: absolute;
        }
        .hero-bg-image {
          object-position: center 30%;
        }
      }

      @media (max-width: 600px) {
        .hero-title {
          font-size: 30px !important;
        }
        .ar-card {
          padding: 30px 20px;
        }
        .ar-card-title {
          font-size: 22px;
        }
        .btn {
          padding: 13px 26px;
          font-size: 14px;
        }
        .features-grid {
          grid-template-columns: repeat(2, 1fr);
        }
        .cakes-grid {
          grid-template-columns: repeat(2, 1fr);
          gap: 15px;
        }
        .section {
          padding: 40px 15px;
        }
        .ar-features {
          grid-template-columns: repeat(2, 1fr);
        }
        .testimonials-grid {
          grid-template-columns: 1fr;
        }
        .stats-grid {
          grid-template-columns: 1fr;
        }
        .badges-grid {
          grid-template-columns: repeat(2, 1fr);
        }
        .footer-links {
          gap: 12px;
        }
        .footer-link {
          font-size: 12px;
        }
      }

      @media (max-width: 400px) {
        .features-grid {
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .cakes-grid {
          grid-template-columns: 1fr;
        }
        .feature-card {
          padding: 16px 10px;
        }
        .feature-icon {
          width: 44px;
          height: 44px;
          font-size: 20px;
        }
        .feature-title {
          font-size: 13px;
        }
        .hero-actions {
          flex-direction: column;
          width: 100%;
        }
        .hero-actions .btn {
          width: 100%;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .hero-image,
        .hero-sprinkle,
        .loading-icon,
        .hero-letter,
        .sprinkle-letter-global,
        .ar-card-icon {
          animation: none !important;
        }
        * {
          transition-duration: 0.01ms !important;
        }
      }
    `}</style>
  );
}

export default Homepage;