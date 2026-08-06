// frontend/src/pages/Wishlist.jsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import API from '../services/api';

function Wishlist() {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  // ===== STATE =====
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  // ===== FETCH WISHLIST FROM BACKEND =====
  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        setLoading(true);
        
        // Check if user is logged in
        const token = localStorage.getItem('token');
        if (!token) {
          // If not logged in, load from localStorage
          loadFromLocalStorage();
          setLoading(false);
          return;
        }

        // Try to fetch from backend
        try {
          const response = await API.get('/wishlist');
          console.log('📦 Wishlist response:', response.data);
          
          let items = [];
          if (response.data && response.data.data) {
            items = response.data.data.items || [];
          } else if (response.data && response.data.items) {
            items = response.data.items;
          } else if (Array.isArray(response.data)) {
            items = response.data;
          }
          
          if (items.length > 0) {
            setWishlistItems(items);
            // Save to localStorage as backup
            localStorage.setItem('wishlist', JSON.stringify(items));
          } else {
            // If backend returns empty, try localStorage
            loadFromLocalStorage();
          }
        } catch (apiError) {
          console.log('⚠️ API fetch failed, using localStorage:', apiError.message);
          loadFromLocalStorage();
        }
        
      } catch (error) {
        console.error('❌ Error fetching wishlist:', error);
        loadFromLocalStorage();
      } finally {
        setLoading(false);
      }
    };

    fetchWishlist();
  }, []);

  // ===== LOAD FROM LOCAL STORAGE =====
  const loadFromLocalStorage = () => {
    try {
      const saved = localStorage.getItem('wishlist');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.length > 0) {
          setWishlistItems(parsed);
          return;
        }
      }
      // Sample items if nothing exists
      const sampleItems = [
        { 
          id: 1, 
          productId: '1',
          name: 'Chocolate Truffle Cake', 
          price: 2450, 
          rating: 4.8, 
          image: 'https://via.placeholder.com/300x200/fdf2f5/d81b60?text=🎂', 
          category: 'Cakes' 
        },
        { 
          id: 3, 
          productId: '3',
          name: 'Butterscotch Cake', 
          price: 1850, 
          rating: 4.6, 
          image: 'https://via.placeholder.com/300x200/fdf2f5/d81b60?text=🎂', 
          category: 'Cakes' 
        },
        { 
          id: 22, 
          productId: '22',
          name: 'Blueberry Cheesecake', 
          price: 2600, 
          rating: 4.9, 
          image: 'https://via.placeholder.com/300x200/fdf2f5/d81b60?text=🎂', 
          category: 'Cheesecakes' 
        }
      ];
      setWishlistItems(sampleItems);
      localStorage.setItem('wishlist', JSON.stringify(sampleItems));
    } catch (e) {
      setWishlistItems([]);
    }
  };

  // ===== SYNC WITH BACKEND =====
  const syncWishlist = async (items) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      // For each item, add to backend wishlist
      // Note: This is a simplified sync. In production, you'd use bulk sync
      for (const item of items) {
        try {
          await API.post('/wishlist/add', { productId: item.productId || item.id });
        } catch (e) {
          console.log('⚠️ Item already in wishlist or error:', e.message);
        }
      }
    } catch (error) {
      console.log('⚠️ Sync to backend failed:', error.message);
    }
  };

  // ===== SAVE WISHLIST =====
  const saveWishlist = async (items) => {
    setWishlistItems(items);
    localStorage.setItem('wishlist', JSON.stringify(items));
    
    // Sync with backend if logged in
    await syncWishlist(items);
  };

  // ===== REMOVE FROM WISHLIST =====
  const removeFromWishlist = async (itemId) => {
    const itemToRemove = wishlistItems.find(item => 
      (item.id === itemId) || (item.productId === itemId)
    );
    
    if (!itemToRemove) return;

    if (!window.confirm(`Remove "${itemToRemove.name}" from wishlist?`)) return;

    try {
      // Try API first
      const token = localStorage.getItem('token');
      if (token) {
        try {
          await API.delete(`/wishlist/remove/${itemToRemove.productId || itemToRemove.id}`);
        } catch (apiError) {
          console.log('⚠️ API remove failed, using local:', apiError.message);
        }
      }
      
      // Update local state
      const updated = wishlistItems.filter(item => 
        (item.id !== itemId) && (item.productId !== itemId)
      );
      saveWishlist(updated);
      
      showNotification('success', '🗑️ Item removed from wishlist!');
      
    } catch (error) {
      console.error('❌ Error removing from wishlist:', error);
      showNotification('error', '❌ Failed to remove item');
    }
  };

  // ===== CLEAR WISHLIST =====
  const clearWishlist = async () => {
    if (!window.confirm('🗑️ Are you sure you want to clear your entire wishlist?')) return;

    try {
      // Try API first
      const token = localStorage.getItem('token');
      if (token) {
        try {
          // Delete each item individually (since bulk delete might not exist)
          for (const item of wishlistItems) {
            await API.delete(`/wishlist/remove/${item.productId || item.id}`);
          }
        } catch (apiError) {
          console.log('⚠️ API clear failed, using local:', apiError.message);
        }
      }
      
      // Clear local
      saveWishlist([]);
      showNotification('success', '🗑️ Wishlist cleared!');
      
    } catch (error) {
      console.error('❌ Error clearing wishlist:', error);
      showNotification('error', '❌ Failed to clear wishlist');
    }
  };

  // ===== ADD TO CART =====
  const handleAddToCart = async (item) => {
    const cakeItem = {
      id: item.id || item.productId,
      name: item.name,
      price: item.price,
      image: item.image || 'https://via.placeholder.com/300x200/fdf2f5/d81b60?text=🎂'
    };
    
    const customization = {
      size: 'Standard',
      flavor: item.category || 'Default',
      message: '',
      toppings: []
    };
    
    const result = await addToCart(cakeItem, 1);
    if (result.success) {
      showNotification('success', `🎉 "${item.name}" added to cart!`);
      // Remove from wishlist after adding to cart (optional)
      // removeFromWishlist(item.id || item.productId);
    } else {
      showNotification('error', '❌ Failed to add to cart');
    }
  };

  // ===== ADD ALL TO CART =====
  const addAllToCart = async () => {
    if (wishlistItems.length === 0) {
      showNotification('error', '🛒 Your wishlist is empty!');
      return;
    }

    let addedCount = 0;
    for (const item of wishlistItems) {
      const cakeItem = {
        id: item.id || item.productId,
        name: item.name,
        price: item.price,
        image: item.image || 'https://via.placeholder.com/300x200/fdf2f5/d81b60?text=🎂'
      };
      
      const customization = {
        size: 'Standard',
        flavor: item.category || 'Default',
        message: '',
        toppings: []
      };
      
      const result = await addToCart(cakeItem, 1);
      if (result.success) addedCount++;
    }
    
    showNotification('success', `🎉 ${addedCount} items added to cart!`);
    if (addedCount > 0) {
      navigate('/cart');
    }
  };

  // ===== SHOW NOTIFICATION =====
  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  // ===== RENDER STARS =====
  const renderStars = (rating) => {
    let stars = '';
    const fullStars = Math.floor(rating || 0);
    for (let i = 0; i < fullStars; i++) {
      stars += '⭐';
    }
    if ((rating || 0) % 1 >= 0.5) {
      stars += '⭐';
    }
    return stars || '☆☆☆☆☆';
  };

  // ===== HANDLE VIEW PRODUCT =====
  const handleViewProduct = (item) => {
    if (item.productId) {
      navigate(`/product/${item.productId}`);
    } else {
      navigate('/products');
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
          <h2 style={{ color: '#4a1a2a' }}>Loading wishlist...</h2>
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

      {/* ===== NOTIFICATION ===== */}
      {notification && (
        <div style={{
          padding: '12px 20px',
          backgroundColor: notification.type === 'success' ? '#e8f5e9' : '#ffebee',
          color: notification.type === 'success' ? '#2e7d32' : '#c62828',
          borderRadius: '12px',
          marginBottom: '20px',
          border: `1px solid ${notification.type === 'success' ? '#4CAF50' : '#f44336'}`
        }}>
          {notification.message}
        </div>
      )}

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
        }}>❤️</div>
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '-30px',
          fontSize: '120px',
          opacity: 0.08
        }}>⭐</div>
        
        <h1 style={{
          fontSize: '34px',
          color: '#ffffff',
          fontWeight: 'bold',
          marginBottom: '8px',
          position: 'relative',
          zIndex: 1
        }}>
          ❤️ My Wishlist
        </h1>
        <p style={{
          fontSize: '16px',
          color: 'rgba(255,255,255,0.9)',
          maxWidth: '500px',
          margin: '0 auto',
          position: 'relative',
          zIndex: 1
        }}>
          Your favorite cakes and desserts saved for later
        </p>

        {wishlistItems.length > 0 && (
          <div style={{
            marginTop: '12px',
            padding: '6px 18px',
            backgroundColor: 'rgba(255,255,255,0.15)',
            borderRadius: '20px',
            display: 'inline-block',
            position: 'relative',
            zIndex: 1
          }}>
            <span style={{ color: '#fff', fontSize: '14px' }}>
              {wishlistItems.length} item{wishlistItems.length > 1 ? 's' : ''} saved
            </span>
          </div>
        )}
      </div>

      {/* ===== EMPTY STATE ===== */}
      {wishlistItems.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          border: '1px solid #fce4ec'
        }}>
          <div style={{ fontSize: '80px', marginBottom: '15px' }}>💔</div>
          <h2 style={{
            fontSize: '24px',
            color: '#4a1a2a',
            marginBottom: '10px',
            fontWeight: 'bold'
          }}>
            Your Wishlist is Empty
          </h2>
          <p style={{
            color: '#5d3a4a',
            marginBottom: '20px'
          }}>
            Start saving your favorite cakes and desserts!
          </p>
          <button
            onClick={() => navigate('/products')}
            style={{
              padding: '12px 35px',
              backgroundColor: '#d81b60',
              color: '#fff',
              border: 'none',
              borderRadius: '25px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 20px rgba(216,27,96,0.25)'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#ad1457';
              e.target.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = '#d81b60';
              e.target.style.transform = 'scale(1)';
            }}
          >
            🛍️ Browse Products
          </button>
        </div>
      ) : (
        <>
          {/* ===== ACTION BUTTONS ===== */}
          <div style={{
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap',
            marginBottom: '25px',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{
              display: 'flex',
              gap: '10px',
              flexWrap: 'wrap'
            }}>
              <button
                onClick={addAllToCart}
                style={{
                  padding: '10px 25px',
                  backgroundColor: '#d81b60',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '25px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 15px rgba(216,27,96,0.2)'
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
                🛒 Add All to Cart
              </button>
              <button
                onClick={clearWishlist}
                style={{
                  padding: '10px 25px',
                  backgroundColor: 'transparent',
                  color: '#f44336',
                  border: '1px solid #f44336',
                  borderRadius: '25px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = '#ffebee';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = 'transparent';
                }}
              >
                🗑️ Clear All
              </button>
            </div>
            <span style={{
              fontSize: '14px',
              color: '#5d3a4a'
            }}>
              {wishlistItems.length} item{wishlistItems.length > 1 ? 's' : ''} in wishlist
            </span>
          </div>

          {/* ===== WISHLIST GRID ===== */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
            gap: '25px'
          }}>
            {wishlistItems.map((item) => {
              const itemId = item.id || item.productId;
              const imageUrl = item.image || 'https://via.placeholder.com/300x200/fdf2f5/d81b60?text=🎂';
              
              return (
                <div
                  key={itemId}
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    boxShadow: '0 4px 20px rgba(216, 27, 96, 0.06)',
                    transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
                    border: '1px solid #fce4ec',
                    position: 'relative'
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
                  {/* Heart Badge */}
                  <div style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
                    backgroundColor: '#d81b60',
                    color: '#fff',
                    padding: '4px 10px',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: 'bold',
                    zIndex: 2,
                    boxShadow: '0 2px 10px rgba(216,27,96,0.2)'
                  }}>
                    ❤️ Saved
                  </div>

                  {/* Image */}
                  <div style={{
                    height: '200px',
                    overflow: 'hidden',
                    backgroundColor: '#fdf2f5',
                    position: 'relative'
                  }}>
                    <img
                      src={imageUrl}
                      alt={item.name}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transition: 'transform 0.5s ease'
                      }}
                      onMouseEnter={(e) => { e.target.style.transform = 'scale(1.05)'; }}
                      onMouseLeave={(e) => { e.target.style.transform = 'scale(1)'; }}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://via.placeholder.com/300x200/fdf2f5/d81b60?text=🎂';
                      }}
                    />
                    <div style={{
                      position: 'absolute',
                      top: '12px',
                      left: '12px',
                      backgroundColor: 'rgba(255,255,255,0.95)',
                      padding: '3px 12px',
                      borderRadius: '12px',
                      fontSize: '11px',
                      color: '#4a1a2a',
                      border: '1px solid #fce4ec',
                      fontWeight: '600'
                    }}>
                      {item.category || 'Bakery'}
                    </div>
                  </div>

                  {/* Details */}
                  <div style={{ padding: '18px' }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '5px'
                    }}>
                      <h3 style={{
                        fontSize: '17px',
                        color: '#4a1a2a',
                        margin: 0,
                        fontWeight: 'bold'
                      }}>
                        {item.name}
                      </h3>
                      <span style={{
                        fontSize: '13px',
                        color: '#5d3a4a'
                      }}>
                        {renderStars(item.rating || 4.5)}
                      </span>
                    </div>

                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '12px'
                    }}>
                      <span style={{
                        fontSize: '20px',
                        fontWeight: 'bold',
                        color: '#d81b60'
                      }}>
                        Rs. {(item.price || 0).toLocaleString()}
                      </span>
                      <span style={{
                        fontSize: '12px',
                        backgroundColor: '#fdf2f5',
                        padding: '3px 10px',
                        borderRadius: '12px',
                        color: '#5d3a4a',
                        border: '1px solid #fce4ec'
                      }}>
                        ⭐ {item.rating || 4.5}
                      </span>
                    </div>

                    <div style={{
                      display: 'flex',
                      gap: '8px',
                      flexWrap: 'wrap'
                    }}>
                      <button
                        onClick={() => handleAddToCart(item)}
                        style={{
                          flex: 1,
                          padding: '10px',
                          backgroundColor: '#d81b60',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '10px',
                          fontSize: '14px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease'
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
                        onClick={() => removeFromWishlist(itemId)}
                        style={{
                          padding: '10px 14px',
                          backgroundColor: 'transparent',
                          color: '#f44336',
                          border: '1px solid #f44336',
                          borderRadius: '10px',
                          fontSize: '14px',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.backgroundColor = '#ffebee';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.backgroundColor = 'transparent';
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ===== TRUST BADGES ===== */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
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
              <div style={{ fontSize: '28px' }}>❤️</div>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Save Favorites</div>
              <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Always available</div>
            </div>
            <div>
              <div style={{ fontSize: '28px' }}>🛒</div>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Quick Add to Cart</div>
              <div style={{ fontSize: '11px', color: '#5d3a4a' }}>One click purchase</div>
            </div>
            <div>
              <div style={{ fontSize: '28px' }}>💾</div>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Auto Save</div>
              <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Never lose your favorites</div>
            </div>
            <div>
              <div style={{ fontSize: '28px' }}>🔄</div>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Sync Across Devices</div>
              <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Access anywhere</div>
            </div>
          </div>
        </>
      )}

    </div>
  );
}

export default Wishlist;