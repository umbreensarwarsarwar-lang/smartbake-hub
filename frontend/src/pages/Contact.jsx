import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function Contact() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    alert('📩 Thank you for contacting us! We will get back to you soon.');
    setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    setTimeout(() => setSubmitted(false), 3000);
  };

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
        overflow: 'hidden'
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
          <div style={{ fontSize: '64px', marginBottom: '15px' }}>📞</div>
          <h1 style={{
            fontSize: '48px',
            fontWeight: 'bold',
            marginBottom: '10px',
            letterSpacing: '2px',
            color: '#ffffff'
          }}>
            Contact Us
          </h1>
          <p style={{
            fontSize: '20px',
            opacity: 0.9,
            maxWidth: '600px',
            margin: '0 auto',
            color: '#fce4ec'
          }}>
            We'd love to hear from you! Send us a message and we'll respond as soon as possible.
          </p>
        </div>
      </div>

      {/* ===== MAIN CONTACT SECTION ===== */}
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '40px 20px'
      }}>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '40px',
          alignItems: 'start'
        }}>

          {/* ===== LEFT SIDE: Contact Form ===== */}
          <div style={{
            backgroundColor: '#ffffff',
            padding: '35px',
            borderRadius: '20px',
            boxShadow: '0 4px 20px rgba(216, 27, 96, 0.06)',
            border: '1px solid #fce4ec'
          }}>
            <h2 style={{
              fontSize: '24px',
              color: '#4a1a2a',
              marginBottom: '5px',
              fontWeight: 'bold'
            }}>
              📧 Send Us a Message
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '25px'
            }}>
              Fill in the form below and we'll get back to you.
            </p>

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '5px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  fontSize: '14px'
                }}>
                  Your Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="John Doe"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1.5px solid #fce4ec',
                    borderRadius: '12px',
                    fontSize: '15px',
                    transition: 'all 0.3s ease',
                    backgroundColor: '#fdf2f5',
                    outline: 'none',
                    color: '#4a1a2a',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#d81b60';
                    e.target.style.boxShadow = '0 0 0 4px rgba(216, 27, 96, 0.1)';
                    e.target.style.backgroundColor = '#ffffff';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#fce4ec';
                    e.target.style.boxShadow = 'none';
                    e.target.style.backgroundColor = '#fdf2f5';
                  }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '5px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  fontSize: '14px'
                }}>
                  Your Email *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="your@email.com"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1.5px solid #fce4ec',
                    borderRadius: '12px',
                    fontSize: '15px',
                    transition: 'all 0.3s ease',
                    backgroundColor: '#fdf2f5',
                    outline: 'none',
                    color: '#4a1a2a',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#d81b60';
                    e.target.style.boxShadow = '0 0 0 4px rgba(216, 27, 96, 0.1)';
                    e.target.style.backgroundColor = '#ffffff';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#fce4ec';
                    e.target.style.boxShadow = 'none';
                    e.target.style.backgroundColor = '#fdf2f5';
                  }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '5px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  fontSize: '14px'
                }}>
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+92 300 1234567"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1.5px solid #fce4ec',
                    borderRadius: '12px',
                    fontSize: '15px',
                    transition: 'all 0.3s ease',
                    backgroundColor: '#fdf2f5',
                    outline: 'none',
                    color: '#4a1a2a',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#d81b60';
                    e.target.style.boxShadow = '0 0 0 4px rgba(216, 27, 96, 0.1)';
                    e.target.style.backgroundColor = '#ffffff';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#fce4ec';
                    e.target.style.boxShadow = 'none';
                    e.target.style.backgroundColor = '#fdf2f5';
                  }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '5px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  fontSize: '14px'
                }}>
                  Subject *
                </label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  placeholder="Order Inquiry"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1.5px solid #fce4ec',
                    borderRadius: '12px',
                    fontSize: '15px',
                    transition: 'all 0.3s ease',
                    backgroundColor: '#fdf2f5',
                    outline: 'none',
                    color: '#4a1a2a',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#d81b60';
                    e.target.style.boxShadow = '0 0 0 4px rgba(216, 27, 96, 0.1)';
                    e.target.style.backgroundColor = '#ffffff';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#fce4ec';
                    e.target.style.boxShadow = 'none';
                    e.target.style.backgroundColor = '#fdf2f5';
                  }}
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '5px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  fontSize: '14px'
                }}>
                  Your Message *
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  placeholder="Write your message here..."
                  rows="4"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1.5px solid #fce4ec',
                    borderRadius: '12px',
                    fontSize: '15px',
                    transition: 'all 0.3s ease',
                    backgroundColor: '#fdf2f5',
                    outline: 'none',
                    color: '#4a1a2a',
                    boxSizing: 'border-box',
                    resize: 'vertical',
                    fontFamily: 'inherit'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#d81b60';
                    e.target.style.boxShadow = '0 0 0 4px rgba(216, 27, 96, 0.1)';
                    e.target.style.backgroundColor = '#ffffff';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#fce4ec';
                    e.target.style.boxShadow = 'none';
                    e.target.style.backgroundColor = '#fdf2f5';
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={submitted}
                style={{
                  width: '100%',
                  padding: '14px',
                  backgroundColor: submitted ? '#aaaaaa' : '#d81b60',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '18px',
                  fontWeight: 'bold',
                  cursor: submitted ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 20px rgba(216, 27, 96, 0.3)'
                }}
                onMouseEnter={(e) => {
                  if (!submitted) {
                    e.target.style.backgroundColor = '#ad1457';
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 6px 30px rgba(216, 27, 96, 0.4)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!submitted) {
                    e.target.style.backgroundColor = '#d81b60';
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 4px 20px rgba(216, 27, 96, 0.3)';
                  }
                }}
              >
                {submitted ? '✅ Sending...' : '📩 Send Message'}
              </button>
            </form>
          </div>

          {/* ===== RIGHT SIDE: Image + Contact Info ===== */}
          <div>

            {/* Image Card */}
            <div style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              overflow: 'hidden',
              boxShadow: '0 4px 20px rgba(216, 27, 96, 0.06)',
              border: '1px solid #fce4ec',
              marginBottom: '25px'
            }}>
              <img
                src="/images/cakes/birthday-chocolate.jpg"
                alt="Bakery"
                style={{
                  width: '100%',
                  height: '220px',
                  objectFit: 'cover'
                }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://via.placeholder.com/600x220/fdf2f5/d81b60?text=🧁+SmartBake+Hub';
                }}
              />
              <div style={{
                padding: '20px',
                textAlign: 'center',
                backgroundColor: '#fdf2f5'
              }}>
                <div style={{ fontSize: '28px' }}>🧁</div>
                <h3 style={{
                  fontSize: '18px',
                  color: '#4a1a2a',
                  marginTop: '5px',
                  fontWeight: 'bold'
                }}>
                  SmartBake Hub
                </h3>
                <p style={{
                  fontSize: '14px',
                  color: '#5d3a4a'
                }}>
                  Bake Memories, Share Happiness
                </p>
              </div>
            </div>

            {/* Contact Information */}
            <div style={{
              backgroundColor: '#ffffff',
              padding: '30px',
              borderRadius: '20px',
              boxShadow: '0 4px 20px rgba(216, 27, 96, 0.06)',
              border: '1px solid #fce4ec'
            }}>
              <h2 style={{
                fontSize: '22px',
                color: '#4a1a2a',
                marginBottom: '20px',
                fontWeight: 'bold'
              }}>
                📍 Contact Information
              </h2>

              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{ fontSize: '22px', color: '#d81b60', minWidth: '36px' }}>📍</div>
                  <div>
                    <div style={{ fontWeight: 'bold', color: '#4a1a2a', marginBottom: '3px' }}>Our Location</div>
                    <div style={{ color: '#5d3a4a', fontSize: '14px', lineHeight: '1.6' }}>
                      123 Bakery Street, Model Town, Lahore, Pakistan
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{ fontSize: '22px', color: '#d81b60', minWidth: '36px' }}>📞</div>
                  <div>
                    <div style={{ fontWeight: 'bold', color: '#4a1a2a', marginBottom: '3px' }}>Phone Number</div>
                    <div style={{ color: '#5d3a4a', fontSize: '14px', lineHeight: '1.8' }}>
                      +92 300 1234567<br />
                      +92 321 7654321
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{ fontSize: '22px', color: '#d81b60', minWidth: '36px' }}>📧</div>
                  <div>
                    <div style={{ fontWeight: 'bold', color: '#4a1a2a', marginBottom: '3px' }}>Email Address</div>
                    <div style={{ color: '#5d3a4a', fontSize: '14px', lineHeight: '1.8' }}>
                      info@smartbakehub.com<br />
                      support@smartbakehub.com
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{ fontSize: '22px', color: '#d81b60', minWidth: '36px' }}>🕐</div>
                  <div>
                    <div style={{ fontWeight: 'bold', color: '#4a1a2a', marginBottom: '3px' }}>Working Hours</div>
                    <div style={{ color: '#5d3a4a', fontSize: '14px', lineHeight: '1.8' }}>
                      Monday - Sunday<br />
                      9:00 AM - 10:00 PM
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== TRUST BADGES ===== */}
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '0 20px 40px'
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px'
        }}>
          {[
            { icon: '💬', title: 'Quick Support', desc: 'We reply within 24 hours' },
            { icon: '❤️', title: '100% Satisfaction', desc: 'We care about our customers' },
            { icon: '🚚', title: 'Fast Delivery', desc: 'On time, every time' },
            { icon: '🧁', title: 'Made with Love', desc: 'Because you deserve the best' }
          ].map((badge, index) => (
            <div key={index} style={{
              backgroundColor: '#ffffff',
              padding: '25px',
              borderRadius: '16px',
              textAlign: 'center',
              border: '1px solid #fce4ec',
              boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)',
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
              <div style={{ fontSize: '36px' }}>{badge.icon}</div>
              <div style={{
                fontSize: '16px',
                fontWeight: 'bold',
                color: '#4a1a2a',
                marginTop: '10px'
              }}>
                {badge.title}
              </div>
              <div style={{ fontSize: '13px', color: '#5d3a4a', marginTop: '4px' }}>
                {badge.desc}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ===== FOOTER ===== */}
      <footer style={{
        backgroundColor: '#4a1a2a',
        color: '#fff',
        padding: '50px 20px 30px'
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
            <div style={{ fontSize: '32px', marginBottom: '10px' }}>🧁</div>
            <h3 style={{
              fontSize: '22px',
              fontWeight: 'bold',
              color: '#d81b60'
            }}>
              Smart<span style={{ color: '#fff' }}>Bake</span>
            </h3>
            <p style={{
              fontSize: '14px',
              opacity: 0.7,
              marginTop: '10px',
              lineHeight: '1.6'
            }}>
              SmartBake Hub is your one-stop destination for delicious cakes, custom orders and sweet moments.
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
              {['Home', 'Products', 'Custom Cakes', 'Occasions', 'Offers'].map((item) => (
                <Link key={item} to={item === 'Home' ? '/' : item === 'Products' ? '/products' : item === 'Custom Cakes' ? '/customize' : '#'}
                  style={{
                    color: 'rgba(255,255,255,0.7)',
                    textDecoration: 'none',
                    fontSize: '14px',
                    transition: 'color 0.3s'
                  }}
                  onMouseEnter={(e) => e.target.style.color = '#d81b60'}
                  onMouseLeave={(e) => e.target.style.color = 'rgba(255,255,255,0.7)'}
                >
                  {item}
                </Link>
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
              {['About Us', 'Contact Us', 'FAQs', 'Shipping & Delivery', 'Returns & Refunds'].map((item) => (
                <Link key={item} to={item === 'About Us' ? '/about' : item === 'Contact Us' ? '/contact' : '#'}
                  style={{
                    color: 'rgba(255,255,255,0.7)',
                    textDecoration: 'none',
                    fontSize: '14px',
                    transition: 'color 0.3s'
                  }}
                  onMouseEnter={(e) => e.target.style.color = '#d81b60'}
                  onMouseLeave={(e) => e.target.style.color = 'rgba(255,255,255,0.7)'}
                >
                  {item}
                </Link>
              ))}
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <h4 style={{
              fontSize: '16px',
              fontWeight: 'bold',
              marginBottom: '15px',
              color: '#d81b60'
            }}>Newsletter</h4>
            <p style={{
              fontSize: '14px',
              opacity: 0.7,
              marginBottom: '15px'
            }}>
              Subscribe to get updates on offers and new products.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <input
                type="email"
                placeholder="Enter your email"
                style={{
                  flex: 1,
                  padding: '10px 15px',
                  borderRadius: '10px',
                  border: 'none',
                  fontSize: '14px',
                  minWidth: '150px',
                  backgroundColor: '#fdf2f5',
                  color: '#4a1a2a'
                }}
              />
              <button style={{
                padding: '10px 20px',
                backgroundColor: '#d81b60',
                color: '#ffffff',
                border: 'none',
                borderRadius: '10px',
                fontSize: '14px',
                fontWeight: 'bold',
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
                Subscribe
              </button>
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
          <p>© 2024 SmartBake Hub. All Rights Reserved.</p>
          <div style={{ display: 'flex', gap: '15px' }}>
            <span>💳 VISA</span>
            <span>💳 PayPal</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Contact;