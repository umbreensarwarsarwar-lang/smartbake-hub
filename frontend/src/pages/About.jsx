// frontend/src/pages/About.jsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function About() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState({
    siteName: 'SmartBake Hub',
    siteTagline: 'Bake with Love, Serve with Joy',
    siteEmail: 'info@smartbake.com',
    sitePhone: '+92 300 1234567',
    siteAddress: 'House #12, Street 5, Faisalabad, Pakistan'
  });
  const [socialSettings, setSocialSettings] = useState({
    facebook: 'https://facebook.com/smartbake',
    instagram: 'https://instagram.com/smartbake',
    youtube: 'https://youtube.com/smartbake',
    whatsapp: 'https://wa.me/923001234567'
  });

  // ===== FETCH SETTINGS =====
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const response = await API.get('/admin/settings');
        console.log('📦 Settings response:', response.data);

        let settingsData = {};
        if (response.data && response.data.data) {
          settingsData = response.data.data;
        } else if (response.data && response.data.general) {
          settingsData = response.data;
        }

        if (settingsData.general) {
          setSettings({
            siteName: settingsData.general.siteName || 'SmartBake Hub',
            siteTagline: settingsData.general.siteTagline || 'Bake with Love, Serve with Joy',
            siteEmail: settingsData.general.siteEmail || 'info@smartbake.com',
            sitePhone: settingsData.general.sitePhone || '+92 300 1234567',
            siteAddress: settingsData.general.siteAddress || 'House #12, Street 5, Faisalabad, Pakistan'
          });
        }

        if (settingsData.social) {
          setSocialSettings({
            facebook: settingsData.social.facebook || 'https://facebook.com/smartbake',
            instagram: settingsData.social.instagram || 'https://instagram.com/smartbake',
            youtube: settingsData.social.youtube || 'https://youtube.com/smartbake',
            whatsapp: settingsData.social.whatsapp || 'https://wa.me/923001234567'
          });
        }
      } catch (error) {
        console.error('❌ Error fetching settings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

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
          <h2 style={{ color: '#4a1a2a' }}>Loading...</h2>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      maxWidth: '100%',
      margin: '0 auto',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fff5f7 0%, #ffffff 50%, #fce4ec 100%)'
    }}>

      {/* ===== HERO SECTION ===== */}
      <div style={{
        background: 'linear-gradient(135deg, #d81b60 0%, #ad1457 100%)',
        padding: '80px 20px 60px',
        textAlign: 'center',
        color: '#ffffff',
        position: 'relative',
        overflow: 'hidden',
        borderBottom: '1px solid #fce4ec'
      }}>
        <div style={{
          position: 'absolute',
          top: '-100px',
          right: '-100px',
          width: '300px',
          height: '300px',
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.05)'
        }}></div>
        <div style={{
          position: 'absolute',
          bottom: '-100px',
          left: '-100px',
          width: '300px',
          height: '300px',
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.03)'
        }}></div>

        <div style={{
          position: 'relative',
          zIndex: 2,
          maxWidth: '800px',
          margin: '0 auto'
        }}>
          <div style={{ fontSize: '64px', marginBottom: '15px' }}>🏠</div>
          <h1 style={{
            fontSize: '48px',
            fontWeight: 'bold',
            marginBottom: '10px',
            letterSpacing: '2px',
            color: '#ffffff'
          }}>
            About {settings.siteName}
          </h1>
          <p style={{
            fontSize: '20px',
            opacity: 0.9,
            maxWidth: '600px',
            margin: '0 auto',
            color: 'rgba(255,255,255,0.9)'
          }}>
            {settings.siteTagline}
          </p>
        </div>
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '40px 20px'
      }}>

        {/* ===== OUR STORY ===== */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '50px',
          alignItems: 'center',
          marginBottom: '50px'
        }}>
          <div>
            <h2 style={{
              fontSize: '28px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '15px'
            }}>
              Our Story 📖
            </h2>
            <p style={{
              fontSize: '16px',
              color: '#5d3a4a',
              lineHeight: '1.8',
              marginBottom: '15px'
            }}>
              <strong>{settings.siteName}</strong> was born from a simple idea: <strong>every celebration deserves a perfect cake</strong>. 
              We noticed that traditional bakeries were struggling with manual orders, 
              no customization options, and outdated inventory systems.
            </p>
            <p style={{
              fontSize: '16px',
              color: '#5d3a4a',
              lineHeight: '1.8'
            }}>
              Our mission is to revolutionize the bakery industry with <strong>AI-powered technology</strong>, 
              making every celebration special with personalized cakes, real-time tracking, 
              and smart inventory management.
            </p>
          </div>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            overflow: 'hidden',
            boxShadow: '0 4px 20px rgba(216, 27, 96, 0.06)',
            border: '1px solid #fce4ec'
          }}>
            <img
              src="/images/cakes/birthday-chocolate.jpg"
              alt="SmartBake Hub Story"
              style={{
                width: '100%',
                height: '300px',
                objectFit: 'cover'
              }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://via.placeholder.com/600x300/fdf2f5/d81b60?text=🎂+SmartBake+Hub';
              }}
            />
          </div>
        </div>

        {/* ===== MISSION & VISION ===== */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '30px',
          marginBottom: '50px'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            padding: '35px',
            borderRadius: '20px',
            border: '1px solid #fce4ec',
            boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '15px' }}>🎯</div>
            <h3 style={{
              fontSize: '22px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '10px'
            }}>
              Our Mission
            </h3>
            <p style={{
              fontSize: '15px',
              color: '#5d3a4a',
              lineHeight: '1.7'
            }}>
              To revolutionize the bakery industry with AI-powered technology, 
              making every celebration special with personalized cakes, 
              fresh ingredients, and seamless customer experience.
            </p>
          </div>

          <div style={{
            backgroundColor: '#ffffff',
            padding: '35px',
            borderRadius: '20px',
            border: '1px solid #fce4ec',
            boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '15px' }}>💡</div>
            <h3 style={{
              fontSize: '22px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '10px'
            }}>
              Our Vision
            </h3>
            <p style={{
              fontSize: '15px',
              color: '#5d3a4a',
              lineHeight: '1.7'
            }}>
              To be the leading AI-powered bakery platform in Pakistan, 
              known for innovation, quality, and customer satisfaction, 
              setting new standards in the bakery industry.
            </p>
          </div>
        </div>

        {/* ===== WHY CHOOSE US ===== */}
        <div style={{
          marginBottom: '50px'
        }}>
          <h2 style={{
            fontSize: '28px',
            color: '#4a1a2a',
            fontWeight: 'bold',
            textAlign: 'center',
            marginBottom: '10px'
          }}>
            Why Choose {settings.siteName}?
          </h2>
          <p style={{
            fontSize: '16px',
            color: '#8a6d5a',
            textAlign: 'center',
            marginBottom: '30px'
          }}>
            We make every celebration special with our unique features
          </p>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '25px'
          }}>
            {[
              { icon: '🎨', title: 'Customize Your Cake', desc: 'Design your dream cake with live preview. Choose size, flavor, color, toppings, and message in real-time.' },
              { icon: '🤖', title: 'AI Recommendations', desc: 'Get personalized cake suggestions based on your mood, event, and preferences.' },
              { icon: '🚚', title: 'Real-Time Tracking', desc: 'Track your order from preparation to delivery at your doorstep.' },
              { icon: '🧁', title: 'Fresh Ingredients', desc: 'We use only the finest, freshest ingredients for every cake.' },
              { icon: '💎', title: 'Premium Quality', desc: 'Every cake is crafted with love and attention to detail.' },
              { icon: '🎉', title: 'Event Specials', desc: 'Special packages for birthdays, weddings, anniversaries, and more.' }
            ].map((item, index) => (
              <div key={index} style={{
                backgroundColor: '#ffffff',
                padding: '25px',
                borderRadius: '16px',
                border: '1px solid #fce4ec',
                boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)',
                textAlign: 'center',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = '0 8px 30px rgba(216, 27, 96, 0.08)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 20px rgba(216, 27, 96, 0.04)';
              }}>
                <div style={{ fontSize: '40px' }}>{item.icon}</div>
                <h4 style={{
                  fontSize: '18px',
                  color: '#4a1a2a',
                  marginTop: '12px',
                  fontWeight: 'bold'
                }}>
                  {item.title}
                </h4>
                <p style={{
                  fontSize: '14px',
                  color: '#5d3a4a',
                  lineHeight: '1.6',
                  marginTop: '8px'
                }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ===== OUR VALUES ===== */}
        <div style={{
          backgroundColor: '#fdf2f5',
          padding: '50px 30px',
          borderRadius: '20px',
          marginBottom: '50px',
          textAlign: 'center',
          border: '1px solid #fce4ec'
        }}>
          <h2 style={{
            fontSize: '28px',
            color: '#4a1a2a',
            fontWeight: 'bold',
            marginBottom: '30px'
          }}>
            💖 Our Core Values
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '25px'
          }}>
            {[
              { icon: '⭐', title: 'Quality', desc: 'We never compromise on quality' },
              { icon: '💡', title: 'Innovation', desc: 'Always exploring new ideas' },
              { icon: '❤️', title: 'Customer Care', desc: 'Your satisfaction is our priority' },
              { icon: '🌿', title: 'Freshness', desc: 'Fresh ingredients, every time' },
              { icon: '🏆', title: 'Excellence', desc: 'Striving for perfection' }
            ].map((value, index) => (
              <div key={index} style={{
                backgroundColor: '#ffffff',
                padding: '20px',
                borderRadius: '16px',
                border: '1px solid #fce4ec'
              }}>
                <div style={{ fontSize: '32px' }}>{value.icon}</div>
                <div style={{
                  fontSize: '16px',
                  fontWeight: 'bold',
                  color: '#4a1a2a',
                  marginTop: '8px'
                }}>
                  {value.title}
                </div>
                <div style={{
                  fontSize: '13px',
                  color: '#8a6d5a',
                  marginTop: '4px'
                }}>
                  {value.desc}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ===== CTA SECTION ===== */}
        <div style={{
          background: 'linear-gradient(135deg, #d81b60 0%, #ad1457 100%)',
          padding: '50px 30px',
          borderRadius: '20px',
          textAlign: 'center',
          color: '#fff'
        }}>
          <h2 style={{
            fontSize: '28px',
            fontWeight: 'bold',
            marginBottom: '15px'
          }}>
            Ready to Bake Something Special?
          </h2>
          <p style={{
            fontSize: '16px',
            opacity: 0.9,
            marginBottom: '25px',
            maxWidth: '500px',
            margin: '0 auto'
          }}>
            Join thousands of happy customers who trust us for their special moments.
          </p>
          <button
            onClick={() => navigate('/products')}
            style={{
              padding: '14px 40px',
              backgroundColor: '#ffffff',
              color: '#d81b60',
              border: 'none',
              borderRadius: '30px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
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
            Explore Products 🚀
          </button>
        </div>
      </div>

      {/* ===== FOOTER ===== */}
      <footer style={{
        backgroundColor: '#4a1a2a',
        color: '#fff',
        padding: '40px 20px 30px'
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '30px'
        }}>
          {/* Brand */}
          <div>
            <div style={{ fontSize: '32px', marginBottom: '10px' }}>🎂</div>
            <h3 style={{
              fontSize: '22px',
              fontWeight: 'bold',
              color: '#d81b60'
            }}>
              <span style={{ color: '#fff' }}>Smart</span><span style={{ color: '#d81b60' }}>Bake</span>
            </h3>
            <p style={{
              fontSize: '14px',
              opacity: 0.7,
              marginTop: '10px',
              lineHeight: '1.6'
            }}>
              AI-Powered Bakery Management System
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{
              fontSize: '16px',
              fontWeight: 'bold',
              marginBottom: '15px',
              color: '#d81b60'
            }}>Quick Links</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {['Home', 'Products', 'Custom Cakes', 'Contact Us'].map((item) => (
                <button key={item} onClick={() => navigate(item === 'Home' ? '/' : item === 'Products' ? '/products' : item === 'Custom Cakes' ? '/customize' : '/contact')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'rgba(255,255,255,0.7)',
                    textAlign: 'left',
                    fontSize: '14px',
                    cursor: 'pointer',
                    transition: 'color 0.3s',
                    padding: '0'
                  }}
                  onMouseEnter={(e) => e.target.style.color = '#d81b60'}
                  onMouseLeave={(e) => e.target.style.color = 'rgba(255,255,255,0.7)'}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Customer Service */}
          <div>
            <h4 style={{
              fontSize: '16px',
              fontWeight: 'bold',
              marginBottom: '15px',
              color: '#d81b60'
            }}>Customer Service</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {['About Us', 'Contact Us', 'FAQs'].map((item) => (
                <button key={item} onClick={() => navigate(item === 'About Us' ? '/about' : '/contact')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'rgba(255,255,255,0.7)',
                    textAlign: 'left',
                    fontSize: '14px',
                    cursor: 'pointer',
                    transition: 'color 0.3s',
                    padding: '0'
                  }}
                  onMouseEnter={(e) => e.target.style.color = '#d81b60'}
                  onMouseLeave={(e) => e.target.style.color = 'rgba(255,255,255,0.7)'}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Contact Info */}
          <div>
            <h4 style={{
              fontSize: '16px',
              fontWeight: 'bold',
              marginBottom: '15px',
              color: '#d81b60'
            }}>Get in Touch</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px', opacity: 0.7 }}>
              <p>📧 {settings.siteEmail}</p>
              <p>📞 {settings.sitePhone}</p>
              <p>📍 {settings.siteAddress}</p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div style={{
          maxWidth: '1200px',
          margin: '30px auto 0',
          paddingTop: '20px',
          borderTop: '1px solid rgba(255,255,255,0.1)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '15px',
          fontSize: '14px',
          opacity: 0.7
        }}>
          <p>© 2024 {settings.siteName}. All Rights Reserved.</p>
          <div style={{ display: 'flex', gap: '15px' }}>
            <span>💳 VISA</span>
            <span>💳 PayPal</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default About;