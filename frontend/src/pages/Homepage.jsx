// frontend/src/pages/Homepage.jsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import API from '../services/api';

function Homepage() {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  // ===== STATE =====
  const [loading, setLoading] = useState(true);
  const [popularCakes, setPopularCakes] = useState([]);
  const [features, setFeatures] = useState([
    { icon: '🎨', title: 'Customize Cake', link: '/customize' },
    { icon: '🤖', title: 'AI Recommendations', link: '/recommendations' },
    { icon: '🧠', title: 'Personality Test', link: '/personality-test' },
    { icon: '📱', title: 'AR Preview', link: '/ar-preview' },
    { icon: '📦', title: 'Dessert Box', link: '/desserts' },
    { icon: '🎉', title: 'Occasions', link: '/occasions' },
    { icon: '💬', title: 'AI Chatbot', link: '/chatbot' },
    { icon: '🔔', title: 'Reminders', link: '/reminders' },
    { icon: '🚚', title: 'Track Order', link: '/track/1' },
    { icon: '🏆', title: 'Rewards & Secret', link: '/secret-menu' },
  ]);
  const [categories, setCategories] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [stats, setStats] = useState({
    totalProducts: 0,
    happyCustomers: 0,
    totalOrders: 0
  });

  // ===== FETCH DATA =====
  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setLoading(true);
        
        // Fetch all data in parallel
        const [productsRes, categoriesRes, reviewsRes, ordersRes] = await Promise.all([
          API.get('/products?limit=8&sort=popular'),
          API.get('/categories'),
          API.get('/admin/reviews?limit=3'),
          API.get('/admin/orders/stats/summary')
        ]);

        console.log('📦 Products:', productsRes.data);
        console.log('📦 Categories:', categoriesRes.data);
        console.log('📦 Reviews:', reviewsRes.data);
        console.log('📦 Orders Stats:', ordersRes.data);

        // Process products
        let products = [];
        if (Array.isArray(productsRes.data)) {
          products = productsRes.data;
        } else if (productsRes.data && productsRes.data.data) {
          products = productsRes.data.data;
        }

        // Format popular cakes
        const formattedCakes = products.slice(0, 8).map(p => ({
          id: p._id || p.id,
          name: p.name,
          price: p.price,
          rating: p.rating || p.averageRating || 4.5,
          image: p.image || 'https://via.placeholder.com/300x160/fce4ec/d81b60?text=🎂',
          _id: p._id || p.id
        }));
        setPopularCakes(formattedCakes);

        // Process categories
        let cats = [];
        if (Array.isArray(categoriesRes.data)) {
          cats = categoriesRes.data;
        } else if (categoriesRes.data && categoriesRes.data.data) {
          cats = categoriesRes.data.data;
        }
        setCategories(cats.slice(0, 6));

        // Process testimonials (from reviews)
        let reviews = [];
        if (Array.isArray(reviewsRes.data)) {
          reviews = reviewsRes.data;
        } else if (reviewsRes.data && reviewsRes.data.data) {
          reviews = reviewsRes.data.data;
        }
        const formattedTestimonials = reviews.slice(0, 3).map(r => ({
          name: r.userName || 'Customer',
          comment: r.comment || 'Amazing cakes!',
          rating: r.rating || 5,
          date: r.createdAt
        }));
        setTestimonials(formattedTestimonials);

        // Process stats
        let statsData = {};
        if (ordersRes.data && ordersRes.data.data) {
          statsData = ordersRes.data.data;
        } else {
          statsData = ordersRes.data;
        }
        setStats({
          totalProducts: products.length || 0,
          happyCustomers: statsData.totalOrders ? Math.floor(statsData.totalOrders * 1.5) : 1200,
          totalOrders: statsData.totalOrders || 0
        });

      } catch (error) {
        console.error('❌ Error fetching homepage data:', error);
        // Load fallback data
        loadFallbackData();
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  // ===== FALLBACK DATA =====
  const loadFallbackData = () => {
    const fallbackCakes = [
      { id: 1, name: 'Chocolate Truffle Cake', price: 2250, rating: 4.7, image: '/images/cakes/birthday-chocolate.jpg' },
      { id: 2, name: 'Red Velvet Cake', price: 2150, rating: 4.6, image: '/images/cakes/wedding-red-velvet.jpg' },
      { id: 3, name: 'Happy Birthday Cake', price: 2000, rating: 4.8, image: '/images/cakes/birthday-rainbow.jpg' },
      { id: 4, name: 'Black Forest Cake', price: 2300, rating: 4.7, image: '/images/cakes/birthday-caramel.jpg' },
      { id: 5, name: 'Blueberry Cheesecake', price: 2450, rating: 4.6, image: '/images/cakes/anniversary-fruit.jpg' },
      { id: 6, name: 'Rainbow Cake', price: 2200, rating: 4.8, image: '/images/cakes/birthday-rainbow.jpg' },
      { id: 7, name: 'Ferrero Rocher Cake', price: 2750, rating: 4.9, image: '/images/cakes/wedding-chocolate.jpg' },
      { id: 8, name: 'Pink Flower Cake', price: 2350, rating: 4.7, image: '/images/cakes/anniversary-red.png' },
    ];
    setPopularCakes(fallbackCakes);
    setTestimonials([
      { name: 'Ahmed Khan', comment: 'Best cakes in town! Absolutely delicious!', rating: 5 },
      { name: 'Fatima Ali', comment: 'Amazing quality and timely delivery. Love it!', rating: 5 },
      { name: 'Usman Raza', comment: 'The customization options are fantastic!', rating: 5 }
    ]);
    setStats({ totalProducts: 37, happyCustomers: 1200, totalOrders: 450 });
  };

  // ===== HANDLE ADD TO CART =====
  const handleAddToCart = (cake) => {
    const customization = {
      size: '2lb',
      flavor: 'Chocolate',
      message: '',
      toppings: []
    };
    addToCart(cake, customization);
    alert('🎉 "' + cake.name + '" added to cart!');
  };

  // ===== LOADING STATE =====
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #fff5f7 0%, #ffffff 50%, #fce4ec 100%)'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '10px' }}>⏳</div>
          <h2 style={{ color: '#4a1a2a' }}>Loading SmartBake Hub...</h2>
        </div>
      </div>
    );
  }

  // ===== MAIN RENDER =====
  return (
    <div>

      {/* ===== HERO SECTION ===== */}
      <section style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        minHeight: '85vh',
        background: 'linear-gradient(135deg, #fff5f7 0%, #ffffff 50%, #fce4ec 100%)',
        overflow: 'hidden'
      }}>

        <div style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '60px 50px',
          position: 'relative',
          zIndex: 2
        }}>
          <div style={{ position: 'relative', zIndex: 2 }}>
            <div style={{
              display: 'inline-block',
              backgroundColor: '#d81b60',
              color: '#fff',
              padding: '6px 20px',
              borderRadius: '30px',
              fontSize: '13px',
              fontWeight: '600',
              marginBottom: '20px',
              letterSpacing: '1px'
            }}>
              🎂 Premium Bakery
            </div>

            <h1 style={{
              fontSize: '52px',
              color: '#4a1a2a',
              marginBottom: '15px',
              fontWeight: 'bold',
              lineHeight: '1.1'
            }}>
              From Our Oven<br />
              <span style={{ color: '#d81b60' }}>To Your Heart ❤️</span>
            </h1>

            <p style={{
              fontSize: '18px',
              color: '#5d3a4a',
              maxWidth: '500px',
              lineHeight: '1.8',
              marginBottom: '30px'
            }}>
              AI-Powered cakes, personalized for your every celebration.
            </p>

            <div style={{
              display: 'flex',
              gap: '15px',
              flexWrap: 'wrap',
              marginBottom: '40px'
            }}>
              <button
                onClick={() => navigate('/customize')}
                style={{
                  backgroundColor: '#d81b60',
                  color: '#fff',
                  padding: '14px 35px',
                  border: 'none',
                  borderRadius: '50px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  boxShadow: '0 4px 20px rgba(216, 27, 96, 0.25)',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'scale(1.05)';
                  e.target.style.boxShadow = '0 6px 30px rgba(216, 27, 96, 0.35)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'scale(1)';
                  e.target.style.boxShadow = '0 4px 20px rgba(216, 27, 96, 0.25)';
                }}
              >
                Order Now
              </button>
              <button
                onClick={() => navigate('/products')}
                style={{
                  backgroundColor: 'transparent',
                  color: '#d81b60',
                  padding: '14px 35px',
                  border: '2px solid #d81b60',
                  borderRadius: '50px',
                  fontSize: '16px',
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
                Explore Products
              </button>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <span style={{ fontSize: '20px', color: '#f06292' }}>⭐️⭐️⭐️⭐️⭐️</span>
              <span style={{ fontSize: '14px', color: '#5d3a4a', fontWeight: '500' }}>
                4.9 out of 5 from over {stats.happyCustomers.toLocaleString()} reviews
              </span>
            </div>
          </div>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px',
          position: 'relative'
        }}>
          <div style={{
            width: '100%',
            maxWidth: '450px',
            borderRadius: '20px',
            overflow: 'hidden',
            boxShadow: '0 20px 60px rgba(216, 27, 96, 0.10)',
            position: 'relative',
            background: '#fff'
          }}>
            <img
              src="/images/cakes/my-cake.jpg"
              alt="Delicious Cake"
              style={{
                width: '100%',
                height: 'auto',
                display: 'block'
              }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://via.placeholder.com/450x450/fce4ec/d81b60?text=🎂+Cake';
              }}
            />

            <div style={{
              position: 'absolute',
              bottom: '20px',
              left: '50%',
              transform: 'translateX(-50%)',
              backgroundColor: 'rgba(255,255,255,0.95)',
              padding: '8px 20px',
              borderRadius: '30px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '13px',
              fontWeight: '600',
              color: '#d81b60'
            }}>
              <span style={{ fontSize: '18px' }}>🧁</span>
              Freshly Baked Daily
            </div>
          </div>
        </div>
      </section>

      {/* ===== FEATURES GRID ===== */}
      <section style={{
        padding: '60px 20px',
        backgroundColor: '#ffffff',
        textAlign: 'center'
      }}>
        <h2 style={{
          fontSize: '32px',
          color: '#4a1a2a',
          marginBottom: '40px',
          fontWeight: '700'
        }}>
          Explore SmartBake Hub Features
        </h2>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px',
          maxWidth: '1100px',
          margin: '0 auto'
        }}>
          {features.map((feature, index) => (
            <div
              key={index}
              onClick={() => {
                try {
                  navigate(feature.link);
                } catch (error) {
                  alert('📍 "' + feature.title + '" page coming soon!');
                }
              }}
              style={{
                backgroundColor: '#fdf2f5',
                padding: '25px 15px',
                borderRadius: '16px',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                border: '1px solid #fce4ec',
                position: 'relative'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = '0 8px 30px rgba(216, 27, 96, 0.08)';
                e.currentTarget.style.borderColor = '#d81b60';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
                e.currentTarget.style.borderColor = '#fce4ec';
              }}
            >
              <div style={{ fontSize: '36px' }}>{feature.icon}</div>
              <h3 style={{
                fontSize: '15px',
                color: '#4a1a2a',
                marginTop: '12px',
                fontWeight: '600'
              }}>
                {feature.title}
              </h3>
            </div>
          ))}
        </div>
      </section>

      {/* ===== POPULAR CAKES ===== */}
      <section style={{
        padding: '60px 20px',
        backgroundColor: '#fdf2f5',
        textAlign: 'center'
      }}>
        <h2 style={{
          fontSize: '32px',
          color: '#4a1a2a',
          marginBottom: '40px',
          fontWeight: '700'
        }}>
          Popular Cakes
        </h2>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '25px',
          maxWidth: '1100px',
          margin: '0 auto'
        }}>
          {popularCakes.map((cake) => (
            <div
              key={cake.id}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '16px',
                padding: '15px',
                transition: 'all 0.3s ease',
                border: '1px solid #fce4ec',
                boxShadow: '0 4px 15px rgba(0,0,0,0.04)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = '0 8px 30px rgba(216, 27, 96, 0.08)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.04)';
              }}
            >
              <img
                src={cake.image}
                alt={cake.name}
                style={{
                  width: '100%',
                  height: '160px',
                  objectFit: 'cover',
                  borderRadius: '12px'
                }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://via.placeholder.com/300x160/fce4ec/d81b60?text=Cake';
                }}
              />
              <h4 style={{
                fontSize: '16px',
                color: '#4a1a2a',
                marginTop: '12px',
                fontWeight: '600'
              }}>
                {cake.name}
              </h4>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: '8px'
              }}>
                <p style={{
                  fontSize: '18px',
                  color: '#d81b60',
                  fontWeight: '700'
                }}>
                  Rs. {cake.price.toLocaleString()}
                </p>
                <span style={{
                  fontSize: '14px',
                  color: '#5d3a4a'
                }}>
                  ⭐ {cake.rating}
                </span>
              </div>
              <button
                onClick={() => handleAddToCart(cake)}
                style={{
                  width: '100%',
                  marginTop: '12px',
                  padding: '10px',
                  backgroundColor: '#d81b60',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '30px',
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
            </div>
          ))}
        </div>

        <div style={{ marginTop: '30px' }}>
          <button
            onClick={() => navigate('/products')}
            style={{
              padding: '12px 35px',
              backgroundColor: 'transparent',
              color: '#d81b60',
              border: '2px solid #d81b60',
              borderRadius: '30px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#d81b60';
              e.target.style.color = '#fff';
              e.target.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = 'transparent';
              e.target.style.color = '#d81b60';
              e.target.style.transform = 'scale(1)';
            }}
          >
            View All Products →
          </button>
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      {testimonials.length > 0 && (
        <section style={{
          padding: '60px 20px',
          backgroundColor: '#ffffff',
          textAlign: 'center'
        }}>
          <h2 style={{
            fontSize: '32px',
            color: '#4a1a2a',
            marginBottom: '10px',
            fontWeight: '700'
          }}>
            What Our Customers Say
          </h2>
          <p style={{
            fontSize: '16px',
            color: '#5d3a4a',
            marginBottom: '40px'
          }}>
            Real reviews from real customers
          </p>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '25px',
            maxWidth: '1000px',
            margin: '0 auto'
          }}>
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                style={{
                  backgroundColor: '#fdf2f5',
                  padding: '25px',
                  borderRadius: '16px',
                  border: '1px solid #fce4ec',
                  textAlign: 'left'
                }}
              >
                <div style={{ fontSize: '20px', color: '#f06292' }}>
                  {'⭐'.repeat(Math.floor(testimonial.rating || 5))}
                </div>
                <p style={{
                  fontSize: '15px',
                  color: '#4a1a2a',
                  marginTop: '10px',
                  lineHeight: '1.6'
                }}>
                  "{testimonial.comment}"
                </p>
                <div style={{
                  marginTop: '12px',
                  fontWeight: '600',
                  color: '#d81b60'
                }}>
                  - {testimonial.name}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ===== LUCKY ORDER & LOYALTY REWARDS ===== */}
      <section style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '25px',
        maxWidth: '1100px',
        margin: '0 auto',
        padding: '60px 20px',
        backgroundColor: '#ffffff'
      }}>
        <div style={{
          backgroundColor: '#fdf2f5',
          padding: '35px',
          borderRadius: '16px',
          textAlign: 'center',
          border: '1px solid #fce4ec'
        }}>
          <div style={{ fontSize: '48px' }}>🍀</div>
          <h3 style={{ fontSize: '22px', color: '#4a1a2a', marginBottom: '10px' }}>Lucky Order</h3>
          <p style={{ color: '#5d3a4a', marginBottom: '15px' }}>You could be our next lucky winner!</p>
          <button
            onClick={() => navigate('/customize')}
            style={{
              backgroundColor: '#d81b60',
              color: '#fff',
              padding: '12px 30px',
              border: 'none',
              borderRadius: '30px',
              fontSize: '15px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => e.target.style.transform = 'scale(1.03)'}
            onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
          >
            Order Now →
          </button>
        </div>

        <div style={{
          backgroundColor: '#fdf2f5',
          padding: '35px',
          borderRadius: '16px',
          textAlign: 'center',
          border: '1px solid #fce4ec'
        }}>
          <div style={{ fontSize: '48px' }}>🏆</div>
          <h3 style={{ fontSize: '22px', color: '#4a1a2a', marginBottom: '10px' }}>Loyalty Rewards</h3>
          <p style={{ color: '#5d3a4a', marginBottom: '15px' }}>Earn points and unlock exclusive rewards!</p>
          <button
            onClick={() => navigate('/secret-menu')}
            style={{
              backgroundColor: '#d81b60',
              color: '#fff',
              padding: '12px 30px',
              border: 'none',
              borderRadius: '30px',
              fontSize: '15px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => e.target.style.transform = 'scale(1.03)'}
            onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
          >
            View Rewards →
          </button>
        </div>
      </section>

      {/* ===== TRUST BADGES ===== */}
      <section style={{
        backgroundColor: '#d81b60',
        padding: '40px 20px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '25px',
        maxWidth: '1000px',
        margin: '0 auto',
        textAlign: 'center',
        color: '#fff',
        borderRadius: '16px'
      }}>
        <div>
          <div style={{ fontSize: '32px' }}>🥚</div>
          <h4 style={{ fontSize: '15px', marginTop: '8px' }}>100% Eggless</h4>
        </div>
        <div>
          <div style={{ fontSize: '32px' }}>🚚</div>
          <h4 style={{ fontSize: '15px', marginTop: '8px' }}>On-time Delivery</h4>
        </div>
        <div>
          <div style={{ fontSize: '32px' }}>🔒</div>
          <h4 style={{ fontSize: '15px', marginTop: '8px' }}>Secure Payments</h4>
        </div>
        <div>
          <div style={{ fontSize: '32px' }}>⭐</div>
          <h4 style={{ fontSize: '15px', marginTop: '8px' }}>Best Quality</h4>
        </div>
        <div>
          <div style={{ fontSize: '32px' }}>🕐</div>
          <h4 style={{ fontSize: '15px', marginTop: '8px' }}>24/7 Support</h4>
        </div>
      </section>

      {/* ===== STATS ===== */}
      <section style={{
        padding: '40px 20px',
        backgroundColor: '#ffffff',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '20px',
        maxWidth: '1000px',
        margin: '0 auto',
        textAlign: 'center'
      }}>
        <div>
          <div style={{ fontSize: '32px', color: '#d81b60' }}>🎂</div>
          <h3 style={{ fontSize: '24px', color: '#4a1a2a', fontWeight: 'bold' }}>
            {stats.totalProducts}+
          </h3>
          <p style={{ color: '#5d3a4a' }}>Products</p>
        </div>
        <div>
          <div style={{ fontSize: '32px', color: '#d81b60' }}>👥</div>
          <h3 style={{ fontSize: '24px', color: '#4a1a2a', fontWeight: 'bold' }}>
            {stats.happyCustomers.toLocaleString()}+
          </h3>
          <p style={{ color: '#5d3a4a' }}>Happy Customers</p>
        </div>
        <div>
          <div style={{ fontSize: '32px', color: '#d81b60' }}>📦</div>
          <h3 style={{ fontSize: '24px', color: '#4a1a2a', fontWeight: 'bold' }}>
            {stats.totalOrders.toLocaleString()}+
          </h3>
          <p style={{ color: '#5d3a4a' }}>Orders Delivered</p>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer style={{
        backgroundColor: '#fdf2f5',
        padding: '30px 20px',
        textAlign: 'center',
        borderTop: '1px solid #fce4ec'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '20px',
          flexWrap: 'wrap',
          marginBottom: '15px'
        }}>
          <span onClick={() => navigate('/about')} style={{ color: '#5d3a4a', fontSize: '13px', cursor: 'pointer' }}>
            About
          </span>
          <span onClick={() => navigate('/contact')} style={{ color: '#5d3a4a', fontSize: '13px', cursor: 'pointer' }}>
            Contact
          </span>
          <span onClick={() => navigate('/products')} style={{ color: '#5d3a4a', fontSize: '13px', cursor: 'pointer' }}>
            Products
          </span>
          <span onClick={() => navigate('/customize')} style={{ color: '#5d3a4a', fontSize: '13px', cursor: 'pointer' }}>
            Custom Cakes
          </span>
          <span onClick={() => navigate('/desserts')} style={{ color: '#d81b60', fontSize: '13px', cursor: 'pointer', fontWeight: '600' }}>
            📦 Dessert Box
          </span>
          <span onClick={() => navigate('/checkout')} style={{ color: '#d81b60', fontSize: '13px', cursor: 'pointer', fontWeight: '600' }}>
            💳 Checkout
          </span>
        </div>
        <p style={{ color: '#5d3a4a', fontSize: '14px', marginTop: '10px' }}>
          © 2024 SmartBake Hub. All rights reserved. 🧁
        </p>
      </footer>

    </div>
  );
}

export default Homepage;