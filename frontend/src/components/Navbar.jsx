import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { cart } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [wishlistCount, setWishlistCount] = useState(0);

  // ===== CHECK LOGIN STATUS =====
  useEffect(function() {
    var token = localStorage.getItem('token');
    var name = localStorage.getItem('userName');
    if (token) {
      setIsLoggedIn(true);
      setUserName(name || 'User');
    }
    loadWishlistCount();
  }, []);

  // ===== LOAD WISHLIST COUNT =====
  var loadWishlistCount = function() {
    try {
      var saved = localStorage.getItem('wishlist');
      if (saved) {
        var items = JSON.parse(saved);
        setWishlistCount(items.length || 0);
      } else {
        setWishlistCount(0);
      }
    } catch (e) {
      setWishlistCount(0);
    }
  };

  // ===== HANDLE LOGOUT =====
  var handleLogout = function() {
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    setIsLoggedIn(false);
    navigate('/login');
  };

  // ===== NAVIGATION LINKS =====
  var navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Products', path: '/products' },
    { name: 'Custom Cakes', path: '/customize' },
    { name: 'Desserts', path: '/desserts' },
    { name: 'Wishlist', path: '/wishlist' },  // ← REPLACED Combos with Wishlist
    { name: 'Occasions', path: '/occasions' },
    { name: 'Checkout', path: '/checkout' },
    { name: 'About Us', path: '/about' },
    { name: 'Contact Us', path: '/contact' },
  ];

  // ===== CART ITEMS COUNT =====
  var cartCount = 0;
  if (cart) {
    for (var i = 0; i < cart.length; i++) {
      cartCount = cartCount + (cart[i].quantity || 1);
    }
  }

  return (
    <nav style={{
      backgroundColor: '#ffffff',
      padding: '0 20px',
      boxShadow: '0 2px 15px rgba(216, 27, 96, 0.06)',
      borderBottom: '2px solid #fce4ec',
      position: 'sticky',
      top: 0,
      zIndex: 1000
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        height: '70px'
      }}>

        {/* ===== LOGO ===== */}
        <div 
          onClick={function() { navigate('/'); }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
            textDecoration: 'none'
          }}
        >
          <span style={{ fontSize: '32px' }}>🧁</span>
          <span style={{
            fontSize: '24px',
            fontWeight: 'bold',
            color: '#4a1a2a',
            letterSpacing: '1px'
          }}>
            Smart<span style={{ color: '#d81b60' }}>Bake</span>
          </span>
        </div>

        {/* ===== DESKTOP MENU ===== */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '20px'
        }}>
          {/* Navigation Links */}
          <div style={{
            display: 'flex',
            gap: '18px',
            alignItems: 'center'
          }}>
            {navLinks.map(function(link) {
              var isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  style={{
                    color: isActive ? '#d81b60' : '#4a1a2a',
                    textDecoration: 'none',
                    fontSize: '14px',
                    fontWeight: isActive ? '600' : '500',
                    transition: 'color 0.3s ease',
                    borderBottom: isActive ? '2px solid #d81b60' : 'none',
                    paddingBottom: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                  onMouseEnter={function(e) {
                    e.target.style.color = '#d81b60';
                  }}
                  onMouseLeave={function(e) {
                    if (!isActive) {
                      e.target.style.color = '#4a1a2a';
                    }
                  }}
                >
                  {link.name === 'Wishlist' && '❤️'}
                  {link.name}
                  {link.name === 'Wishlist' && wishlistCount > 0 && (
                    <span style={{
                      backgroundColor: '#d81b60',
                      color: '#fff',
                      fontSize: '10px',
                      borderRadius: '50%',
                      width: '18px',
                      height: '18px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 'bold'
                    }}>
                      {wishlistCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          {/* ===== CART ICON ===== */}
          <Link
            to="/cart"
            style={{
              position: 'relative',
              fontSize: '24px',
              textDecoration: 'none',
              color: '#4a1a2a',
              transition: 'color 0.3s ease',
              marginLeft: '10px'
            }}
            onMouseEnter={function(e) { e.target.style.color = '#d81b60'; }}
            onMouseLeave={function(e) { e.target.style.color = '#4a1a2a'; }}
          >
            🛒
            {cartCount > 0 && (
              <span style={{
                position: 'absolute',
                top: '-8px',
                right: '-10px',
                backgroundColor: '#d81b60',
                color: '#fff',
                fontSize: '11px',
                fontWeight: 'bold',
                borderRadius: '50%',
                width: '20px',
                height: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {cartCount}
              </span>
            )}
          </Link>

          {/* ===== AUTH BUTTONS ===== */}
          {isLoggedIn ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{
                fontSize: '14px',
                color: '#4a1a2a',
                fontWeight: '500'
              }}>
                👋 {userName}
              </span>
              <button
                onClick={function() { navigate('/dashboard'); }}
                style={{
                  padding: '6px 16px',
                  backgroundColor: 'transparent',
                  color: '#d81b60',
                  border: '1px solid #d81b60',
                  borderRadius: '20px',
                  fontSize: '13px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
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
                Dashboard
              </button>
              <button
                onClick={handleLogout}
                style={{
                  padding: '6px 16px',
                  backgroundColor: '#d81b60',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '20px',
                  fontSize: '13px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={function(e) {
                  e.target.style.backgroundColor = '#ad1457';
                }}
                onMouseLeave={function(e) {
                  e.target.style.backgroundColor = '#d81b60';
                }}
              >
                Logout
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={function() { navigate('/login'); }}
                style={{
                  padding: '6px 18px',
                  backgroundColor: 'transparent',
                  color: '#d81b60',
                  border: '1px solid #d81b60',
                  borderRadius: '20px',
                  fontSize: '13px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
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
                Login
              </button>
              <button
                onClick={function() { navigate('/register'); }}
                style={{
                  padding: '6px 18px',
                  backgroundColor: '#d81b60',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '20px',
                  fontSize: '13px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={function(e) {
                  e.target.style.backgroundColor = '#ad1457';
                }}
                onMouseLeave={function(e) {
                  e.target.style.backgroundColor = '#d81b60';
                }}
              >
                Sign Up
              </button>
            </div>
          )}
        </div>

        {/* ===== MOBILE MENU TOGGLE ===== */}
        <button
          onClick={function() { setIsOpen(!isOpen); }}
          style={{
            display: 'none',
            background: 'none',
            border: 'none',
            fontSize: '28px',
            cursor: 'pointer',
            color: '#4a1a2a'
          }}
          className="mobile-toggle"
        >
          {isOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* ===== MOBILE MENU ===== */}
      {isOpen && (
        <div style={{
          display: 'none',
          flexDirection: 'column',
          backgroundColor: '#ffffff',
          padding: '15px 20px',
          borderTop: '1px solid #fce4ec',
          gap: '10px'
        }}
        className="mobile-menu"
        >
          {navLinks.map(function(link) {
            var isActive = location.pathname === link.path;
            return (
              <Link
                key={link.name}
                to={link.path}
                onClick={function() { setIsOpen(false); }}
                style={{
                  color: isActive ? '#d81b60' : '#4a1a2a',
                  textDecoration: 'none',
                  fontSize: '16px',
                  fontWeight: isActive ? '600' : '500',
                  padding: '8px 0',
                  borderBottom: '1px solid #fce4ec',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                {link.name === 'Wishlist' && '❤️'}
                {link.name}
                {link.name === 'Wishlist' && wishlistCount > 0 && (
                  <span style={{
                    backgroundColor: '#d81b60',
                    color: '#fff',
                    fontSize: '10px',
                    borderRadius: '50%',
                    width: '18px',
                    height: '18px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold'
                  }}>
                    {wishlistCount}
                  </span>
                )}
              </Link>
            );
          })}

          <Link
            to="/cart"
            onClick={function() { setIsOpen(false); }}
            style={{
              color: '#4a1a2a',
              textDecoration: 'none',
              fontSize: '16px',
              padding: '8px 0',
              borderBottom: '1px solid #fce4ec',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            🛒 Cart {cartCount > 0 && '(' + cartCount + ')'}
          </Link>

          {isLoggedIn ? (
            <>
              <span style={{ fontSize: '14px', color: '#4a1a2a', padding: '8px 0' }}>
                👋 {userName}
              </span>
              <button
                onClick={function() {
                  setIsOpen(false);
                  navigate('/dashboard');
                }}
                style={{
                  padding: '8px',
                  backgroundColor: 'transparent',
                  color: '#d81b60',
                  border: '1px solid #d81b60',
                  borderRadius: '20px',
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                Dashboard
              </button>
              <button
                onClick={function() {
                  setIsOpen(false);
                  handleLogout();
                }}
                style={{
                  padding: '8px',
                  backgroundColor: '#d81b60',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '20px',
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                onClick={function() {
                  setIsOpen(false);
                  navigate('/login');
                }}
                style={{
                  padding: '8px',
                  backgroundColor: 'transparent',
                  color: '#d81b60',
                  border: '1px solid #d81b60',
                  borderRadius: '20px',
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                Login
              </button>
              <button
                onClick={function() {
                  setIsOpen(false);
                  navigate('/register');
                }}
                style={{
                  padding: '8px',
                  backgroundColor: '#d81b60',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '20px',
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      )}

      {/* ===== MOBILE RESPONSIVE STYLES ===== */}
      <style>{`
        @media (max-width: 768px) {
          .mobile-toggle {
            display: block !important;
          }
          .mobile-menu {
            display: flex !important;
          }
          /* Hide desktop menu items */
          nav > div > div:first-of-type {
            display: none !important;
          }
          /* Show cart and auth on desktop only */
          nav > div > div:last-of-type {
            display: none !important;
          }
          /* Show mobile toggle */
          .mobile-toggle {
            display: block !important;
          }
        }
        @media (min-width: 769px) {
          .mobile-toggle {
            display: none !important;
          }
          .mobile-menu {
            display: none !important;
          }
        }
      `}</style>
    </nav>
  );
}

export default Navbar;