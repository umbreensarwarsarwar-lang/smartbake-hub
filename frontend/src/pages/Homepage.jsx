import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function Homepage() {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const popularCakes = [
    { id: 1, name: 'Chocolate Truffle Cake', price: 2250, rating: 4.7, image: '/images/cakes/birthday-chocolate.jpg' },
    { id: 2, name: 'Red Velvet Cake', price: 2150, rating: 4.6, image: '/images/cakes/wedding-red-velvet.jpg' },
    { id: 3, name: 'Happy Birthday Cake', price: 2000, rating: 4.8, image: '/images/cakes/birthday-rainbow.jpg' },
    { id: 4, name: 'Black Forest Cake', price: 2300, rating: 4.7, image: '/images/cakes/birthday-caramel.jpg' },
    { id: 5, name: 'Blueberry Cheesecake', price: 2450, rating: 4.6, image: '/images/cakes/anniversary-fruit.jpg' },
    { id: 6, name: 'Rainbow Cake', price: 2200, rating: 4.8, image: '/images/cakes/birthday-rainbow.jpg' },
    { id: 7, name: 'Ferrero Rocher Cake', price: 2750, rating: 4.9, image: '/images/cakes/wedding-chocolate.jpg' },
    { id: 8, name: 'Pink Flower Cake', price: 2350, rating: 4.7, image: '/images/cakes/anniversary-red.png' },
  ];

  const handleAddToCart = (cake) => {
    const customization = {
      size: '2lb',
      flavor: 'Chocolate',
      message: '',
      toppings: []
    };
    addToCart(cake, customization);
    alert(`🎉 "${cake.name}" added to cart!`);
  };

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

        {/* LEFT SIDE: Text Content */}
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
                onClick={() => navigate('/all-cakes')}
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
                Explore Cakes
              </button>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <span style={{ fontSize: '20px', color: '#f06292' }}>⭐️⭐️⭐️⭐️⭐️</span>
              <span style={{ fontSize: '14px', color: '#5d3a4a', fontWeight: '500' }}>
                4.9 out of 5 from over 1k reviews
              </span>
            </div>
          </div>
        </div>

        {/* ===== RIGHT SIDE: YOUR IMAGE (my-cake.jpg) ===== */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px',
          position: 'relative'
        }}>
          <div style={{
            position: 'absolute',
            top: '10%',
            right: '5%',
            width: '200px',
            height: '200px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.3)'
          }}></div>
          <div style={{
            position: 'absolute',
            bottom: '10%',
            left: '5%',
            width: '150px',
            height: '150px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.2)'
          }}></div>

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

      {/* ===== FEATURES GRID (10 Features) ===== */}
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
          {[
            { icon: '🎨', title: 'Customize Cake', link: '/customize' },
            { icon: '🤖', title: 'AI Recommendations', link: '/recommendations' },
            { icon: '🎤', title: 'Voice to Cake', link: '/voice-to-cake' },
            { icon: '🧠', title: 'Personality Test', link: '/personality-test' },
            { icon: '📦', title: 'Dessert Box', link: '/dessert-box' },
            { icon: '🎉', title: 'Occasion Packages', link: '/packages' },
            { icon: '🔔', title: 'Reminders', link: '/reminders' },
            { icon: '🔮', title: 'Secret Menu', link: '/secret-menu' },
            { icon: '🏆', title: 'Cake Battle', link: '/cake-battle' },
            { icon: '✨', title: 'Mood Themes', link: '/mood-themes' },
          ].map((feature, index) => (
            <div
              key={index}
              onClick={() => navigate(feature.link)}
              style={{
                backgroundColor: '#fdf2f5',
                padding: '25px 15px',
                borderRadius: '16px',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                border: '1px solid #fce4ec'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = '0 8px 30px rgba(216, 27, 96, 0.08)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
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
      </section>

      {/* ===== LUCKY ORDER & MOOD THEMES ===== */}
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
          <div style={{ fontSize: '48px' }}>🎨</div>
          <h3 style={{ fontSize: '22px', color: '#4a1a2a', marginBottom: '10px' }}>Mood Themes</h3>
          <p style={{ color: '#5d3a4a', marginBottom: '15px' }}>Change website look based on your mood</p>
          <button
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
            onClick={() => alert('🎨 Mood Themes Coming Soon!')}
          >
            Try Themes →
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
        color: '#fff'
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

      {/* ===== FOOTER ===== */}
      <footer style={{
        backgroundColor: '#fdf2f5',
        padding: '30px 20px',
        textAlign: 'center',
        borderTop: '1px solid #fce4ec'
      }}>
        <p style={{
          color: '#5d3a4a',
          fontSize: '14px'
        }}>
          © 2024 SmartBake Hub. All rights reserved.
        </p>
      </footer>

    </div>
  );
}

export default Homepage;