import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function GraduationCakes() {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  // ===== STATE =====
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('featured');
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState([0, 6000]);
  const [selectedCake, setSelectedCake] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // ===== GRADUATION CAKES DATA =====
  const graduationCakes = [
    {
      id: 1,
      name: 'Book Stack Graduation Cake',
      image: '/images/cakes/grad-book-stack.jpg',
      category: 'Academic',
      price: 3200,
      rating: 4.9,
      reviews: 178,
      description: 'Creative book stack design cake with graduation cap topper. Perfect for book lovers and academic achievers.',
      flavor: 'Chocolate',
      size: '2lb',
      servings: '8-10 people',
      eggless: true,
      inStock: true,
      tier: '2-Tier'
    },
    {
      id: 2,
      name: 'Cap & Diploma Celebration Cake',
      image: '/images/cakes/grad-cap-diploma.jpg',
      category: 'Classic',
      price: 2800,
      rating: 4.8,
      reviews: 234,
      description: 'Classic graduation cake featuring cap and diploma decorations with elegant cream frosting.',
      flavor: 'Vanilla',
      size: '2lb',
      servings: '8-10 people',
      eggless: true,
      inStock: true,
      tier: '2-Tier'
    },
    {
      id: 3,
      name: 'Chocolate Drip Graduation Cake',
      image: '/images/cakes/grad-chocolate-drip.jpg',
      category: 'Chocolate',
      price: 3500,
      rating: 4.9,
      reviews: 289,
      description: 'Decadent chocolate drip cake with graduation cap topper and gold sprinkles. A celebration favorite!',
      flavor: 'Chocolate',
      size: '2lb',
      servings: '8-10 people',
      eggless: false,
      inStock: true,
      tier: '2-Tier'
    },
    {
      id: 4,
      name: 'Class of 2025 Cake',
      image: '/images/cakes/grad-class-of-2025.jpg',
      category: 'Modern',
      price: 3000,
      rating: 4.7,
      reviews: 156,
      description: 'Modern cake featuring "Class of 2025" design with elegant white and gold color scheme.',
      flavor: 'Vanilla',
      size: '2lb',
      servings: '8-10 people',
      eggless: true,
      inStock: true,
      tier: '2-Tier'
    },
    {
      id: 5,
      name: 'Pastel Floral Graduation Cake',
      image: '/images/cakes/grad-pastel-floral.jpg',
      category: 'Floral',
      price: 3400,
      rating: 4.8,
      reviews: 198,
      description: 'Beautiful pastel cake with fresh floral decorations and graduation cap topper. Elegant and sophisticated.',
      flavor: 'Strawberry',
      size: '2lb',
      servings: '8-10 people',
      eggless: true,
      inStock: true,
      tier: '2-Tier'
    },
    {
      id: 6,
      name: 'White & Gold Elegance Cake',
      image: '/images/cakes/grad-white-gold.jpg',
      category: 'Elegant',
      price: 3800,
      rating: 4.9,
      reviews: 312,
      description: 'Luxurious white cake with gold leaf accents and pearl decorations. The ultimate graduation celebration cake.',
      flavor: 'Vanilla',
      size: '3lb',
      servings: '12-15 people',
      eggless: true,
      inStock: true,
      tier: '3-Tier'
    }
  ];

  // ===== CATEGORIES =====
  const categories = ['All', 'Academic', 'Classic', 'Chocolate', 'Modern', 'Floral', 'Elegant'];

  // ===== FILTER & SORT FUNCTIONS =====
  const getFilteredCakes = () => {
    let filtered = graduationCakes;

    if (selectedCategory !== 'All') {
      filtered = filtered.filter(cake => cake.category === selectedCategory);
    }

    filtered = filtered.filter(cake => cake.price >= priceRange[0] && cake.price <= priceRange[1]);

    if (sortBy === 'price-low') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      filtered.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      filtered.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'popular') {
      filtered.sort((a, b) => b.reviews - a.reviews);
    }

    return filtered;
  };

  const filteredCakes = getFilteredCakes();

  // ===== HANDLE ADD TO CART =====
  const handleAddToCart = (cake) => {
    addToCart({
      id: cake.id,
      name: cake.name,
      price: cake.price,
      image: cake.image
    });
    alert(`🎓 "${cake.name}" added to cart!`);
  };

  // ===== HANDLE VIEW DETAILS =====
  const handleViewDetails = (cake) => {
    setSelectedCake(cake);
    setShowModal(true);
  };

  // ===== RENDER STARS =====
  const renderStars = (rating) => {
    return '⭐'.repeat(Math.floor(rating)) + (rating % 1 >= 0.5 ? '⭐' : '');
  };

  // ===== BACK TO OCCASIONS =====
  const handleBackToOccasions = () => {
    navigate('/occasions');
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
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 40%, #0f3460 70%, #d81b60 100%)',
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
        }}>🎓</div>
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '-30px',
          fontSize: '120px',
          opacity: 0.08
        }}>📚</div>
        
        <h1 style={{
          fontSize: '42px',
          color: '#ffffff',
          fontWeight: 'bold',
          marginBottom: '10px',
          position: 'relative',
          zIndex: 1
        }}>
          🎓 Graduation Cakes
        </h1>
        <p style={{
          fontSize: '18px',
          color: 'rgba(255,255,255,0.9)',
          maxWidth: '600px',
          margin: '0 auto',
          position: 'relative',
          zIndex: 1
        }}>
          Celebrate your achievement with our elegant graduation cakes
        </p>

        <div style={{
          display: 'flex',
          gap: '15px',
          justifyContent: 'center',
          flexWrap: 'wrap',
          marginTop: '15px',
          position: 'relative',
          zIndex: 1
        }}>
          <button
            onClick={handleBackToOccasions}
            style={{
              padding: '10px 25px',
              backgroundColor: 'rgba(255,255,255,0.15)',
              color: '#ffffff',
              border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: '25px',
              fontSize: '14px',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              backdropFilter: 'blur(10px)'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = 'rgba(255,255,255,0.3)';
              e.target.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = 'rgba(255,255,255,0.15)';
              e.target.style.transform = 'scale(1)';
            }}
          >
            ← Back to Occasions
          </button>
        </div>
      </div>

      {/* ===== FILTERS & CONTROLS ===== */}
      <div style={{
        backgroundColor: '#ffffff',
        padding: '20px',
        borderRadius: '16px',
        border: '1px solid #fce4ec',
        marginBottom: '25px',
        boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)'
      }}>
        
        {/* Category Tabs */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px',
          marginBottom: '15px'
        }}>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '8px 20px',
                backgroundColor: selectedCategory === cat ? '#d81b60' : '#fdf2f5',
                color: selectedCategory === cat ? '#ffffff' : '#4a1a2a',
                border: selectedCategory === cat ? 'none' : '1px solid #fce4ec',
                borderRadius: '20px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: selectedCategory === cat ? '600' : '500',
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
              {cat}
            </button>
          ))}
        </div>

        {/* Controls Row */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '15px',
          paddingTop: '15px',
          borderTop: '1px solid #fce4ec'
        }}>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '14px', color: '#5d3a4a' }}>Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{
                padding: '6px 12px',
                borderRadius: '10px',
                border: '1px solid #fce4ec',
                backgroundColor: '#fdf2f5',
                color: '#4a1a2a',
                fontSize: '13px',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="featured">Featured</option>
              <option value="popular">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => setViewMode('grid')}
              style={{
                padding: '6px 12px',
                backgroundColor: viewMode === 'grid' ? '#d81b60' : '#fdf2f5',
                color: viewMode === 'grid' ? '#ffffff' : '#4a1a2a',
                border: viewMode === 'grid' ? 'none' : '1px solid #fce4ec',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '18px',
                transition: 'all 0.3s ease'
              }}
            >
              🟦
            </button>
            <button
              onClick={() => setViewMode('list')}
              style={{
                padding: '6px 12px',
                backgroundColor: viewMode === 'list' ? '#d81b60' : '#fdf2f5',
                color: viewMode === 'list' ? '#ffffff' : '#4a1a2a',
                border: viewMode === 'list' ? 'none' : '1px solid #fce4ec',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '18px',
                transition: 'all 0.3s ease'
              }}
            >
              📋
            </button>
            <button
              onClick={() => setShowFilters(!showFilters)}
              style={{
                padding: '6px 15px',
                backgroundColor: showFilters ? '#d81b60' : '#fdf2f5',
                color: showFilters ? '#ffffff' : '#4a1a2a',
                border: showFilters ? 'none' : '1px solid #fce4ec',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                transition: 'all 0.3s ease'
              }}
            >
              {showFilters ? '✕' : '⚙️'} Filters
            </button>
          </div>
        </div>

        {/* Price Range Filter */}
        {showFilters && (
          <div style={{
            marginTop: '15px',
            padding: '15px',
            backgroundColor: '#fdf2f5',
            borderRadius: '12px',
            border: '1px solid #fce4ec'
          }}>
            <div style={{ display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '200px' }}>
                <label style={{ fontSize: '13px', color: '#4a1a2a', fontWeight: '600' }}>
                  Price Range: Rs. {priceRange[0]} - Rs. {priceRange[1]}
                </label>
                <input
                  type="range"
                  min="0"
                  max="6000"
                  step="100"
                  value={priceRange[1]}
                  onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
                  style={{
                    width: '100%',
                    accentColor: '#d81b60',
                    height: '6px',
                    marginTop: '5px'
                  }}
                />
              </div>
              <button
                onClick={() => setPriceRange([0, 6000])}
                style={{
                  padding: '6px 15px',
                  backgroundColor: 'transparent',
                  color: '#5d3a4a',
                  border: '1px solid #fce4ec',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '13px'
                }}
              >
                Reset
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ===== RESULTS COUNT ===== */}
      <div style={{
        marginBottom: '15px',
        color: '#5d3a4a',
        fontSize: '14px'
      }}>
        Showing <strong style={{ color: '#d81b60' }}>{filteredCakes.length}</strong> graduation cakes
        {selectedCategory !== 'All' && ` in "${selectedCategory}" category`}
      </div>

      {/* ===== GRADUATION CAKES GRID ===== */}
      <div style={{
        display: viewMode === 'grid' ? 'grid' : 'flex',
        flexDirection: viewMode === 'grid' ? 'unset' : 'column',
        gridTemplateColumns: viewMode === 'grid' ? 'repeat(auto-fill, minmax(280px, 1fr))' : 'unset',
        gap: '25px',
        marginBottom: '30px'
      }}>
        {filteredCakes.map(cake => (
          <div
            key={cake.id}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              overflow: 'hidden',
              border: '1px solid #fce4ec',
              boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)',
              transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
              display: viewMode === 'list' ? 'flex' : 'block',
              flexDirection: viewMode === 'list' ? 'row' : 'unset',
              cursor: 'pointer',
              position: 'relative'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-8px)';
              e.currentTarget.style.boxShadow = '0 12px 40px rgba(216, 27, 96, 0.12)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 20px rgba(216, 27, 96, 0.04)';
            }}
            onClick={() => handleViewDetails(cake)}
          >
            {/* Image */}
            <div style={{
              position: 'relative',
              height: viewMode === 'list' ? '200px' : '220px',
              minWidth: viewMode === 'list' ? '250px' : 'auto',
              overflow: 'hidden',
              backgroundColor: '#fdf2f5'
            }}>
              <img
                src={cake.image}
                alt={cake.name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transition: 'transform 0.5s ease'
                }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://via.placeholder.com/400x300/fdf2f5/d81b60?text=🎓+Graduation+Cake';
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'scale(1.05)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'scale(1)';
                }}
              />
              {/* Badges */}
              <div style={{
                position: 'absolute',
                top: '12px',
                left: '12px',
                display: 'flex',
                gap: '6px',
                flexWrap: 'wrap'
              }}>
                {cake.eggless && (
                  <span style={{
                    padding: '3px 10px',
                    backgroundColor: '#4CAF50',
                    color: '#fff',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: 'bold'
                  }}>
                    🥚 Eggless
                  </span>
                )}
                {cake.tier && (
                  <span style={{
                    padding: '3px 10px',
                    backgroundColor: '#1a1a2e',
                    color: '#fff',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: 'bold'
                  }}>
                    🎂 {cake.tier}
                  </span>
                )}
                {cake.rating >= 4.8 && (
                  <span style={{
                    padding: '3px 10px',
                    backgroundColor: '#FF9800',
                    color: '#fff',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: 'bold'
                  }}>
                    ⭐ Best Seller
                  </span>
                )}
              </div>
              {/* Quick Add to Cart */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleAddToCart(cake);
                }}
                style={{
                  position: 'absolute',
                  bottom: '12px',
                  right: '12px',
                  padding: '8px 16px',
                  backgroundColor: '#d81b60',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '20px',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 15px rgba(216, 27, 96, 0.3)'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = '#1a1a2e';
                  e.target.style.transform = 'scale(1.05)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = '#d81b60';
                  e.target.style.transform = 'scale(1)';
                }}
              >
                🛒 Add to Cart
              </button>
            </div>

            {/* Content */}
            <div style={{
              padding: viewMode === 'list' ? '20px' : '20px',
              flex: viewMode === 'list' ? 1 : 'unset'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '6px'
              }}>
                <h3 style={{
                  fontSize: '18px',
                  color: '#4a1a2a',
                  fontWeight: 'bold',
                  marginBottom: '0'
                }}>
                  {cake.name}
                </h3>
                <span style={{
                  fontSize: '18px',
                  fontWeight: 'bold',
                  color: '#d81b60'
                }}>
                  Rs. {cake.price}
                </span>
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '8px'
              }}>
                <span style={{ fontSize: '13px', color: '#FFB800' }}>
                  {renderStars(cake.rating)}
                </span>
                <span style={{ fontSize: '13px', color: '#5d3a4a' }}>
                  ({cake.reviews} reviews)
                </span>
                <span style={{
                  fontSize: '12px',
                  color: '#5d3a4a',
                  backgroundColor: '#fdf2f5',
                  padding: '2px 10px',
                  borderRadius: '10px',
                  border: '1px solid #fce4ec'
                }}>
                  {cake.category}
                </span>
              </div>

              <p style={{
                fontSize: '14px',
                color: '#5d3a4a',
                marginBottom: '10px',
                lineHeight: '1.5',
                display: viewMode === 'list' ? 'block' : '-webkit-box',
                WebkitLineClamp: viewMode === 'list' ? 'unset' : '2',
                WebkitBoxOrient: viewMode === 'list' ? 'unset' : 'vertical',
                overflow: viewMode === 'list' ? 'visible' : 'hidden'
              }}>
                {cake.description}
              </p>

              <div style={{
                display: 'flex',
                gap: '12px',
                flexWrap: 'wrap',
                fontSize: '12px',
                color: '#5d3a4a'
              }}>
                <span>🎂 {cake.servings}</span>
                <span>📏 {cake.size}</span>
                <span>🏷️ {cake.tier}</span>
                {cake.eggless && <span style={{ color: '#4CAF50' }}>✅ Eggless</span>}
              </div>

              {viewMode === 'list' && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleViewDetails(cake);
                  }}
                  style={{
                    marginTop: '12px',
                    padding: '8px 20px',
                    backgroundColor: 'transparent',
                    color: '#d81b60',
                    border: '1px solid #d81b60',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600',
                    transition: 'all 0.3s ease'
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
                  View Details →
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ===== EMPTY STATE ===== */}
      {filteredCakes.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          border: '1px solid #fce4ec'
        }}>
          <div style={{ fontSize: '64px', marginBottom: '15px' }}>🎓</div>
          <h3 style={{ fontSize: '22px', color: '#4a1a2a', marginBottom: '10px' }}>No graduation cakes found</h3>
          <p style={{ color: '#5d3a4a', marginBottom: '20px' }}>
            Try adjusting your filters or category selection
          </p>
          <button
            onClick={() => {
              setSelectedCategory('All');
              setPriceRange([0, 6000]);
            }}
            style={{
              padding: '10px 30px',
              backgroundColor: '#d81b60',
              color: '#fff',
              border: 'none',
              borderRadius: '25px',
              fontSize: '15px',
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
        marginBottom: '20px'
      }}>
        <div>
          <div style={{ fontSize: '28px' }}>🚚</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Same Day Delivery</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Order before 4 PM</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>🥚</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>100% Fresh</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Baked with love</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>🔒</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Secure Payments</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>100% safe & secure</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>🔄</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Easy Returns</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Hassle free returns</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>🕐</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>24/7 Support</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>We're here for you</div>
        </div>
      </div>

      {/* ===== DETAIL MODAL ===== */}
      {showModal && selectedCake && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
            backdropFilter: 'blur(8px)',
            animation: 'fadeIn 0.3s ease'
          }}
          onClick={() => setShowModal(false)}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              maxWidth: '650px',
              width: '100%',
              maxHeight: '90vh',
              overflow: 'auto',
              padding: '30px',
              position: 'relative',
              boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
              animation: 'slideUp 0.3s ease'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowModal(false)}
              style={{
                position: 'absolute',
                top: '15px',
                right: '20px',
                fontSize: '28px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#5d3a4a',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => e.target.style.color = '#d81b60'}
              onMouseLeave={(e) => e.target.style.color = '#5d3a4a'}
            >
              ✕
            </button>

            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '20px'
            }}>
              <img
                src={selectedCake.image}
                alt={selectedCake.name}
                style={{
                  width: '100%',
                  height: '250px',
                  objectFit: 'cover',
                  borderRadius: '12px',
                  backgroundColor: '#fdf2f5'
                }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://via.placeholder.com/600x250/fdf2f5/d81b60?text=🎓+Graduation+Cake';
                }}
              />

              <div>
                <h2 style={{
                  fontSize: '26px',
                  color: '#4a1a2a',
                  fontWeight: 'bold'
                }}>
                  {selectedCake.name}
                </h2>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  marginBottom: '10px'
                }}>
                  <span style={{ fontSize: '18px', color: '#FFB800' }}>
                    {renderStars(selectedCake.rating)}
                  </span>
                  <span style={{ color: '#5d3a4a', fontSize: '14px' }}>
                    ({selectedCake.reviews} reviews)
                  </span>
                </div>
                <p style={{
                  fontSize: '15px',
                  color: '#5d3a4a',
                  lineHeight: '1.6',
                  marginBottom: '15px'
                }}>
                  {selectedCake.description}
                </p>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '10px',
                  marginBottom: '15px'
                }}>
                  <div style={{
                    padding: '10px',
                    backgroundColor: '#fdf2f5',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec'
                  }}>
                    <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Flavor</div>
                    <div style={{ fontWeight: '600', color: '#4a1a2a' }}>{selectedCake.flavor}</div>
                  </div>
                  <div style={{
                    padding: '10px',
                    backgroundColor: '#fdf2f5',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec'
                  }}>
                    <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Serves</div>
                    <div style={{ fontWeight: '600', color: '#4a1a2a' }}>{selectedCake.servings}</div>
                  </div>
                  <div style={{
                    padding: '10px',
                    backgroundColor: '#fdf2f5',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec'
                  }}>
                    <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Size</div>
                    <div style={{ fontWeight: '600', color: '#4a1a2a' }}>{selectedCake.size}</div>
                  </div>
                  <div style={{
                    padding: '10px',
                    backgroundColor: '#fdf2f5',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec'
                  }}>
                    <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Tier</div>
                    <div style={{ fontWeight: '600', color: '#4a1a2a' }}>{selectedCake.tier}</div>
                  </div>
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: '15px',
                  borderTop: '1px solid #fce4ec'
                }}>
                  <div>
                    <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Price</div>
                    <div style={{
                      fontSize: '28px',
                      fontWeight: 'bold',
                      color: '#d81b60'
                    }}>
                      Rs. {selectedCake.price}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      handleAddToCart(selectedCake);
                      setShowModal(false);
                    }}
                    style={{
                      padding: '12px 30px',
                      backgroundColor: '#d81b60',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '12px',
                      fontSize: '16px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      boxShadow: '0 4px 20px rgba(216, 27, 96, 0.3)'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = '#1a1a2e';
                      e.target.style.transform = 'scale(1.05)';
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
            </div>
          </div>
        </div>
      )}

      {/* ===== ANIMATIONS ===== */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

    </div>
  );
}

export default GraduationCakes;