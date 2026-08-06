import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function MoodThemes() {
  const navigate = useNavigate();

  // ===== STATE =====
  const [currentTheme, setCurrentTheme] = useState('default');
  const [showPreview, setShowPreview] = useState(false);
  const [previewTheme, setPreviewTheme] = useState(null);
  const [themeApplied, setThemeApplied] = useState(false);

  // ===== THEME DEFINITIONS =====
  const themes = {
    happy: {
      id: 'happy',
      name: 'Happy',
      emoji: '😊',
      description: 'Bright and cheerful vibes',
      colors: {
        primary: '#FF6B00',
        secondary: '#FFD700',
        background: '#FFF8E1',
        accent: '#FF9800',
        text: '#4a1a2a',
        cardBg: '#ffffff',
        border: '#FFD54F',
        gradient: 'linear-gradient(135deg, #FFF8E1 0%, #FFE0B2 50%, #FFCC80 100%)'
      },
      button: '#FF6B00',
      buttonHover: '#E65100'
    },
    romantic: {
      id: 'romantic',
      name: 'Romantic',
      emoji: '💕',
      description: 'Soft and dreamy pink',
      colors: {
        primary: '#d81b60',
        secondary: '#f06292',
        background: '#fce4ec',
        accent: '#e91e63',
        text: '#4a1a2a',
        cardBg: '#ffffff',
        border: '#f8bbd0',
        gradient: 'linear-gradient(135deg, #fce4ec 0%, #f8bbd0 50%, #f06292 100%)'
      },
      button: '#d81b60',
      buttonHover: '#ad1457'
    },
    cozy: {
      id: 'cozy',
      name: 'Cozy',
      emoji: '🏠',
      description: 'Warm and comforting tones',
      colors: {
        primary: '#8D6E63',
        secondary: '#D7CCC8',
        background: '#EFEBE9',
        accent: '#A1887F',
        text: '#3E2723',
        cardBg: '#ffffff',
        border: '#D7CCC8',
        gradient: 'linear-gradient(135deg, #EFEBE9 0%, #D7CCC8 50%, #BCAAA4 100%)'
      },
      button: '#8D6E63',
      buttonHover: '#6D4C41'
    },
    adventurous: {
      id: 'adventurous',
      name: 'Adventurous',
      emoji: '🌟',
      description: 'Bold and exciting purple',
      colors: {
        primary: '#7B1FA2',
        secondary: '#CE93D8',
        background: '#F3E5F5',
        accent: '#9C27B0',
        text: '#4a1a2a',
        cardBg: '#ffffff',
        border: '#CE93D8',
        gradient: 'linear-gradient(135deg, #F3E5F5 0%, #E1BEE7 50%, #CE93D8 100%)'
      },
      button: '#7B1FA2',
      buttonHover: '#4A148C'
    },
    calm: {
      id: 'calm',
      name: 'Calm',
      emoji: '🌿',
      description: 'Peaceful green and blue',
      colors: {
        primary: '#388E3C',
        secondary: '#81C784',
        background: '#E8F5E9',
        accent: '#43A047',
        text: '#1B5E20',
        cardBg: '#ffffff',
        border: '#A5D6A7',
        gradient: 'linear-gradient(135deg, #E8F5E9 0%, #C8E6C9 50%, #A5D6A7 100%)'
      },
      button: '#388E3C',
      buttonHover: '#1B5E20'
    },
    celebratory: {
      id: 'celebratory',
      name: 'Celebratory',
      emoji: '🎉',
      description: 'Festive and joyful',
      colors: {
        primary: '#F9A825',
        secondary: '#FFB300',
        background: '#FFF8E1',
        accent: '#FF6F00',
        text: '#4a1a2a',
        cardBg: '#ffffff',
        border: '#FFD54F',
        gradient: 'linear-gradient(135deg, #FFF8E1 0%, #FFE082 50%, #FFD54F 100%)'
      },
      button: '#F9A825',
      buttonHover: '#F57F17'
    },
    elegant: {
      id: 'elegant',
      name: 'Elegant',
      emoji: '👑',
      description: 'Sophisticated black and gold',
      colors: {
        primary: '#1A1A2E',
        secondary: '#C9B037',
        background: '#F5F5F5',
        accent: '#B8860B',
        text: '#1A1A2E',
        cardBg: '#ffffff',
        border: '#C9B037',
        gradient: 'linear-gradient(135deg, #F5F5F5 0%, #E8E8E8 50%, #C9B037 100%)'
      },
      button: '#1A1A2E',
      buttonHover: '#0D0D1A'
    },
    nature: {
      id: 'nature',
      name: 'Nature',
      emoji: '🌸',
      description: 'Fresh and organic',
      colors: {
        primary: '#2E7D32',
        secondary: '#A5D6A7',
        background: '#F1F8E9',
        accent: '#388E3C',
        text: '#1B5E20',
        cardBg: '#ffffff',
        border: '#81C784',
        gradient: 'linear-gradient(135deg, #F1F8E9 0%, #DCEDC8 50%, #C5E1A5 100%)'
      },
      button: '#2E7D32',
      buttonHover: '#1B5E20'
    }
  };

  // ===== LOAD SAVED THEME =====
  useEffect(() => {
    const savedTheme = localStorage.getItem('moodTheme');
    if (savedTheme && themes[savedTheme]) {
      setCurrentTheme(savedTheme);
      applyThemeToRoot(savedTheme);
    }
  }, []);

  // ===== APPLY THEME TO ROOT =====
  const applyThemeToRoot = (themeId) => {
    const theme = themes[themeId];
    if (!theme) return;

    const root = document.documentElement;
    const colors = theme.colors;

    root.style.setProperty('--mood-primary', colors.primary);
    root.style.setProperty('--mood-secondary', colors.secondary);
    root.style.setProperty('--mood-background', colors.background);
    root.style.setProperty('--mood-accent', colors.accent);
    root.style.setProperty('--mood-text', colors.text);
    root.style.setProperty('--mood-card-bg', colors.cardBg);
    root.style.setProperty('--mood-border', colors.border);
    root.style.setProperty('--mood-gradient', colors.gradient);
    root.style.setProperty('--mood-button', theme.button);
    root.style.setProperty('--mood-button-hover', theme.buttonHover);
  };

  // ===== APPLY THEME =====
  const applyTheme = (themeId) => {
    const theme = themes[themeId];
    if (!theme) return;

    applyThemeToRoot(themeId);
    localStorage.setItem('moodTheme', themeId);
    setCurrentTheme(themeId);
    setThemeApplied(true);
    setTimeout(() => setThemeApplied(false), 2000);
  };

  // ===== RESET THEME =====
  const resetTheme = () => {
    const root = document.documentElement;
    root.style.setProperty('--mood-primary', '#d81b60');
    root.style.setProperty('--mood-secondary', '#f06292');
    root.style.setProperty('--mood-background', '#fff5f7');
    root.style.setProperty('--mood-accent', '#fce4ec');
    root.style.setProperty('--mood-text', '#4a1a2a');
    root.style.setProperty('--mood-card-bg', '#ffffff');
    root.style.setProperty('--mood-border', '#fce4ec');
    root.style.setProperty('--mood-gradient', 'linear-gradient(135deg, #fff5f7 0%, #ffffff 50%, #fce4ec 100%)');
    root.style.setProperty('--mood-button', '#d81b60');
    root.style.setProperty('--mood-button-hover', '#ad1457');

    localStorage.removeItem('moodTheme');
    setCurrentTheme('default');
  };

  // ===== PREVIEW THEME =====
  const handlePreview = (themeId) => {
    setPreviewTheme(themeId);
    setShowPreview(true);
    applyThemeToRoot(themeId);
  };

  // ===== CLOSE PREVIEW =====
  const closePreview = () => {
    setShowPreview(false);
    setPreviewTheme(null);
    if (currentTheme !== 'default' && themes[currentTheme]) {
      applyThemeToRoot(currentTheme);
    } else {
      resetTheme();
    }
  };

  // ===== APPLY FROM PREVIEW =====
  const applyFromPreview = () => {
    setShowPreview(false);
    if (previewTheme) {
      applyTheme(previewTheme);
    }
  };

  // ===== GET CURRENT THEME OBJECT =====
  const currentThemeObj = currentTheme !== 'default' ? themes[currentTheme] : null;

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
        }}>🎨</div>
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '-30px',
          fontSize: '120px',
          opacity: 0.08
        }}>🌈</div>
        
        <h1 style={{
          fontSize: '38px',
          color: '#ffffff',
          fontWeight: 'bold',
          marginBottom: '8px',
          position: 'relative',
          zIndex: 1
        }}>
          🎨 Mood Themes
        </h1>
        <p style={{
          fontSize: '16px',
          color: 'rgba(255,255,255,0.9)',
          maxWidth: '500px',
          margin: '0 auto',
          position: 'relative',
          zIndex: 1
        }}>
          Choose a theme that matches your mood and personalize your bakery experience!
        </p>

        {currentTheme !== 'default' && currentThemeObj && (
          <div style={{
            marginTop: '15px',
            padding: '8px 20px',
            backgroundColor: 'rgba(255,255,255,0.15)',
            borderRadius: '20px',
            display: 'inline-block',
            position: 'relative',
            zIndex: 1
          }}>
            <span style={{ color: '#fff' }}>
              🌟 Current Theme: {currentThemeObj.emoji} {currentThemeObj.name}
            </span>
          </div>
        )}
      </div>

      {/* ===== THEME APPLIED NOTIFICATION ===== */}
      {themeApplied && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          backgroundColor: '#4CAF50',
          color: '#fff',
          padding: '12px 25px',
          borderRadius: '12px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
          zIndex: 1000,
          animation: 'slideIn 0.5s ease'
        }}>
          ✅ Theme applied successfully!
        </div>
      )}

      {/* ===== QUICK ACTIONS ===== */}
      <div style={{
        display: 'flex',
        gap: '12px',
        marginBottom: '25px',
        justifyContent: 'center',
        flexWrap: 'wrap'
      }}>
        <button
          onClick={resetTheme}
          style={{
            padding: '10px 25px',
            backgroundColor: '#ffffff',
            color: '#4a1a2a',
            border: '2px solid #fce4ec',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#fce4ec';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = '#ffffff';
          }}
        >
          🔄 Reset Theme
        </button>
        <button
          onClick={() => navigate('/')}
          style={{
            padding: '10px 25px',
            backgroundColor: '#1a1a2e',
            color: '#fff',
            border: 'none',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#16213e';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = '#1a1a2e';
          }}
        >
          🏠 Preview on Homepage
        </button>
      </div>

      {/* ===== MOOD THEMES GRID ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
        gap: '20px',
        marginBottom: '30px'
      }}>
        {Object.values(themes).map((theme) => (
          <div
            key={theme.id}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              padding: '25px',
              border: currentTheme === theme.id ? '3px solid #d81b60' : '2px solid #fce4ec',
              textAlign: 'center',
              transition: 'all 0.3s ease',
              cursor: 'pointer',
              boxShadow: currentTheme === theme.id ? '0 8px 30px rgba(216,27,96,0.12)' : '0 2px 10px rgba(0,0,0,0.04)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.08)';
            }}
            onMouseLeave={(e) => {
              if (currentTheme !== theme.id) {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.04)';
              }
            }}
          >
            {/* Color Preview Strip */}
            <div style={{
              display: 'flex',
              gap: '4px',
              marginBottom: '15px',
              justifyContent: 'center'
            }}>
              <div style={{
                width: '30px',
                height: '8px',
                borderRadius: '4px',
                backgroundColor: theme.colors.primary
              }} />
              <div style={{
                width: '30px',
                height: '8px',
                borderRadius: '4px',
                backgroundColor: theme.colors.secondary
              }} />
              <div style={{
                width: '30px',
                height: '8px',
                borderRadius: '4px',
                backgroundColor: theme.colors.accent
              }} />
              <div style={{
                width: '30px',
                height: '8px',
                borderRadius: '4px',
                backgroundColor: theme.colors.background
              }} />
            </div>

            <div style={{ fontSize: '48px' }}>{theme.emoji}</div>
            <h3 style={{
              fontSize: '20px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginTop: '8px'
            }}>
              {theme.name}
            </h3>
            <p style={{
              fontSize: '13px',
              color: '#5d3a4a',
              marginBottom: '12px'
            }}>
              {theme.description}
            </p>

            {currentTheme === theme.id && (
              <div style={{
                backgroundColor: '#4CAF50',
                color: '#fff',
                padding: '4px 12px',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: 'bold',
                display: 'inline-block',
                marginBottom: '10px'
              }}>
                ✅ Active
              </div>
            )}

            <div style={{
              display: 'flex',
              gap: '10px',
              justifyContent: 'center',
              flexWrap: 'wrap'
            }}>
              <button
                onClick={() => applyTheme(theme.id)}
                style={{
                  padding: '8px 20px',
                  backgroundColor: theme.button,
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  flex: 1
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = theme.buttonHover;
                  e.target.style.transform = 'scale(1.05)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = theme.button;
                  e.target.style.transform = 'scale(1)';
                }}
              >
                Apply Theme
              </button>
              <button
                onClick={() => handlePreview(theme.id)}
                style={{
                  padding: '8px 16px',
                  backgroundColor: 'transparent',
                  color: '#5d3a4a',
                  border: '1px solid #fce4ec',
                  borderRadius: '12px',
                  fontSize: '13px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = '#fdf2f5';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = 'transparent';
                }}
              >
                👁️ Preview
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ===== PREVIEW MODAL ===== */}
      {showPreview && previewTheme && themes[previewTheme] && (
        <div style={{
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
          backdropFilter: 'blur(8px)'
        }}
        onClick={closePreview}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            maxWidth: '500px',
            width: '100%',
            padding: '35px',
            position: 'relative',
            boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
            maxHeight: '90vh',
            overflow: 'auto'
          }}
          onClick={(e) => e.stopPropagation()}>
            <button
              onClick={closePreview}
              style={{
                position: 'absolute',
                top: '15px',
                right: '20px',
                fontSize: '28px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#5d3a4a'
              }}
            >
              ✕
            </button>

            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '64px' }}>{themes[previewTheme].emoji}</div>
              <h2 style={{
                fontSize: '28px',
                color: '#4a1a2a',
                fontWeight: 'bold',
                marginTop: '5px'
              }}>
                Preview: {themes[previewTheme].name} Theme
              </h2>
              <p style={{
                color: '#5d3a4a',
                marginBottom: '20px'
              }}>
                {themes[previewTheme].description}
              </p>

              {/* Color Palette Preview */}
              <div style={{
                backgroundColor: '#fdf2f5',
                padding: '15px',
                borderRadius: '12px',
                marginBottom: '20px'
              }}>
                <p style={{ fontSize: '13px', color: '#5d3a4a', marginBottom: '10px' }}>Color Palette</p>
                <div style={{
                  display: 'flex',
                  gap: '8px',
                  justifyContent: 'center',
                  flexWrap: 'wrap'
                }}>
                  {Object.entries(themes[previewTheme].colors).map(([key, value]) => (
                    <div key={key} style={{ textAlign: 'center' }}>
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '8px',
                        backgroundColor: value,
                        border: '1px solid #fce4ec',
                        margin: '0 auto'
                      }} />
                      <div style={{ fontSize: '9px', color: '#5d3a4a', marginTop: '3px' }}>{key}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{
                display: 'flex',
                gap: '12px',
                flexWrap: 'wrap',
                justifyContent: 'center'
              }}>
                <button
                  onClick={applyFromPreview}
                  style={{
                    padding: '12px 30px',
                    backgroundColor: themes[previewTheme].button,
                    color: '#fff',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    flex: 1,
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = themes[previewTheme].buttonHover;
                    e.target.style.transform = 'scale(1.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = themes[previewTheme].button;
                    e.target.style.transform = 'scale(1)';
                  }}
                >
                  Apply Theme
                </button>
                <button
                  onClick={closePreview}
                  style={{
                    padding: '12px 30px',
                    backgroundColor: 'transparent',
                    color: '#5d3a4a',
                    border: '1px solid #fce4ec',
                    borderRadius: '12px',
                    fontSize: '14px',
                    cursor: 'pointer',
                    flex: 1
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== BENEFITS SECTION ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        padding: '25px',
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        border: '1px solid #fce4ec',
        marginBottom: '25px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '32px' }}>🎨</div>
          <h4 style={{ fontSize: '15px', color: '#4a1a2a', fontWeight: 'bold' }}>Personalize</h4>
          <p style={{ fontSize: '12px', color: '#5d3a4a' }}>Match your mood</p>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '32px' }}>🌈</div>
          <h4 style={{ fontSize: '15px', color: '#4a1a2a', fontWeight: 'bold' }}>Variety</h4>
          <p style={{ fontSize: '12px', color: '#5d3a4a' }}>8 unique themes</p>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '32px' }}>💾</div>
          <h4 style={{ fontSize: '15px', color: '#4a1a2a', fontWeight: 'bold' }}>Save</h4>
          <p style={{ fontSize: '12px', color: '#5d3a4a' }}>Your preference stays</p>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '32px' }}>👁️</div>
          <h4 style={{ fontSize: '15px', color: '#4a1a2a', fontWeight: 'bold' }}>Preview</h4>
          <p style={{ fontSize: '12px', color: '#5d3a4a' }}>See before applying</p>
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
        textAlign: 'center'
      }}>
        <div>
          <div style={{ fontSize: '28px' }}>🎨</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>8 Themes</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Choose your vibe</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>🌈</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Instant Apply</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>One click change</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>💾</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Auto Save</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Remembered always</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>✨</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Free</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>No extra cost</div>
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

      {/* ===== ANIMATIONS ===== */}
      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>

    </div>
  );
}

export default MoodThemes;