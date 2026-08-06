import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function Recommendations() {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  // ===== COMPLETE CAKE DATABASE WITH ALL EVENTS =====
  const allCakes = [
    // ===== BIRTHDAY CAKES (8) =====
    { 
      id: 1, 
      name: 'Chocolate Dream', 
      category: 'birthday', 
      price: 1500, 
      flavor: 'Chocolate', 
      rating: 4.8, 
      image: '/images/cakes/birthday-chocolate.jpg', 
      popularity: 95,
      description: 'Rich chocolate cake with ganache filling',
      servings: '6-8 people',
      tags: ['best seller', 'popular', 'chocolate lover'],
      eggless: true
    },
    { 
      id: 2, 
      name: 'Vanilla Bliss', 
      category: 'birthday', 
      price: 1200, 
      flavor: 'Vanilla', 
      rating: 4.5, 
      image: '/images/cakes/birthday-vanilla.jpg', 
      popularity: 80,
      description: 'Classic vanilla cake with buttercream frosting',
      servings: '4-6 people',
      tags: ['classic', 'simple'],
      eggless: true
    },
    { 
      id: 3, 
      name: 'Strawberry Heaven', 
      category: 'birthday', 
      price: 1800, 
      flavor: 'Strawberry', 
      rating: 4.9, 
      image: '/images/cakes/birthday-strawberry.jpg', 
      popularity: 90,
      description: 'Fresh strawberry cake with cream cheese frosting',
      servings: '6-8 people',
      tags: ['popular', 'fruity'],
      eggless: true
    },
    { 
      id: 4, 
      name: 'Rainbow Magic', 
      category: 'birthday', 
      price: 2000, 
      flavor: 'Vanilla', 
      rating: 4.7, 
      image: '/images/cakes/birthday-rainbow.jpg', 
      popularity: 85,
      description: 'Colorful rainbow layers with vanilla buttercream',
      servings: '8-10 people',
      tags: ['colorful', 'fun'],
      eggless: false
    },
    { 
      id: 5, 
      name: 'Caramel Crunch', 
      category: 'birthday', 
      price: 1900, 
      flavor: 'Vanilla', 
      rating: 4.6, 
      image: '/images/cakes/birthday-caramel.jpg', 
      popularity: 78,
      description: 'Vanilla cake with caramel sauce and crunch',
      servings: '6-8 people',
      tags: ['crunchy', 'caramel'],
      eggless: true
    },
    { 
      id: 6, 
      name: 'Mango Tango', 
      category: 'birthday', 
      price: 2100, 
      flavor: 'Vanilla', 
      rating: 4.5, 
      image: '/images/cakes/birthday-mango.jpg', 
      popularity: 72,
      description: 'Mango infused cake with cream cheese',
      servings: '6-8 people',
      tags: ['fruity', 'tropical'],
      eggless: true
    },
    { 
      id: 7, 
      name: 'Cookies & Cream', 
      category: 'birthday', 
      price: 1700, 
      flavor: 'Vanilla', 
      rating: 4.8, 
      image: '/images/cakes/birthday-cookies.jpg', 
      popularity: 88,
      description: 'Vanilla cake with crushed Oreo cookies',
      servings: '6-8 people',
      tags: ['cookies', 'popular'],
      eggless: false
    },
    { 
      id: 8, 
      name: 'Fruit Garden', 
      category: 'birthday', 
      price: 2200, 
      flavor: 'Vanilla', 
      rating: 4.4, 
      image: '/images/cakes/birthday-fruit.jpg', 
      popularity: 70,
      description: 'Fresh fruit cake with seasonal berries',
      servings: '8-10 people',
      tags: ['fruity', 'fresh'],
      eggless: true
    },

    // ===== WEDDING CAKES (5) =====
    { 
      id: 9, 
      name: 'Chocolate Romance', 
      category: 'wedding', 
      price: 2400, 
      flavor: 'Chocolate', 
      rating: 4.8, 
      image: '/images/cakes/wedding-chocolate.jpg', 
      popularity: 85,
      description: 'Decadent chocolate cake with chocolate fudge',
      servings: '10-15 people',
      tags: ['chocolate', 'romantic'],
      eggless: false
    },
    { 
      id: 10, 
      name: 'Golden Dream', 
      category: 'wedding', 
      price: 3000, 
      flavor: 'Vanilla', 
      rating: 4.9, 
      image: '/images/cakes/wedding-gold.jpg', 
      popularity: 90,
      description: 'Luxurious gold leaf wedding cake',
      servings: '12-20 people',
      tags: ['premium', 'luxury'],
      eggless: true
    },
    { 
      id: 11, 
      name: 'Pearl Elegance', 
      category: 'wedding', 
      price: 2800, 
      flavor: 'Red Velvet', 
      rating: 4.8, 
      image: '/images/cakes/wedding-pearl.jpg', 
      popularity: 87,
      description: 'Elegant pearl-themed red velvet cake',
      servings: '10-16 people',
      tags: ['elegant', 'premium'],
      eggless: false
    },
    { 
      id: 12, 
      name: 'Red Velvet Royal', 
      category: 'wedding', 
      price: 2200, 
      flavor: 'Red Velvet', 
      rating: 4.9, 
      image: '/images/cakes/wedding-red-velvet.jpg', 
      popularity: 88,
      description: 'Royal red velvet cake with cream cheese',
      servings: '8-12 people',
      tags: ['royal', 'premium'],
      eggless: false
    },
    { 
      id: 13, 
      name: 'Rose Garden', 
      category: 'wedding', 
      price: 2600, 
      flavor: 'Strawberry', 
      rating: 4.7, 
      image: '/images/cakes/wedding-rose.jpg', 
      popularity: 82,
      description: 'Rose-themed cake with strawberry filling',
      servings: '12-18 people',
      tags: ['romantic', 'elegant'],
      eggless: true
    },

    // ===== ANNIVERSARY CAKES (5) =====
    { 
      id: 14, 
      name: 'Fruit Symphony', 
      category: 'anniversary', 
      price: 2700, 
      flavor: 'Vanilla', 
      rating: 4.6, 
      image: '/images/cakes/anniversary-fruit.jpg', 
      popularity: 78,
      description: 'Fresh fruit cake with mixed berries',
      servings: '8-12 people',
      tags: ['fruity', 'fresh'],
      eggless: true
    },
    { 
      id: 15, 
      name: 'Passionate Red', 
      category: 'anniversary', 
      price: 2400, 
      flavor: 'Red Velvet', 
      rating: 4.8, 
      image: '/images/cakes/anniversary-red.png', 
      popularity: 85,
      description: 'Bold red velvet cake with passion fruit',
      servings: '6-10 people',
      tags: ['romantic', 'passionate'],
      eggless: false
    },
    { 
      id: 16, 
      name: 'Strawberry Romance', 
      category: 'anniversary', 
      price: 2500, 
      flavor: 'Strawberry', 
      rating: 4.9, 
      image: '/images/cakes/anniversary-strawberry.jpg', 
      popularity: 88,
      description: 'Fresh strawberry cake with champagne cream',
      servings: '6-10 people',
      tags: ['popular', 'romantic'],
      eggless: true
    },
    { 
      id: 17, 
      name: 'Velvet Affair', 
      category: 'anniversary', 
      price: 2600, 
      flavor: 'Red Velvet', 
      rating: 4.7, 
      image: '/images/cakes/anniversary-velvet.jpg', 
      popularity: 80,
      description: 'Elegant red velvet cake with mascarpone',
      servings: '6-10 people',
      tags: ['elegant', 'romantic'],
      eggless: false
    },
    { 
      id: 18, 
      name: 'Anniversary Special', 
      category: 'anniversary', 
      price: 2300, 
      flavor: 'Chocolate', 
      rating: 4.6, 
      image: '/images/cakes/anniversary-cake.png', 
      popularity: 76,
      description: 'Special anniversary cake with chocolate ganache',
      servings: '6-10 people',
      tags: ['special', 'premium'],
      eggless: true
    },

    // ===== GRADUATION CAKES (6) =====
    { 
      id: 19, 
      name: 'Book Stack Cake', 
      category: 'graduation', 
      price: 3200, 
      flavor: 'Chocolate', 
      rating: 4.9, 
      image: '/images/cakes/grad-book-stack.jpg', 
      popularity: 92,
      description: 'Creative book stack design with graduation cap topper',
      servings: '8-10 people',
      tags: ['academic', 'popular'],
      eggless: true
    },
    { 
      id: 20, 
      name: 'Cap & Diploma Cake', 
      category: 'graduation', 
      price: 2800, 
      flavor: 'Vanilla', 
      rating: 4.8, 
      image: '/images/cakes/grad-cap-diploma.jpg', 
      popularity: 88,
      description: 'Classic graduation cake with cap and diploma decorations',
      servings: '8-10 people',
      tags: ['classic', 'elegant'],
      eggless: true
    },
    { 
      id: 21, 
      name: 'Chocolate Drip Grad Cake', 
      category: 'graduation', 
      price: 3500, 
      flavor: 'Chocolate', 
      rating: 4.9, 
      image: '/images/cakes/grad-chocolate-drip.jpg', 
      popularity: 90,
      description: 'Decadent chocolate drip cake with gold sprinkles',
      servings: '8-10 people',
      tags: ['popular', 'chocolate lover'],
      eggless: false
    },
    { 
      id: 22, 
      name: 'Class of 2025 Cake', 
      category: 'graduation', 
      price: 3000, 
      flavor: 'Vanilla', 
      rating: 4.7, 
      image: '/images/cakes/grad-class-of-2025.jpg', 
      popularity: 85,
      description: 'Modern cake featuring "Class of 2025" design',
      servings: '8-10 people',
      tags: ['modern', 'elegant'],
      eggless: true
    },
    { 
      id: 23, 
      name: 'Pastel Floral Grad Cake', 
      category: 'graduation', 
      price: 3400, 
      flavor: 'Strawberry', 
      rating: 4.8, 
      image: '/images/cakes/grad-pastel-floral.jpg', 
      popularity: 86,
      description: 'Beautiful pastel cake with fresh floral decorations',
      servings: '8-10 people',
      tags: ['floral', 'elegant'],
      eggless: true
    },
    { 
      id: 24, 
      name: 'White & Gold Grad Cake', 
      category: 'graduation', 
      price: 3800, 
      flavor: 'Vanilla', 
      rating: 4.9, 
      image: '/images/cakes/grad-white-gold.jpg', 
      popularity: 92,
      description: 'Luxurious white cake with gold leaf accents',
      servings: '12-15 people',
      tags: ['luxury', 'popular'],
      eggless: true
    },

    // ===== PARTY CAKES (6) =====
    { 
      id: 25, 
      name: 'Balloon Celebration Cake', 
      category: 'party', 
      price: 2600, 
      flavor: 'Strawberry', 
      rating: 4.6, 
      image: '/images/cakes/party-balloon-cake.jpg', 
      popularity: 82,
      description: 'Colorful cake with balloon decorations and festive frosting',
      servings: '8-10 people',
      tags: ['colorful', 'fun'],
      eggless: true
    },
    { 
      id: 26, 
      name: 'Chocolate Shard Party Cake', 
      category: 'party', 
      price: 3500, 
      flavor: 'Chocolate', 
      rating: 4.8, 
      image: '/images/cakes/party-chocolate-shard.jpg', 
      popularity: 88,
      description: 'Dramatic chocolate shard cake with gold sprinkles',
      servings: '8-10 people',
      tags: ['popular', 'chocolate lover'],
      eggless: false
    },
    { 
      id: 27, 
      name: 'Ice Cream Drip Cake', 
      category: 'party', 
      price: 2700, 
      flavor: 'Chocolate', 
      rating: 4.7, 
      image: '/images/cakes/party-ice-cream-drip.jpg', 
      popularity: 85,
      description: 'Playful cake with melting ice cream effect',
      servings: '8-10 people',
      tags: ['fun', 'popular'],
      eggless: false
    },
    { 
      id: 28, 
      name: 'Music Theme Party Cake', 
      category: 'party', 
      price: 2900, 
      flavor: 'Chocolate', 
      rating: 4.8, 
      image: '/images/cakes/party-music-cake.jpg', 
      popularity: 84,
      description: 'Melodious music-themed cake with musical notes',
      servings: '8-10 people',
      tags: ['themed', 'popular'],
      eggless: false
    },
    { 
      id: 29, 
      name: 'Unicorn Party Cake', 
      category: 'party', 
      price: 3200, 
      flavor: 'Strawberry', 
      rating: 4.9, 
      image: '/images/cakes/party-unicorn.jpg', 
      popularity: 92,
      description: 'Magical unicorn cake with rainbow mane and gold horn',
      servings: '8-10 people',
      tags: ['popular', 'colorful'],
      eggless: false
    },
    { 
      id: 30, 
      name: 'Vintage Lace Party Cake', 
      category: 'party', 
      price: 3200, 
      flavor: 'Vanilla', 
      rating: 4.8, 
      image: '/images/cakes/party-vintage-lace.jpg', 
      popularity: 86,
      description: 'Elegant vintage lace cake with intricate patterns',
      servings: '8-10 people',
      tags: ['elegant', 'classic'],
      eggless: true
    }
  ];

  // ===== STATE =====
  const [eventType, setEventType] = useState('birthday');
  const [budget, setBudget] = useState(2500);
  const [favoriteFlavor, setFavoriteFlavor] = useState('Chocolate');
  const [servings, setServings] = useState(6);
  const [selectedCake, setSelectedCake] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [recommendations, setRecommendations] = useState([]);

  // ===== RECOMMENDATION ENGINE =====
  const getRecommendations = () => {
    let results = [...allCakes];
    
    // Filter by event type
    results = results.filter(cake => cake.category === eventType);
    
    // Filter by budget
    results = results.filter(cake => cake.price <= budget);
    
    // Filter by servings
    results = results.filter(cake => {
      const min = parseInt(cake.servings.split('-')[0]);
      return min <= servings;
    });

    // Score each cake
    const scored = results.map(cake => {
      let score = 0;
      
      // Event match (30 points)
      if (cake.category === eventType) score += 30;
      
      // Budget optimization (25 points)
      const budgetRatio = cake.price / budget;
      if (budgetRatio <= 0.7) score += 25;
      else if (budgetRatio <= 0.9) score += 20;
      else if (budgetRatio <= 1) score += 15;
      
      // Flavor match (20 points)
      if (cake.flavor === favoriteFlavor) score += 20;
      
      // Rating (15 points)
      score += (cake.rating / 5) * 15;
      
      // Popularity (10 points)
      score += (cake.popularity / 100) * 10;
      
      // Eggless bonus (5 points)
      if (cake.eggless) score += 5;
      
      return { ...cake, score: Math.round(score) };
    });

    // Sort by score (highest first)
    scored.sort((a, b) => b.score - a.score);
    
    return scored.slice(0, 8);
  };

  // ===== UPDATE RECOMMENDATIONS WHEN FILTERS CHANGE =====
  useEffect(() => {
    const results = getRecommendations();
    setRecommendations(results);
  }, [eventType, budget, favoriteFlavor, servings]);

  // ===== HANDLE ADD TO CART =====
  const handleAddToCart = (cake) => {
    const cakeItem = {
      id: cake.id,
      name: cake.name,
      price: cake.price,
      image: cake.image
    };
    const customization = {
      size: '2lb',
      flavor: cake.flavor || 'Chocolate',
      message: '',
      toppings: []
    };
    addToCart(cakeItem, customization);
    alert('🎉 "' + cake.name + '" added to cart!');
  };

  // ===== GET CATEGORY COUNT =====
  const getCategoryCount = (category) => {
    return allCakes.filter(c => c.category === category).length;
  };

  // ===== GET OCCASION EMOJI =====
  const getOccasionEmoji = (category) => {
    const map = {
      'birthday': '🎂',
      'wedding': '💒',
      'anniversary': '💕',
      'graduation': '🎓',
      'party': '🎉'
    };
    return map[category] || '🎂';
  };

  // ===== GET OCCASION LABEL =====
  const getOccasionLabel = (category) => {
    const map = {
      'birthday': 'Birthday',
      'wedding': 'Wedding',
      'anniversary': 'Anniversary',
      'graduation': 'Graduation',
      'party': 'Party'
    };
    return map[category] || category;
  };

  // ===== RENDER STARS =====
  const renderStars = (rating) => {
    let stars = '';
    for (let i = 0; i < Math.floor(rating); i++) {
      stars += '⭐';
    }
    if (rating % 1 >= 0.5) {
      stars += '⭐';
    }
    return stars;
  };

  // ===== GET EVENT OPTIONS =====
  const eventOptions = [
    { value: 'birthday', label: '🎂 Birthday', count: getCategoryCount('birthday') },
    { value: 'wedding', label: '💒 Wedding', count: getCategoryCount('wedding') },
    { value: 'anniversary', label: '💕 Anniversary', count: getCategoryCount('anniversary') },
    { value: 'graduation', label: '🎓 Graduation', count: getCategoryCount('graduation') },
    { value: 'party', label: '🎉 Party', count: getCategoryCount('party') }
  ];

  // ===== GET FLAVOR OPTIONS =====
  const flavorOptions = ['Chocolate', 'Vanilla', 'Strawberry', 'Red Velvet'];

  // ===== MODAL =====
  const CakeModal = ({ cake, onClose }) => {
    if (!cake) return null;
    return (
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.6)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1000, padding: '20px'
      }} onClick={onClose}>
        <div style={{
          backgroundColor: '#ffffff', borderRadius: '20px',
          maxWidth: '500px', width: '100%', padding: '35px',
          boxShadow: '0 30px 80px rgba(0,0,0,0.3)',
          position: 'relative'
        }} onClick={(e) => e.stopPropagation()}>
          <button onClick={onClose} style={{
            position: 'absolute', top: '15px', right: '20px',
            fontSize: '28px', background: 'none', border: 'none',
            cursor: 'pointer', color: '#5d3a4a'
          }}>
            ✕
          </button>

          <div style={{ textAlign: 'center' }}>
            <img 
              src={cake.image} 
              alt={cake.name}
              style={{
                width: '180px', height: '180px', objectFit: 'cover',
                borderRadius: '50%', boxShadow: '0 8px 30px rgba(0,0,0,0.15)',
                border: '3px solid #fce4ec',
                backgroundColor: '#fdf2f5'
              }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://via.placeholder.com/180x180/fdf2f5/d81b60?text=🎂';
              }}
            />
            <h2 style={{ fontSize: '26px', color: '#4a1a2a', marginTop: '15px', fontWeight: 'bold' }}>
              {cake.name}
            </h2>
            <p style={{ color: '#5d3a4a', marginBottom: '10px' }}>{cake.description}</p>

            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '4px',
              marginBottom: '10px'
            }}>
              <span style={{ fontSize: '16px', color: '#FFB800' }}>{renderStars(cake.rating)}</span>
            </div>

            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
              gap: '10px', marginBottom: '20px',
              backgroundColor: '#fdf2f5', borderRadius: '12px', padding: '15px',
              border: '1px solid #fce4ec'
            }}>
              <div>
                <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Flavor</div>
                <div style={{ fontWeight: 'bold', color: '#4a1a2a' }}>{cake.flavor}</div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Servings</div>
                <div style={{ fontWeight: 'bold', color: '#4a1a2a' }}>{cake.servings}</div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Eggless</div>
                <div style={{ fontWeight: 'bold', color: cake.eggless ? '#4CAF50' : '#f44336' }}>
                  {cake.eggless ? '✅ Yes' : '❌ No'}
                </div>
              </div>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px',
              padding: '12px 0',
              borderTop: '2px solid #fce4ec',
              borderBottom: '2px solid #fce4ec'
            }}>
              <div>
                <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Price</div>
                <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#d81b60' }}>
                  Rs. {cake.price}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Match Score</div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4CAF50' }}>
                  {cake.score}%
                </div>
              </div>
            </div>

            <button
              style={{
                width: '100%', padding: '14px',
                backgroundColor: '#d81b60', color: '#ffffff',
                border: 'none', borderRadius: '12px', fontSize: '16px',
                fontWeight: 'bold', cursor: 'pointer',
                boxShadow: '0 4px 20px rgba(216,27,96,0.25)'
              }}
              onMouseEnter={(e) => { 
                e.target.style.backgroundColor = '#ad1457'; 
              }}
              onMouseLeave={(e) => { 
                e.target.style.backgroundColor = '#d81b60'; 
              }}
              onClick={() => {
                handleAddToCart(cake);
                onClose();
              }}
            >
              🛒 Add to Cart
            </button>
          </div>
        </div>
      </div>
    );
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
        }}>🤖</div>
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '-30px',
          fontSize: '120px',
          opacity: 0.08
        }}>🎂</div>
        
        <h1 style={{
          fontSize: '38px',
          color: '#ffffff',
          fontWeight: 'bold',
          marginBottom: '8px',
          position: 'relative',
          zIndex: 1
        }}>
          🤖 AI Cake Recommendations
        </h1>
        <p style={{
          fontSize: '16px',
          color: 'rgba(255,255,255,0.9)',
          maxWidth: '600px',
          margin: '0 auto',
          position: 'relative',
          zIndex: 1
        }}>
          Our smart AI analyzes your preferences and finds the perfect cake from {allCakes.length}+ delicious options!
        </p>
      </div>

      {/* ===== FILTERS ===== */}
      <div style={{
        backgroundColor: '#ffffff', 
        padding: '25px', 
        borderRadius: '16px',
        border: '1px solid #fce4ec',
        boxShadow: '0 4px 20px rgba(216, 27, 96, 0.06)', 
        marginBottom: '25px'
      }}>
        <div style={{
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: '15px'
        }}>
          <div>
            <label style={{ fontWeight: '600', fontSize: '14px', color: '#4a1a2a', display: 'block', marginBottom: '5px' }}>
              🎂 Event
            </label>
            <select 
              value={eventType} 
              onChange={(e) => setEventType(e.target.value)} 
              style={{
                width: '100%', 
                padding: '10px 14px', 
                borderRadius: '10px',
                border: '1px solid #fce4ec', 
                fontSize: '14px',
                backgroundColor: '#fdf2f5', 
                outline: 'none',
                color: '#4a1a2a',
                cursor: 'pointer'
              }}
            >
              {eventOptions.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {opt.label} ({opt.count})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ fontWeight: '600', fontSize: '14px', color: '#4a1a2a', display: 'block', marginBottom: '5px' }}>
              💰 Budget: Rs. {budget}
            </label>
            <input 
              type="range" 
              min="500" 
              max="4000" 
              step="100" 
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              style={{ 
                width: '100%', 
                accentColor: '#d81b60', 
                cursor: 'pointer',
                height: '6px'
              }} 
            />
          </div>
          <div>
            <label style={{ fontWeight: '600', fontSize: '14px', color: '#4a1a2a', display: 'block', marginBottom: '5px' }}>
              🧁 Flavor
            </label>
            <select 
              value={favoriteFlavor} 
              onChange={(e) => setFavoriteFlavor(e.target.value)} 
              style={{
                width: '100%', 
                padding: '10px 14px', 
                borderRadius: '10px',
                border: '1px solid #fce4ec', 
                fontSize: '14px',
                backgroundColor: '#fdf2f5', 
                outline: 'none',
                color: '#4a1a2a',
                cursor: 'pointer'
              }}
            >
              {flavorOptions.map(flavor => (
                <option key={flavor} value={flavor}>
                  {flavor === 'Chocolate' ? '🍫' : flavor === 'Vanilla' ? '🍰' : flavor === 'Strawberry' ? '🍓' : '❤️'} {flavor}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ fontWeight: '600', fontSize: '14px', color: '#4a1a2a', display: 'block', marginBottom: '5px' }}>
              👥 Servings: {servings}
            </label>
            <input 
              type="range" 
              min="4" 
              max="20" 
              step="2" 
              value={servings}
              onChange={(e) => setServings(Number(e.target.value))}
              style={{ 
                width: '100%', 
                accentColor: '#d81b60', 
                cursor: 'pointer',
                height: '6px'
              }} 
            />
          </div>
        </div>
        
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginTop: '15px',
          paddingTop: '15px',
          borderTop: '1px solid #fce4ec',
          flexWrap: 'wrap',
          gap: '10px'
        }}>
          <span style={{ fontSize: '14px', color: '#5d3a4a' }}>
            🎯 {recommendations.length} cakes found for your {getOccasionLabel(eventType)} event
          </span>
          <button
            onClick={() => { 
              setBudget(2500); 
              setFavoriteFlavor('Chocolate'); 
              setEventType('birthday'); 
              setServings(6); 
            }}
            style={{
              padding: '6px 20px',
              backgroundColor: 'transparent',
              color: '#d81b60',
              border: '1px solid #d81b60',
              borderRadius: '20px',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer',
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
            🔄 Reset Filters
          </button>
        </div>
      </div>

      {/* ===== RESULTS COUNT ===== */}
      {recommendations.length > 0 && (
        <div style={{
          marginBottom: '15px',
          color: '#5d3a4a',
          fontSize: '14px'
        }}>
          Showing <strong style={{ color: '#d81b60' }}>{recommendations.length}</strong> recommendations
        </div>
      )}

      {/* ===== RECOMMENDATIONS GRID ===== */}
      {recommendations.length > 0 ? (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', 
          gap: '25px',
          marginBottom: '30px'
        }}>
          {recommendations.map((cake) => (
            <div 
              key={cake.id} 
              style={{
                backgroundColor: '#ffffff', 
                borderRadius: '16px', 
                overflow: 'hidden',
                boxShadow: '0 4px 20px rgba(216, 27, 96, 0.06)', 
                transition: 'all 0.3s ease',
                cursor: 'pointer', 
                position: 'relative', 
                border: '1px solid #fce4ec'
              }}
              onMouseEnter={(e) => { 
                e.currentTarget.style.transform = 'translateY(-8px)'; 
                e.currentTarget.style.boxShadow = '0 12px 40px rgba(216, 27, 96, 0.12)'; 
              }}
              onMouseLeave={(e) => { 
                e.currentTarget.style.transform = 'translateY(0)'; 
                e.currentTarget.style.boxShadow = '0 4px 20px rgba(216, 27, 96, 0.06)'; 
              }}
              onClick={() => {
                setSelectedCake(cake);
                setShowModal(true);
              }}
            >
              {/* Match Score Badge */}
              <div style={{
                position: 'absolute', 
                top: '12px', 
                right: '12px',
                backgroundColor: cake.score >= 80 ? '#4CAF50' : cake.score >= 60 ? '#FF9800' : '#d81b60',
                color: '#ffffff',
                padding: '4px 12px', 
                borderRadius: '15px', 
                fontSize: '12px',
                fontWeight: 'bold', 
                zIndex: 2,
                boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
              }}>
                {cake.score}% Match
              </div>

              {/* Category Badge */}
              <div style={{
                position: 'absolute', 
                top: '12px', 
                left: '12px',
                backgroundColor: 'rgba(255,255,255,0.95)',
                color: '#4a1a2a',
                padding: '3px 12px', 
                borderRadius: '15px', 
                fontSize: '11px',
                fontWeight: '600', 
                zIndex: 2,
                border: '1px solid #fce4ec'
              }}>
                {getOccasionEmoji(cake.category)} {getOccasionLabel(cake.category)}
              </div>

              {/* Image */}
              <div style={{ 
                height: '200px', 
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
                    e.target.src = 'https://via.placeholder.com/300x200/fdf2f5/d81b60?text=🎂'; 
                  }} 
                />
              </div>

              {/* Content */}
              <div style={{ padding: '18px' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '4px'
                }}>
                  <h3 style={{ 
                    fontSize: '17px', 
                    color: '#4a1a2a',
                    fontWeight: 'bold',
                    margin: 0
                  }}>
                    {cake.name}
                  </h3>
                  <span style={{ fontSize: '13px', color: '#FFB800' }}>
                    {renderStars(cake.rating)}
                  </span>
                </div>
                
                <p style={{ 
                  fontSize: '13px', 
                  color: '#5d3a4a', 
                  marginBottom: '8px',
                  lineHeight: '1.4'
                }}>
                  {cake.description}
                </p>

                <div style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '4px',
                  marginBottom: '10px'
                }}>
                  {cake.tags.slice(0, 3).map(tag => (
                    <span key={tag} style={{
                      backgroundColor: '#fdf2f5',
                      padding: '2px 10px',
                      borderRadius: '12px',
                      fontSize: '10px',
                      color: '#5d3a4a',
                      border: '1px solid #fce4ec'
                    }}>
                      #{tag}
                    </span>
                  ))}
                  {cake.eggless && (
                    <span style={{
                      backgroundColor: '#e8f5e9',
                      padding: '2px 10px',
                      borderRadius: '12px',
                      fontSize: '10px',
                      color: '#4CAF50',
                      border: '1px solid #c8e6c9'
                    }}>
                      🥚 Eggless
                    </span>
                  )}
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: '10px',
                  borderTop: '1px solid #fce4ec'
                }}>
                  <div>
                    <span style={{
                      fontSize: '20px',
                      fontWeight: 'bold',
                      color: '#d81b60'
                    }}>
                      Rs. {cake.price}
                    </span>
                    <span style={{
                      fontSize: '12px',
                      color: '#5d3a4a',
                      marginLeft: '6px'
                    }}>
                      {cake.servings}
                    </span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddToCart(cake);
                    }}
                    style={{
                      padding: '8px 16px',
                      backgroundColor: '#d81b60',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '20px',
                      fontSize: '13px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      boxShadow: '0 4px 15px rgba(216,27,96,0.2)',
                      transition: 'all 0.3s ease'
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
                    🛒 Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ 
          textAlign: 'center', 
          padding: '60px 20px', 
          backgroundColor: '#ffffff', 
          borderRadius: '16px',
          border: '1px solid #fce4ec'
        }}>
          <div style={{ fontSize: '60px' }}>🔍</div>
          <h3 style={{ color: '#4a1a2a', marginTop: '10px' }}>No Cakes Found</h3>
          <p style={{ color: '#5d3a4a' }}>Try adjusting your budget, servings, or selecting a different flavor</p>
          <button 
            onClick={() => { 
              setBudget(2500); 
              setFavoriteFlavor('Chocolate'); 
              setEventType('birthday'); 
              setServings(6); 
            }}
            style={{
              padding: '12px 30px',
              backgroundColor: '#d81b60',
              color: '#ffffff',
              border: 'none',
              borderRadius: '25px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              marginTop: '15px',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#ad1457'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#d81b60'}
          >
            🔄 Reset Filters
          </button>
        </div>
      )}

      {/* ===== MODAL ===== */}
      {showModal && selectedCake && (
        <CakeModal 
          cake={selectedCake} 
          onClose={() => {
            setShowModal(false);
            setSelectedCake(null);
          }} 
        />
      )}

      {/* ===== HOW AI WORKS ===== */}
      <div style={{
        marginTop: '40px',
        padding: '30px',
        background: 'linear-gradient(135deg, #d81b60 0%, #ad1457 100%)',
        borderRadius: '20px',
        color: '#ffffff',
        textAlign: 'center'
      }}>
        <h3 style={{ fontSize: '22px', marginBottom: '15px', fontWeight: 'bold' }}>
          🧠 How Our AI Recommendation Works
        </h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '20px',
          maxWidth: '900px',
          margin: '0 auto'
        }}>
          <div>
            <div style={{ fontSize: '32px' }}>🎯</div>
            <div style={{ fontWeight: 'bold' }}>Event Matching</div>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>Cakes for your occasion</div>
          </div>
          <div>
            <div style={{ fontSize: '32px' }}>💰</div>
            <div style={{ fontWeight: 'bold' }}>Budget Optimization</div>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>Best within your budget</div>
          </div>
          <div>
            <div style={{ fontSize: '32px' }}>⭐</div>
            <div style={{ fontWeight: 'bold' }}>Quality Rating</div>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>Highest rated first</div>
          </div>
          <div>
            <div style={{ fontSize: '32px' }}>📊</div>
            <div style={{ fontWeight: 'bold' }}>Popularity Score</div>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>Customer favorites</div>
          </div>
        </div>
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
        marginTop: '25px',
        boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)'
      }}>
        <div>
          <div style={{ fontSize: '28px' }}>🤖</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>AI Powered</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Smart recommendations</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>⭐</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Highest Rated</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Top quality cakes</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>🎯</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Personalized</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Tailored for you</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>💎</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Premium Quality</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Best ingredients</div>
        </div>
      </div>

    </div>
  );
}

export default Recommendations;