// frontend/src/components/Navbar.jsx
import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { cart } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchInput, setShowSearchInput] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsLoggedIn(true);
    }
    loadWishlistCount();

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // ✅ Click outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadWishlistCount = () => {
    try {
      const saved = localStorage.getItem('wishlist');
      if (saved) {
        const items = JSON.parse(saved);
        setWishlistCount(items.length || 0);
      } else {
        setWishlistCount(0);
      }
    } catch (e) {
      setWishlistCount(0);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    navigate('/login');
  };

  // ===== 🆕 GET DEFAULT SUGGESTIONS (Show on focus) =====
  const getDefaultSuggestions = () => {
    return [
      { name: 'Chocolate Truffle Cake', path: '/products', icon: '🍰', type: 'Popular' },
      { name: 'Red Velvet Cake', path: '/products', icon: '🎂', type: 'Popular' },
      { name: 'Birthday Cakes', path: '/birthday-cakes', icon: '🎂', type: 'Category' },
      { name: 'Wedding Cakes', path: '/wedding-cakes', icon: '💒', type: 'Category' },
      { name: 'Customize Cake', path: '/customize', icon: '🎨', type: 'Feature' },
      { name: 'AR Cake Preview', path: '/ar-viewer', icon: '📱', type: 'Feature' },
      { name: 'Wishlist', path: '/wishlist', icon: '❤️', type: 'Page' },
      { name: 'Track Order', path: '/track/1', icon: '🚚', type: 'Page' },
    ];
  };

  // ===== SMART SEARCH - Search Everything! =====
  const getSearchSuggestions = (query) => {
    // 🆕 If query is empty, return default suggestions
    if (!query.trim()) {
      return getDefaultSuggestions();
    }

    const searchTerm = query.toLowerCase().trim();
    const results = [];

    // 1. 🍰 SEARCH PRODUCTS
    const products = [
      { name: 'Chocolate Truffle Cake', category: 'Cakes', path: '/products', icon: '🍰' },
      { name: 'Red Velvet Cake', category: 'Cakes', path: '/products', icon: '🍰' },
      { name: 'Strawberry Cake', category: 'Cakes', path: '/products', icon: '🍰' },
      { name: 'Vanilla Dream Cake', category: 'Cakes', path: '/products', icon: '🍰' },
      { name: 'Rainbow Cake', category: 'Cakes', path: '/products', icon: '🌈' },
      { name: 'Mango Cake', category: 'Cakes', path: '/products', icon: '🥭' },
      { name: 'Blueberry Cheesecake', category: 'Cheesecakes', path: '/products', icon: '🫐' },
      { name: 'Chocolate Cupcake', category: 'Cupcakes', path: '/products', icon: '🧁' },
      { name: 'Classic Brownie Box', category: 'Brownies', path: '/products', icon: '🍫' },
      { name: 'Chocolate Chip Cookies', category: 'Cookies', path: '/products', icon: '🍪' },
    ];

    // 2. 📄 SEARCH PAGES
    const pages = [
      { name: 'Home', path: '/', icon: '🏠', type: 'Page' },
      { name: 'Products', path: '/products', icon: '🛍️', type: 'Page' },
      { name: 'Customize Cake', path: '/customize', icon: '🎨', type: 'Page' },
      { name: 'Desserts', path: '/desserts', icon: '🍰', type: 'Page' },
      { name: 'Wishlist', path: '/wishlist', icon: '❤️', type: 'Page' },
      { name: 'Checkout', path: '/checkout', icon: '💳', type: 'Page' },
      { name: 'About Us', path: '/about', icon: 'ℹ️', type: 'Page' },
      { name: 'Contact Us', path: '/contact', icon: '📧', type: 'Page' },
      { name: 'Track Order', path: '/track/1', icon: '🚚', type: 'Page' },
    ];

    // 3. ⚡ SEARCH FEATURES
    const features = [
      { name: 'AR Cake Preview', path: '/ar-viewer', icon: '📱', type: 'Feature' },
      { name: 'AI Recommendations', path: '/recommendations', icon: '🤖', type: 'Feature' },
      { name: 'Personality Test', path: '/personality-test', icon: '🧠', type: 'Feature' },
      { name: 'AI Chatbot', path: '/chatbot', icon: '💬', type: 'Feature' },
      { name: 'Secret Menu', path: '/secret-menu', icon: '🏆', type: 'Feature' },
      { name: 'Cake Battle', path: '/cake-battle', icon: '⚔️', type: 'Feature' },
      { name: 'Mood Themes', path: '/mood-themes', icon: '🎭', type: 'Feature' },
      { name: 'Reminders', path: '/reminders', icon: '🔔', type: 'Feature' },
    ];

    // 4. 📂 SEARCH CATEGORIES
    const categories = [
      { name: 'Birthday Cakes', path: '/birthday-cakes', icon: '🎂', type: 'Category' },
      { name: 'Wedding Cakes', path: '/wedding-cakes', icon: '💒', type: 'Category' },
      { name: 'Anniversary Cakes', path: '/anniversary-cakes', icon: '💝', type: 'Category' },
      { name: 'Graduation Cakes', path: '/graduation-cakes', icon: '🎓', type: 'Category' },
      { name: 'Party Cakes', path: '/party-cakes', icon: '🎉', type: 'Category' },
      { name: 'Desserts', path: '/desserts', icon: '🍰', type: 'Category' },
      { name: 'Combos', path: '/combos', icon: '📦', type: 'Category' },
      { name: 'Gifts', path: '/gifts', icon: '🎁', type: 'Category' },
    ];

    // 🔍 SEARCH PRODUCTS
    products.forEach(product => {
      if (product.name.toLowerCase().includes(searchTerm) || 
          product.category.toLowerCase().includes(searchTerm)) {
        results.push({
          ...product,
          type: 'Product',
          highlight: product.name,
          display: `${product.icon} ${product.name} (${product.category})`
        });
      }
    });

    // 🔍 SEARCH PAGES
    pages.forEach(page => {
      if (page.name.toLowerCase().includes(searchTerm)) {
        results.push({
          ...page,
          type: 'Page',
          highlight: page.name,
          display: `${page.icon} ${page.name}`
        });
      }
    });

    // 🔍 SEARCH FEATURES
    features.forEach(feature => {
      if (feature.name.toLowerCase().includes(searchTerm)) {
        results.push({
          ...feature,
          type: 'Feature',
          highlight: feature.name,
          display: `${feature.icon} ${feature.name}`
        });
      }
    });

    // 🔍 SEARCH CATEGORIES
    categories.forEach(category => {
      if (category.name.toLowerCase().includes(searchTerm)) {
        results.push({
          ...category,
          type: 'Category',
          highlight: category.name,
          display: `${category.icon} ${category.name}`
        });
      }
    });

    // 🔍 SEARCH OCCASIONS
    const occasions = ['Birthday', 'Wedding', 'Anniversary', 'Graduation', 'Party'];
    occasions.forEach(occasion => {
      if (occasion.toLowerCase().includes(searchTerm)) {
        results.push({
          name: occasion + ' Cakes',
          path: `/${occasion.toLowerCase()}-cakes`,
          icon: '🎂',
          type: 'Occasion',
          highlight: occasion,
          display: `🎂 ${occasion} Cakes`
        });
      }
    });

    // Limit suggestions to 8
    return results.slice(0, 8);
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    
    // 🆕 Always show suggestions (default or filtered)
    const suggestions = getSearchSuggestions(value);
    setSuggestions(suggestions);
    setShowSuggestions(true);
  };

  // 🆕 Handle focus on search input - show default suggestions
  const handleSearchFocus = () => {
    const defaultSuggestions = getDefaultSuggestions();
    setSuggestions(defaultSuggestions);
    setShowSuggestions(true);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // If exact match found, navigate directly
      const exactMatch = suggestions.find(s => 
        s.name.toLowerCase() === searchQuery.toLowerCase().trim()
      );
      
      if (exactMatch) {
        navigate(exactMatch.path);
        setSearchQuery('');
        setShowSearchInput(false);
        setShowSuggestions(false);
        setIsOpen(false);
        return;
      }

      // Otherwise go to products page with search
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setShowSearchInput(false);
      setShowSuggestions(false);
      setIsOpen(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    navigate(suggestion.path);
    setSearchQuery('');
    setShowSearchInput(false);
    setShowSuggestions(false);
    setIsOpen(false);
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Products', path: '/products' },
    { name: 'Custom Cakes', path: '/customize' },
    { name: 'Desserts', path: '/desserts' },
    { name: 'Wishlist', path: '/wishlist' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  const cartCount = cart && Array.isArray(cart) 
    ? cart.reduce((sum, item) => sum + (item.quantity || 1), 0)
    : 0;

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <nav className={`navbar ${isScrolled ? 'navbar-scrolled' : ''}`}>
        <div className="navbar-container">
          
          {/* LOGO */}
          <Link to="/" className="navbar-logo">
            <span className="logo-icon">🧁</span>
            <span className="logo-text">
              Smart<span className="logo-highlight">Bake</span>
            </span>
          </Link>

          {/* NAV LINKS */}
          <div className="navbar-links">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`nav-link ${isActive(link.path) ? 'active' : ''}`}
              >
                <span>{link.name}</span>
                {link.name === 'Wishlist' && wishlistCount > 0 && (
                  <span className="nav-badge">{wishlistCount}</span>
                )}
              </Link>
            ))}
          </div>

          {/* RIGHT ACTIONS */}
          <div className="navbar-right">
            
            {/* ===== SEARCH WITH SUGGESTIONS ===== */}
            <div className="search-wrapper" ref={searchRef}>
              <button 
                className="icon-btn search-toggle-btn"
                onClick={() => setShowSearchInput(!showSearchInput)}
                aria-label="Search"
              >
                🔍
              </button>
              
              <div className={`search-container ${showSearchInput ? 'expanded' : ''}`}>
                <form onSubmit={handleSearchSubmit} className="search-form-inline">
                  <input
                    type="text"
                    placeholder="Search cakes, pages, features..."
                    value={searchQuery}
                    onChange={handleSearchChange}
                    onFocus={handleSearchFocus}  // 🆕 Show suggestions on focus
                    className="search-input-inline"
                    autoFocus={showSearchInput}
                  />
                </form>
                
                {/* ✅ SUGGESTIONS DROPDOWN */}
                {showSuggestions && suggestions.length > 0 && (
                  <div className="search-suggestions">
                    {suggestions.map((item, index) => (
                      <div
                        key={index}
                        className="suggestion-item"
                        onClick={() => handleSuggestionClick(item)}
                      >
                        <span className="suggestion-icon">{item.icon}</span>
                        <div className="suggestion-content">
                          <span className="suggestion-name">{item.name}</span>
                          <span className="suggestion-type">{item.type}</span>
                        </div>
                        {item.category && (
                          <span className="suggestion-category">{item.category}</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* CART */}
            <Link to="/cart" className="icon-btn cart-link" aria-label="View Cart">
              🛒
              {cartCount > 0 && (
                <span className="cart-badge">{cartCount}</span>
              )}
            </Link>

            {/* AUTH BUTTONS */}
            {isLoggedIn ? (
              <div className="auth-section">
                <button
                  onClick={() => navigate('/dashboard')}
                  className="btn btn-dashboard"
                >
                  Dashboard
                </button>
                <button
                  onClick={handleLogout}
                  className="btn btn-logout"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="auth-section">
                <button
                  onClick={() => navigate('/login')}
                  className="btn btn-login"
                >
                  Login
                </button>
                <button
                  onClick={() => navigate('/register')}
                  className="btn btn-signup"
                >
                  Sign Up
                </button>
              </div>
            )}

            {/* MOBILE TOGGLE */}
            <button
              className="mobile-toggle"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle menu"
            >
              <div className={`hamburger ${isOpen ? 'open' : ''}`}>
                <span></span>
                <span></span>
                <span></span>
              </div>
            </button>
          </div>
        </div>

        {/* MOBILE MENU */}
        <div className={`mobile-menu ${isOpen ? 'open' : ''}`}>
          <form className="mobile-search-form" onSubmit={handleSearchSubmit}>
            <input
              type="text"
              placeholder="Search cakes, pages, features..."
              value={searchQuery}
              onChange={handleSearchChange}
              onFocus={handleSearchFocus}  // 🆕 Show suggestions on focus in mobile too
              className="mobile-search-input"
            />
            <button type="submit" className="mobile-search-btn">🔍</button>
          </form>

          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              className={`mobile-link ${isActive(link.path) ? 'active' : ''}`}
              onClick={() => setIsOpen(false)}
            >
              <span>{link.name}</span>
              {link.name === 'Wishlist' && wishlistCount > 0 && (
                <span className="nav-badge inline">{wishlistCount}</span>
              )}
            </Link>
          ))}

          <div className="mobile-divider"></div>

          {isLoggedIn ? (
            <div className="mobile-auth">
              <button onClick={() => { setIsOpen(false); navigate('/dashboard'); }} className="mobile-btn mobile-btn-dashboard">
                Dashboard
              </button>
              <button onClick={() => { setIsOpen(false); handleLogout(); }} className="mobile-btn mobile-btn-logout">
                Logout
              </button>
            </div>
          ) : (
            <div className="mobile-auth">
              <button onClick={() => { setIsOpen(false); navigate('/login'); }} className="mobile-btn mobile-btn-login">
                Login
              </button>
              <button onClick={() => { setIsOpen(false); navigate('/register'); }} className="mobile-btn mobile-btn-signup">
                Sign Up
              </button>
            </div>
          )}
        </div>
      </nav>

      <style>{`
        /* ===== SEARCH STYLES ===== */
        .search-wrapper {
          display: flex;
          align-items: center;
          position: relative;
        }

        .search-container {
          position: relative;
          display: flex;
          align-items: center;
        }

        .search-form-inline {
          width: 0;
          overflow: hidden;
          transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .search-container.expanded .search-form-inline {
          width: 200px;
          margin-left: 4px;
        }

        .search-input-inline {
          width: 100%;
          padding: 6px 14px;
          font-size: 13px;
          border: 1px solid #E0D0C8;
          border-radius: 20px;
          outline: none;
          background: #FAF8F7;
          transition: all 0.3s ease;
        }

        .search-input-inline:focus {
          border-color: #C2185B;
          background: #ffffff;
          box-shadow: 0 0 0 3px rgba(194, 24, 91, 0.08);
        }

        /* ===== SUGGESTIONS DROPDOWN ===== */
        .search-suggestions {
          position: absolute;
          top: calc(100% + 8px);
          left: 0;
          right: 0;
          background: #FFFFFF;
          border-radius: 12px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
          border: 1px solid #F0E8E6;
          max-height: 320px;
          overflow-y: auto;
          z-index: 1001;
          min-width: 280px;
        }

        .suggestion-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 14px;
          cursor: pointer;
          transition: all 0.2s ease;
          border-bottom: 1px solid #F5F0EE;
        }

        .suggestion-item:last-child {
          border-bottom: none;
        }

        .suggestion-item:hover {
          background: #FDF2F5;
        }

        .suggestion-icon {
          font-size: 18px;
          width: 32px;
          text-align: center;
          flex-shrink: 0;
        }

        .suggestion-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2px;
          min-width: 0;
        }

        .suggestion-name {
          font-size: 13px;
          font-weight: 500;
          color: #2D1B18;
        }

        .suggestion-type {
          font-size: 10px;
          color: #9A8A84;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .suggestion-category {
          font-size: 11px;
          color: #C2185B;
          background: #FFF0F4;
          padding: 1px 10px;
          border-radius: 10px;
          white-space: nowrap;
        }

        /* ===== SCROLLBAR ===== */
        .search-suggestions::-webkit-scrollbar {
          width: 4px;
        }
        .search-suggestions::-webkit-scrollbar-track {
          background: #f5f0eb;
          border-radius: 10px;
        }
        .search-suggestions::-webkit-scrollbar-thumb {
          background: #d8c7ce;
          border-radius: 10px;
        }

        /* ===== NAVBAR STYLES (REST) ===== */
        .navbar {
          position: sticky;
          top: 0;
          z-index: 1000;
          background: #FFFFFF;
          border-bottom: 1px solid #F0E8E6;
          transition: all 0.3s ease;
          height: 72px;
          width: 100%;
          box-sizing: border-box;
        }

        .navbar-scrolled {
          box-shadow: 0 4px 18px rgba(0, 0, 0, 0.05);
          height: 64px;
        }

        .navbar-container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 0 28px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          height: 100%;
        }

        .navbar-logo {
          display: flex;
          align-items: center;
          gap: 8px;
          text-decoration: none;
          flex-shrink: 0;
        }

        .logo-icon { font-size: 26px; }
        .logo-text { font-size: 21px; font-weight: 800; color: #2D1B18; letter-spacing: -0.3px; }
        .logo-highlight { color: #C2185B; }

        .navbar-links {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 0 20px;
        }

        .nav-link {
          padding: 8px 14px;
          color: #52433D;
          text-decoration: none;
          font-size: 14px;
          font-weight: 500;
          border-radius: 20px;
          transition: all 0.25s ease;
          white-space: nowrap;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .nav-link:hover {
          color: #C2185B;
          background: #FFF0F4;
        }

        .nav-link.active {
          color: #C2185B;
          background: #FFF0F4;
          font-weight: 700;
        }

        .nav-badge {
          background: #C2185B;
          color: #fff;
          font-size: 10px;
          font-weight: 700;
          border-radius: 10px;
          padding: 2px 6px;
        }

        .navbar-right {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-shrink: 0;
        }

        .icon-btn {
          background: none;
          border: none;
          font-size: 19px;
          cursor: pointer;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.2s ease;
          text-decoration: none;
          color: #2D1B18;
          position: relative;
        }

        .icon-btn:hover { background: #FAF0EC; }

        .cart-badge {
          position: absolute;
          top: 3px;
          right: 3px;
          background: #C2185B;
          color: #fff;
          font-size: 10px;
          font-weight: 700;
          border-radius: 50%;
          width: 17px;
          height: 17px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .auth-section {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-left: 6px;
        }

        .btn {
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          border: none;
          white-space: nowrap;
          transition: all 0.2s ease;
        }

        .btn-dashboard { 
          background: #FFF0F4; 
          color: #C2185B; 
          border: 1px solid #F8D7E3; 
        }
        .btn-dashboard:hover { 
          background: #C2185B; 
          color: #fff; 
        }

        .btn-logout { 
          background: #FFF2F2; 
          color: #D32F2F; 
          border: 1px solid #FFCDD2; 
        }
        .btn-logout:hover { 
          background: #D32F2F; 
          color: #fff; 
        }

        .btn-login { 
          background: transparent; 
          color: #2D1B18; 
          border: 1px solid #E0D0C8; 
        }
        .btn-login:hover {
          background: #FAF0EC;
        }

        .btn-signup { 
          background: #C2185B; 
          color: #fff; 
        }
        .btn-signup:hover {
          background: #A3134C;
        }

        .mobile-toggle {
          display: none;
          background: none;
          border: none;
          cursor: pointer;
          padding: 6px;
        }

        .hamburger { display: flex; flex-direction: column; gap: 4px; width: 22px; }
        .hamburger span { display: block; height: 2px; width: 100%; background: #2D1B18; border-radius: 2px; transition: all 0.3s ease; }
        .hamburger.open span:nth-child(1) { transform: rotate(45deg) translate(4px, 4px); }
        .hamburger.open span:nth-child(2) { opacity: 0; transform: scaleX(0); }
        .hamburger.open span:nth-child(3) { transform: rotate(-45deg) translate(4px, -4px); }

        /* ===== MOBILE MENU ===== */
        .mobile-menu {
          position: absolute;
          top: 100%;
          left: 0;
          width: 100%;
          background: #FFFFFF;
          padding: 0 24px;
          max-height: 0;
          overflow: hidden;
          transition: all 0.3s ease;
          box-shadow: 0 12px 25px rgba(0,0,0,0.08);
          display: flex;
          flex-direction: column;
          box-sizing: border-box;
        }

        .mobile-menu.open { padding: 18px 24px 24px; max-height: 600px; }

        .mobile-search-form { position: relative; margin-bottom: 14px; }
        .mobile-search-input {
          width: 100%;
          padding: 10px 40px 10px 14px;
          border: 1px solid #E0D0C8;
          border-radius: 10px;
          box-sizing: border-box;
          font-size: 14px;
        }
        .mobile-search-btn { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); background: none; border: none; font-size: 16px; cursor: pointer; }

        .mobile-link { display: flex; align-items: center; justify-content: space-between; padding: 10px 0; color: #4A3E3D; text-decoration: none; font-size: 14.5px; font-weight: 500; }
        .mobile-divider { height: 1px; background: #F0E6E2; margin: 12px 0; }
        .mobile-auth { display: flex; gap: 10px; }
        .mobile-btn { flex: 1; padding: 11px; border-radius: 10px; font-size: 14px; font-weight: 600; border: none; }
        .mobile-btn-dashboard { background: #FFF0F4; color: #C2185B; }
        .mobile-btn-logout { background: #FFF2F2; color: #D32F2F; }

        /* ===== RESPONSIVE ===== */
        @media (max-width: 1150px) {
          .navbar-links { display: none; }
          .mobile-toggle { display: block; }
        }

        @media (max-width: 768px) {
          .navbar-container { padding: 0 16px; }
          .search-container.expanded .search-form-inline { width: 140px; }
          .search-suggestions { min-width: 200px; right: -40px; }
          .auth-section .btn { font-size: 11px; padding: 6px 12px; }
        }

        @media (max-width: 480px) {
          .navbar-container { padding: 0 12px; }
          .logo-text { font-size: 17px; }
          .logo-icon { font-size: 22px; }
          .search-container.expanded .search-form-inline { width: 100px; }
          .search-input-inline { font-size: 12px; padding: 4px 10px; }
          .auth-section .btn { font-size: 10px; padding: 4px 10px; }
          .search-suggestions { min-width: 180px; right: -60px; }
        }
      `}</style>
    </>
  );
}

export default Navbar;