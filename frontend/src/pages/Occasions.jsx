import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function Occasions() {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  // ===== STATE =====
  const [selectedOccasion, setSelectedOccasion] = useState('Birthday');
  const [priceRange, setPriceRange] = useState([0, 10000]);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [dietaryPreference, setDietaryPreference] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showAddons, setShowAddons] = useState(false);

  // ===== OCCASIONS DATA (All Completed) =====
  const occasions = [
    { 
      id: 1, 
      name: 'Birthday', 
      icon: '🎂', 
      items: 32, 
      color: '#ff6b6b',
      bgColor: '#fff0f0',
      description: 'Make birthdays extra special with our delightful cakes and treats.',
      path: '/birthday-cakes',
      completed: true
    },
    { 
      id: 2, 
      name: 'Wedding', 
      icon: '💒', 
      items: 28, 
      color: '#d81b60',
      bgColor: '#fce4ec',
      description: 'Elegant wedding cakes and desserts for your special day.',
      path: '/wedding-cakes',
      completed: true
    },
    { 
      id: 3, 
      name: 'Anniversary', 
      icon: '💕', 
      items: 18, 
      color: '#e91e63',
      bgColor: '#fce4ec',
      description: 'Celebrate love with our romantic anniversary treats.',
      path: '/anniversary-cakes',
      completed: true
    },
    { 
      id: 4, 
      name: 'Graduation', 
      icon: '🎓', 
      items: 15, 
      color: '#1a1a2e',
      bgColor: '#e8eaf6',
      description: 'Celebrate achievements with our special graduation cakes.',
      path: '/graduation-cakes',
      completed: true
    },
    { 
      id: 5, 
      name: 'Party', 
      icon: '🎉', 
      items: 25, 
      color: '#9C27B0',
      bgColor: '#f3e5f5',
      description: 'Make your party unforgettable with our colorful and fun party cakes!',
      path: '/party-cakes',
      completed: true
    }
  ];

  // ===== ADD-ONS DATA =====
  const addons = [
    { id: 1, name: 'Greeting Card', icon: '💌', price: 50, desc: 'Personalized message card' },
    { id: 2, name: 'Number Candles', icon: '🕯️', price: 30, desc: '0-9 number candles' },
    { id: 3, name: 'Cake Topper', icon: '🎀', price: 150, desc: 'Beautiful cake toppers' },
    { id: 4, name: 'Premium Gift Wrap', icon: '🎁', price: 100, desc: 'Elegant gift wrapping' }
  ];

  // ===== FILTER OPTIONS =====
  const typeOptions = ['Cakes', 'Desserts', 'Combos', 'Gift Hampers'];
  const dietaryOptions = ['Eggless', 'Gluten-Free', 'Vegan', 'Sugar-Free'];

  // ===== HANDLE FILTERS =====
  const toggleType = (type) => {
    if (selectedTypes.includes(type)) {
      setSelectedTypes(selectedTypes.filter(t => t !== type));
    } else {
      setSelectedTypes([...selectedTypes, type]);
    }
  };

  const applyFilters = () => {
    alert('✅ Filters applied!');
    setShowFilters(false);
  };

  // ===== HANDLE ADD TO CART =====
  const handleAddToCart = (item) => {
    const cake = {
      id: Date.now(),
      name: item.name,
      price: item.price,
      image: '/images/cakes/birthday-chocolate.jpg'
    };
    addToCart(cake, { type: 'addon' });
    alert(`🛒 "${item.name}" added to cart!`);
  };

  // ===== HANDLE VIEW OCCASION ITEMS =====
  const handleViewItems = (occasion) => {
    if (occasion.completed) {
      if (occasion.path) {
        navigate(occasion.path);
      }
    }
  };

  // ===== GET OCCASION BY NAME =====
  const getOccasionByName = (name) => {
    return occasions.find(o => o.name === name);
  };

  const selectedOccasionData = getOccasionByName(selectedOccasion);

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
          opacity: 0.1
        }}>🎂</div>
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '-30px',
          fontSize: '120px',
          opacity: 0.1
        }}>🧁</div>
        
        <h1 style={{
          fontSize: '42px',
          color: '#ffffff',
          fontWeight: 'bold',
          marginBottom: '10px',
          position: 'relative',
          zIndex: 1
        }}>
          🎉 Make Every Moment Special
        </h1>
        <p style={{
          fontSize: '18px',
          color: 'rgba(255,255,255,0.9)',
          maxWidth: '600px',
          margin: '0 auto 20px',
          position: 'relative',
          zIndex: 1
        }}>
          Celebrate Every Occasion. Find the perfect cake, dessert or gift for every special moment in your life. Because every occasion deserves something sweet!
        </p>
        <button
          onClick={() => navigate('/products')}
          style={{
            padding: '12px 35px',
            backgroundColor: '#ffffff',
            color: '#d81b60',
            border: 'none',
            borderRadius: '30px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            position: 'relative',
            zIndex: 1,
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)'
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'scale(1.05)';
            e.target.style.boxShadow = '0 8px 30px rgba(0,0,0,0.2)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'scale(1)';
            e.target.style.boxShadow = '0 4px 20px rgba(0,0,0,0.15)';
          }}
        >
          Explore Occasions →
        </button>
      </div>

      {/* ===== SECTION TITLE ===== */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px',
        flexWrap: 'wrap',
        gap: '15px'
      }}>
        <h2 style={{
          fontSize: '28px',
          color: '#4a1a2a',
          fontWeight: 'bold'
        }}>
          Choose an Occasion
        </h2>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setShowFilters(!showFilters)}
            style={{
              padding: '8px 20px',
              backgroundColor: showFilters ? '#d81b60' : '#ffffff',
              color: showFilters ? '#ffffff' : '#4a1a2a',
              border: showFilters ? 'none' : '1px solid #fce4ec',
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.3s ease'
            }}
          >
            {showFilters ? '✕ Hide Filters' : '⚙️ Filter Occasions'}
          </button>
        </div>
      </div>

      {/* ===== FILTERS PANEL ===== */}
      {showFilters && (
        <div style={{
          backgroundColor: '#ffffff',
          padding: '25px',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          marginBottom: '25px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.04)'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '20px'
          }}>
            {/* Price Range */}
            <div>
              <h4 style={{ fontSize: '14px', color: '#4a1a2a', marginBottom: '10px', fontWeight: 'bold' }}>
                💰 Price Range
              </h4>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <input
                  type="range"
                  min="0"
                  max="10000"
                  step="500"
                  value={priceRange[1]}
                  onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
                  style={{
                    flex: 1,
                    accentColor: '#d81b60',
                    height: '6px'
                  }}
                />
                <span style={{ fontSize: '14px', color: '#d81b60', fontWeight: 'bold', minWidth: '80px' }}>
                  Rs. {priceRange[1]}
                </span>
              </div>
            </div>

            {/* Type */}
            <div>
              <h4 style={{ fontSize: '14px', color: '#4a1a2a', marginBottom: '10px', fontWeight: 'bold' }}>
                📂 Type
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {typeOptions.map(type => (
                  <button
                    key={type}
                    onClick={() => toggleType(type)}
                    style={{
                      padding: '4px 12px',
                      backgroundColor: selectedTypes.includes(type) ? '#d81b60' : '#fdf2f5',
                      color: selectedTypes.includes(type) ? '#ffffff' : '#4a1a2a',
                      border: selectedTypes.includes(type) ? 'none' : '1px solid #fce4ec',
                      borderRadius: '15px',
                      fontSize: '12px',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Dietary Preference */}
            <div>
              <h4 style={{ fontSize: '14px', color: '#4a1a2a', marginBottom: '10px', fontWeight: 'bold' }}>
                🥗 Dietary Preference
              </h4>
              <select
                value={dietaryPreference}
                onChange={(e) => setDietaryPreference(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: '10px',
                  border: '1px solid #fce4ec',
                  backgroundColor: '#fdf2f5',
                  fontSize: '14px',
                  color: '#4a1a2a',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="">All</option>
                {dietaryOptions.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '20px', justifyContent: 'flex-end' }}>
            <button
              onClick={() => {
                setPriceRange([0, 10000]);
                setSelectedTypes([]);
                setDietaryPreference('');
              }}
              style={{
                padding: '8px 20px',
                backgroundColor: 'transparent',
                color: '#5d3a4a',
                border: '1px solid #fce4ec',
                borderRadius: '10px',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              Reset
            </button>
            <button
              onClick={applyFilters}
              style={{
                padding: '8px 25px',
                backgroundColor: '#d81b60',
                color: '#ffffff',
                border: 'none',
                borderRadius: '10px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 'bold'
              }}
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}

      {/* ===== OCCASIONS GRID ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '20px',
        marginBottom: '30px'
      }}>
        {occasions.map(occasion => (
          <div
            key={occasion.id}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              padding: '25px',
              border: `2px solid ${selectedOccasion === occasion.name ? '#d81b60' : '#fce4ec'}`,
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: selectedOccasion === occasion.name ? '0 8px 30px rgba(216, 27, 96, 0.12)' : '0 2px 10px rgba(0,0,0,0.04)',
              position: 'relative',
              overflow: 'hidden'
            }}
            onClick={() => setSelectedOccasion(occasion.name)}
            onMouseEnter={(e) => {
              if (selectedOccasion !== occasion.name) {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.08)';
              }
            }}
            onMouseLeave={(e) => {
              if (selectedOccasion !== occasion.name) {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.04)';
              }
            }}
          >
            {selectedOccasion === occasion.name && (
              <div style={{
                position: 'absolute',
                top: '10px',
                right: '10px',
                backgroundColor: '#d81b60',
                color: '#fff',
                padding: '2px 12px',
                borderRadius: '12px',
                fontSize: '11px',
                fontWeight: 'bold'
              }}>
                Selected
              </div>
            )}

            {/* Status Badge - All Completed Now */}
            <div style={{
              position: 'absolute',
              top: '10px',
              left: '10px',
              backgroundColor: '#4CAF50',
              color: '#fff',
              padding: '2px 12px',
              borderRadius: '12px',
              fontSize: '10px',
              fontWeight: 'bold'
            }}>
              ✅ Available
            </div>

            <div style={{
              fontSize: '48px',
              marginBottom: '10px',
              marginTop: '20px'
            }}>
              {occasion.icon}
            </div>
            <h3 style={{
              fontSize: '20px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '5px'
            }}>
              {occasion.name}
            </h3>
            <p style={{
              fontSize: '13px',
              color: '#5d3a4a',
              marginBottom: '12px'
            }}>
              {occasion.description}
            </p>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span style={{
                fontSize: '13px',
                color: '#8a6d5a'
              }}>
                📦 {occasion.items} Items
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleViewItems(occasion);
                }}
                style={{
                  padding: '6px 16px',
                  backgroundColor: occasion.color,
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'scale(1.05)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'scale(1)';
                }}
              >
                Explore →
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ===== FEATURES BANNER ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '15px',
        padding: '25px',
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        border: '1px solid #fce4ec',
        marginBottom: '30px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '32px' }}>🎨</div>
          <h4 style={{ fontSize: '15px', color: '#4a1a2a', fontWeight: 'bold' }}>Custom Designs</h4>
          <p style={{ fontSize: '13px', color: '#5d3a4a' }}>Personalized for you</p>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '32px' }}>🥚</div>
          <h4 style={{ fontSize: '15px', color: '#4a1a2a', fontWeight: 'bold' }}>Fresh & Delicious</h4>
          <p style={{ fontSize: '13px', color: '#5d3a4a' }}>100% Eggless options</p>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '32px' }}>🚚</div>
          <h4 style={{ fontSize: '15px', color: '#4a1a2a', fontWeight: 'bold' }}>Fast Delivery</h4>
          <p style={{ fontSize: '13px', color: '#5d3a4a' }}>Same day delivery</p>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '32px' }}>💰</div>
          <h4 style={{ fontSize: '15px', color: '#4a1a2a', fontWeight: 'bold' }}>Affordable Prices</h4>
          <p style={{ fontSize: '13px', color: '#5d3a4a' }}>Best value for money</p>
        </div>
      </div>

      {/* ===== SELECTED OCCASION DETAILS ===== */}
      {selectedOccasion && selectedOccasionData && (
        <div style={{
          backgroundColor: '#ffffff',
          padding: '30px',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          marginBottom: '30px'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
            flexWrap: 'wrap',
            gap: '15px'
          }}>
            <div>
              <span style={{ fontSize: '32px' }}>
                {selectedOccasionData.icon}
              </span>
              <h3 style={{
                fontSize: '24px',
                color: '#4a1a2a',
                fontWeight: 'bold',
                display: 'inline-block',
                marginLeft: '10px'
              }}>
                {selectedOccasion} Celebration 🎉
              </h3>
            </div>
            <button
              onClick={() => handleViewItems(selectedOccasionData)}
              style={{
                padding: '10px 25px',
                backgroundColor: '#d81b60',
                color: '#ffffff',
                border: 'none',
                borderRadius: '25px',
                fontSize: '15px',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'scale(1.05)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'scale(1)';
              }}
            >
              View All {selectedOccasion} Items →
            </button>
          </div>

          <p style={{
            fontSize: '15px',
            color: '#5d3a4a',
            marginBottom: '20px'
          }}>
            Make {selectedOccasion.toLowerCase()} extra special with our delightful cakes and treats.
          </p>

          {/* Feature badges */}
          <div style={{
            display: 'flex',
            gap: '15px',
            flexWrap: 'wrap'
          }}>
            <span style={{
              padding: '6px 16px',
              backgroundColor: '#fdf2f5',
              borderRadius: '20px',
              fontSize: '13px',
              color: '#4a1a2a',
              border: '1px solid #fce4ec'
            }}>
              🎨 Custom Designs
            </span>
            <span style={{
              padding: '6px 16px',
              backgroundColor: '#fdf2f5',
              borderRadius: '20px',
              fontSize: '13px',
              color: '#4a1a2a',
              border: '1px solid #fce4ec'
            }}>
              🥚 Fresh & Delicious
            </span>
            <span style={{
              padding: '6px 16px',
              backgroundColor: '#fdf2f5',
              borderRadius: '20px',
              fontSize: '13px',
              color: '#4a1a2a',
              border: '1px solid #fce4ec'
            }}>
              🚚 Fast Delivery
            </span>
            <span style={{
              padding: '6px 16px',
              backgroundColor: '#fdf2f5',
              borderRadius: '20px',
              fontSize: '13px',
              color: '#4a1a2a',
              border: '1px solid #fce4ec'
            }}>
              💰 Affordable Prices
            </span>
          </div>
        </div>
      )}

      {/* ===== ADD-ONS SECTION ===== */}
      <div style={{
        backgroundColor: '#ffffff',
        padding: '25px',
        borderRadius: '16px',
        border: '1px solid #fce4ec',
        marginBottom: '25px'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '15px',
          flexWrap: 'wrap',
          gap: '10px'
        }}>
          <h3 style={{
            fontSize: '20px',
            color: '#4a1a2a',
            fontWeight: 'bold'
          }}>
            🎁 Add Extras
          </h3>
          <button
            onClick={() => setShowAddons(!showAddons)}
            style={{
              padding: '6px 16px',
              backgroundColor: showAddons ? '#d81b60' : '#fdf2f5',
              color: showAddons ? '#ffffff' : '#4a1a2a',
              border: showAddons ? 'none' : '1px solid #fce4ec',
              borderRadius: '15px',
              cursor: 'pointer',
              fontSize: '13px'
            }}
          >
            {showAddons ? 'Hide Extras' : 'Show Extras'}
          </button>
        </div>

        {showAddons && (
          <div>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '15px'
            }}>
              Add extras to make your celebration unforgettable!
            </p>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: '15px'
            }}>
              {addons.map(addon => (
                <div
                  key={addon.id}
                  style={{
                    padding: '15px',
                    backgroundColor: '#fdf2f5',
                    borderRadius: '12px',
                    border: '1px solid #fce4ec',
                    textAlign: 'center',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-3px)';
                    e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.06)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <div style={{ fontSize: '28px' }}>{addon.icon}</div>
                  <h4 style={{
                    fontSize: '15px',
                    color: '#4a1a2a',
                    fontWeight: 'bold',
                    marginTop: '5px'
                  }}>
                    {addon.name}
                  </h4>
                  <p style={{
                    fontSize: '12px',
                    color: '#5d3a4a'
                  }}>
                    {addon.desc}
                  </p>
                  <p style={{
                    fontSize: '16px',
                    color: '#d81b60',
                    fontWeight: 'bold',
                    margin: '8px 0'
                  }}>
                    Rs. {addon.price}
                  </p>
                  <button
                    onClick={() => handleAddToCart(addon)}
                    style={{
                      padding: '6px 20px',
                      backgroundColor: '#ffffff',
                      color: '#d81b60',
                      border: '1px solid #d81b60',
                      borderRadius: '15px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: '600',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = '#d81b60';
                      e.target.style.color = '#ffffff';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = '#ffffff';
                      e.target.style.color = '#d81b60';
                    }}
                  >
                    Add to Cart
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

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

      {/* ===== FOOTER ===== */}
      <div style={{
        marginTop: '20px',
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

export default Occasions;