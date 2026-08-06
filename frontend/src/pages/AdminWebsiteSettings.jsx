// frontend/src/pages/AdminWebsiteSettings.jsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function AdminWebsiteSettings() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('general');
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // ===== CHECK ADMIN ACCESS =====
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
      alert('🔒 Admin access only!');
      navigate('/dashboard');
      return;
    }
    fetchSettings();
  }, []);

  // ===== FETCH ALL SETTINGS =====
  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await API.get('/admin/settings');
      const data = response.data;
      
      // Update all settings with fetched data
      if (data.general) setGeneralSettings(data.general);
      if (data.appearance) setAppearanceSettings(data.appearance);
      if (data.headerFooter) setHeaderFooterSettings(data.headerFooter);
      if (data.homepage) setHomepageSettings(data.homepage);
      if (data.seo) setSeoSettings(data.seo);
      if (data.social) setSocialSettings(data.social);
      
    } catch (error) {
      console.error('❌ Error fetching settings:', error);
      setNotification({
        type: 'error',
        message: error.response?.data?.message || '❌ Failed to load settings'
      });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // ===== GENERAL SETTINGS =====
  const [generalSettings, setGeneralSettings] = useState({
    siteName: 'SmartBake Hub',
    siteTagline: 'Bake with Love, Serve with Joy',
    siteEmail: 'info@smartbake.com',
    sitePhone: '+92 300 1234567',
    siteAddress: 'House #12, Street 5, Faisalabad, Pakistan',
    siteCurrency: 'PKR',
    siteLanguage: 'en'
  });

  // ===== APPEARANCE SETTINGS =====
  const [appearanceSettings, setAppearanceSettings] = useState({
    primaryColor: '#d81b60',
    secondaryColor: '#1a1a2e',
    fontFamily: 'Poppins, sans-serif'
  });

  // ===== HEADER & FOOTER =====
  const [headerFooterSettings, setHeaderFooterSettings] = useState({
    topBarText: 'Free Delivery on Orders Above Rs. 1000',
    footerText: '© 2024 SmartBake Hub. All rights reserved.'
  });

  // ===== HOMEPAGE SETTINGS =====
  const [homepageSettings, setHomepageSettings] = useState({
    heroTitle: 'Freshly Baked with Love',
    heroSubtitle: 'Indulge in our delicious cakes, pastries, and desserts.',
    heroButtonText: 'Explore Our Menu',
    heroButtonLink: '/products'
  });

  // ===== SEO SETTINGS =====
  const [seoSettings, setSeoSettings] = useState({
    metaTitle: 'SmartBake Hub - Premium Bakery in Faisalabad',
    metaDescription: 'Order delicious cakes, pastries, and desserts online. Freshly baked with love.'
  });

  // ===== SOCIAL MEDIA SETTINGS =====
  const [socialSettings, setSocialSettings] = useState({
    facebook: 'https://facebook.com/smartbake',
    instagram: 'https://instagram.com/smartbake',
    youtube: 'https://youtube.com/smartbake',
    whatsapp: 'https://wa.me/923001234567'
  });

  // ===== COLOR OPTIONS =====
  const colorOptions = [
    { name: 'Pink', value: '#d81b60' },
    { name: 'Rose', value: '#e91e63' },
    { name: 'Red', value: '#f44336' },
    { name: 'Purple', value: '#9C27B0' },
    { name: 'Deep Purple', value: '#1a1a2e' },
    { name: 'Blue', value: '#2196F3' },
    { name: 'Green', value: '#4CAF50' },
    { name: 'Orange', value: '#FF9800' }
  ];

  // ===== HANDLE SAVE SETTINGS =====
  const handleSave = async (section) => {
    try {
      setSaving(true);
      
      let endpoint = '';
      let data = {};
      
      switch(section) {
        case 'General':
          endpoint = '/admin/settings/general';
          data = generalSettings;
          break;
        case 'Appearance':
          endpoint = '/admin/settings/appearance';
          data = appearanceSettings;
          break;
        case 'Header & Footer':
          endpoint = '/admin/settings/header-footer';
          data = headerFooterSettings;
          break;
        case 'Homepage':
          endpoint = '/admin/settings/homepage';
          data = homepageSettings;
          break;
        case 'SEO':
          endpoint = '/admin/settings/seo';
          data = seoSettings;
          break;
        case 'Social Media':
          endpoint = '/admin/settings/social';
          data = socialSettings;
          break;
        default:
          throw new Error('Unknown section');
      }
      
      await API.put(endpoint, data);
      
      setNotification({
        type: 'success',
        message: `✅ ${section} settings saved successfully!`
      });
      setTimeout(() => setNotification(null), 3000);
      
    } catch (error) {
      console.error(`❌ Error saving ${section} settings:`, error);
      setNotification({
        type: 'error',
        message: error.response?.data?.message || `❌ Failed to save ${section} settings`
      });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setSaving(false);
    }
  };

  // ===== GET TAB DATA =====
  const tabs = [
    { id: 'general', icon: '⚙️', label: 'General' },
    { id: 'appearance', icon: '🎨', label: 'Appearance' },
    { id: 'header', icon: '📋', label: 'Header' },
    { id: 'homepage', icon: '🏠', label: 'Homepage' },
    { id: 'seo', icon: '🔍', label: 'SEO' },
    { id: 'social', icon: '📱', label: 'Social' }
  ];

  // ===== LOADING STATE =====
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '400px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px' }}>⏳</div>
          <h3 style={{ color: '#4a1a2a' }}>Loading Settings...</h3>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '30px 20px',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fff5f7 0%, #ffffff 50%, #fce4ec 100%)'
    }}>

      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '25px',
        flexWrap: 'wrap',
        gap: '15px'
      }}>
        <div>
          <h1 style={{
            fontSize: '32px',
            color: '#4a1a2a',
            fontWeight: 'bold'
          }}>
            ⚙️ Website Settings
          </h1>
          <p style={{
            fontSize: '14px',
            color: '#5d3a4a',
            marginTop: '4px'
          }}>
            Configure your bakery website settings
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={fetchSettings}
            style={{
              padding: '8px 16px',
              backgroundColor: '#6B2E2E',
              color: '#fff',
              border: 'none',
              borderRadius: '25px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            🔄 Refresh
          </button>
          <button
            onClick={() => navigate('/admin')}
            style={{
              padding: '8px 16px',
              backgroundColor: 'transparent',
              color: '#6B2E2E',
              border: '1px solid #6B2E2E',
              borderRadius: '25px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            ← Back
          </button>
        </div>
      </div>

      {/* Notification */}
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

      {/* Tabs */}
      <div style={{
        display: 'flex',
        gap: '8px',
        marginBottom: '25px',
        flexWrap: 'wrap',
        borderBottom: '2px solid #fce4ec',
        paddingBottom: '0'
      }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '10px 20px',
              backgroundColor: activeTab === tab.id ? '#d81b60' : 'transparent',
              color: activeTab === tab.id ? '#ffffff' : '#5d3a4a',
              border: 'none',
              borderBottom: activeTab === tab.id ? '3px solid #d81b60' : '3px solid transparent',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: activeTab === tab.id ? '600' : '400',
              transition: 'all 0.3s ease',
              borderRadius: '12px 12px 0 0',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{
        backgroundColor: '#ffffff',
        padding: '30px',
        borderRadius: '16px',
        border: '1px solid #fce4ec',
        boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)'
      }}>

        {/* ===== GENERAL ===== */}
        {activeTab === 'general' && (
          <div>
            <h2 style={{
              fontSize: '20px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '20px'
            }}>
              ⚙️ General Settings
            </h2>
            <div style={{ display: 'grid', gap: '15px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div>
                  <label style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#4a1a2a',
                    display: 'block',
                    marginBottom: '5px'
                  }}>
                    Site Name
                  </label>
                  <input
                    type="text"
                    value={generalSettings.siteName}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, siteName: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 15px',
                      borderRadius: '10px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      outline: 'none',
                      backgroundColor: '#fdf2f5',
                      color: '#4a1a2a'
                    }}
                    disabled={saving}
                  />
                </div>
                <div>
                  <label style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#4a1a2a',
                    display: 'block',
                    marginBottom: '5px'
                  }}>
                    Tagline
                  </label>
                  <input
                    type="text"
                    value={generalSettings.siteTagline}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, siteTagline: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 15px',
                      borderRadius: '10px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      outline: 'none',
                      backgroundColor: '#fdf2f5',
                      color: '#4a1a2a'
                    }}
                    disabled={saving}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div>
                  <label style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#4a1a2a',
                    display: 'block',
                    marginBottom: '5px'
                  }}>
                    Email
                  </label>
                  <input
                    type="email"
                    value={generalSettings.siteEmail}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, siteEmail: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 15px',
                      borderRadius: '10px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      outline: 'none',
                      backgroundColor: '#fdf2f5',
                      color: '#4a1a2a'
                    }}
                    disabled={saving}
                  />
                </div>
                <div>
                  <label style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#4a1a2a',
                    display: 'block',
                    marginBottom: '5px'
                  }}>
                    Phone
                  </label>
                  <input
                    type="text"
                    value={generalSettings.sitePhone}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, sitePhone: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 15px',
                      borderRadius: '10px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      outline: 'none',
                      backgroundColor: '#fdf2f5',
                      color: '#4a1a2a'
                    }}
                    disabled={saving}
                  />
                </div>
              </div>

              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  Address
                </label>
                <textarea
                  value={generalSettings.siteAddress}
                  onChange={(e) => setGeneralSettings({ ...generalSettings, siteAddress: e.target.value })}
                  rows="2"
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    resize: 'vertical',
                    backgroundColor: '#fdf2f5',
                    color: '#4a1a2a'
                  }}
                  disabled={saving}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div>
                  <label style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#4a1a2a',
                    display: 'block',
                    marginBottom: '5px'
                  }}>
                    Currency
                  </label>
                  <select
                    value={generalSettings.siteCurrency}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, siteCurrency: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 15px',
                      borderRadius: '10px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      outline: 'none',
                      backgroundColor: '#fdf2f5',
                      color: '#4a1a2a'
                    }}
                    disabled={saving}
                  >
                    <option value="PKR">🇵🇰 PKR</option>
                    <option value="USD">🇺🇸 USD</option>
                    <option value="EUR">🇪🇺 EUR</option>
                    <option value="GBP">🇬🇧 GBP</option>
                  </select>
                </div>
                <div>
                  <label style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#4a1a2a',
                    display: 'block',
                    marginBottom: '5px'
                  }}>
                    Language
                  </label>
                  <select
                    value={generalSettings.siteLanguage}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, siteLanguage: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 15px',
                      borderRadius: '10px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      outline: 'none',
                      backgroundColor: '#fdf2f5',
                      color: '#4a1a2a'
                    }}
                    disabled={saving}
                  >
                    <option value="en">🇬🇧 English</option>
                    <option value="ur">🇵🇰 Urdu</option>
                  </select>
                </div>
              </div>

              <button
                onClick={() => handleSave('General')}
                disabled={saving}
                style={{
                  padding: '12px 30px',
                  backgroundColor: saving ? '#f8bbd0' : '#d81b60',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: saving ? 'not-allowed' : 'pointer',
                  marginTop: '10px',
                  boxShadow: saving ? 'none' : '0 4px 20px rgba(216, 27, 96, 0.25)',
                  transition: 'all 0.3s ease'
                }}
              >
                {saving ? '⏳ Saving...' : '💾 Save General Settings'}
              </button>
            </div>
          </div>
        )}

        {/* ===== APPEARANCE ===== */}
        {activeTab === 'appearance' && (
          <div>
            <h2 style={{
              fontSize: '20px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '20px'
            }}>
              🎨 Appearance Settings
            </h2>
            <div style={{ display: 'grid', gap: '15px' }}>
              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  display: 'block',
                  marginBottom: '8px'
                }}>
                  Primary Color
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {colorOptions.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => setAppearanceSettings({ ...appearanceSettings, primaryColor: color.value })}
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        backgroundColor: color.value,
                        border: appearanceSettings.primaryColor === color.value ? '3px solid #1a1a2e' : '3px solid transparent',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        transform: appearanceSettings.primaryColor === color.value ? 'scale(1.1)' : 'scale(1)'
                      }}
                      title={color.name}
                      disabled={saving}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  display: 'block',
                  marginBottom: '8px'
                }}>
                  Secondary Color
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {colorOptions.slice(0, 6).map((color) => (
                    <button
                      key={color.value}
                      onClick={() => setAppearanceSettings({ ...appearanceSettings, secondaryColor: color.value })}
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        backgroundColor: color.value,
                        border: appearanceSettings.secondaryColor === color.value ? '3px solid #1a1a2e' : '3px solid transparent',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        transform: appearanceSettings.secondaryColor === color.value ? 'scale(1.1)' : 'scale(1)'
                      }}
                      disabled={saving}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  Font Family
                </label>
                <select
                  value={appearanceSettings.fontFamily}
                  onChange={(e) => setAppearanceSettings({ ...appearanceSettings, fontFamily: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: '#fdf2f5',
                    color: '#4a1a2a'
                  }}
                  disabled={saving}
                >
                  <option value="Poppins, sans-serif">Poppins</option>
                  <option value="Roboto, sans-serif">Roboto</option>
                  <option value="Open Sans, sans-serif">Open Sans</option>
                  <option value="Montserrat, sans-serif">Montserrat</option>
                  <option value="Lato, sans-serif">Lato</option>
                </select>
              </div>

              {/* Live Preview */}
              <div style={{
                padding: '20px',
                backgroundColor: '#fdf2f5',
                borderRadius: '12px',
                border: '1px solid #fce4ec',
                marginTop: '10px'
              }}>
                <p style={{
                  fontSize: '13px',
                  color: '#5d3a4a',
                  marginBottom: '12px',
                  fontWeight: '600'
                }}>
                  🎨 Live Preview
                </p>
                <div style={{
                  display: 'flex',
                  gap: '10px',
                  flexWrap: 'wrap',
                  alignItems: 'center'
                }}>
                  <button style={{
                    padding: '8px 20px',
                    backgroundColor: appearanceSettings.primaryColor,
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '14px',
                    cursor: 'default',
                    fontFamily: appearanceSettings.fontFamily
                  }}>
                    Primary Button
                  </button>
                  <button style={{
                    padding: '8px 20px',
                    backgroundColor: appearanceSettings.secondaryColor,
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '14px',
                    cursor: 'default',
                    fontFamily: appearanceSettings.fontFamily
                  }}>
                    Secondary Button
                  </button>
                  <span style={{
                    padding: '8px 16px',
                    backgroundColor: '#ffffff',
                    border: `2px solid ${appearanceSettings.primaryColor}`,
                    borderRadius: '8px',
                    color: appearanceSettings.primaryColor,
                    fontSize: '14px',
                    fontFamily: appearanceSettings.fontFamily
                  }}>
                    Outline
                  </span>
                  <span style={{
                    fontSize: '16px',
                    color: '#4a1a2a',
                    fontFamily: appearanceSettings.fontFamily
                  }}>
                    Sample Text
                  </span>
                </div>
              </div>

              <button
                onClick={() => handleSave('Appearance')}
                disabled={saving}
                style={{
                  padding: '12px 30px',
                  backgroundColor: saving ? '#f8bbd0' : '#d81b60',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: saving ? 'not-allowed' : 'pointer',
                  marginTop: '10px',
                  boxShadow: saving ? 'none' : '0 4px 20px rgba(216, 27, 96, 0.25)',
                  transition: 'all 0.3s ease'
                }}
              >
                {saving ? '⏳ Saving...' : '💾 Save Appearance Settings'}
              </button>
            </div>
          </div>
        )}

        {/* ===== HEADER ===== */}
        {activeTab === 'header' && (
          <div>
            <h2 style={{
              fontSize: '20px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '20px'
            }}>
              📋 Header & Footer Settings
            </h2>
            <div style={{ display: 'grid', gap: '15px' }}>
              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  Top Bar Text
                </label>
                <input
                  type="text"
                  value={headerFooterSettings.topBarText}
                  onChange={(e) => setHeaderFooterSettings({ ...headerFooterSettings, topBarText: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: '#fdf2f5',
                    color: '#4a1a2a'
                  }}
                  disabled={saving}
                />
              </div>

              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  Footer Text
                </label>
                <input
                  type="text"
                  value={headerFooterSettings.footerText}
                  onChange={(e) => setHeaderFooterSettings({ ...headerFooterSettings, footerText: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: '#fdf2f5',
                    color: '#4a1a2a'
                  }}
                  disabled={saving}
                />
              </div>

              <button
                onClick={() => handleSave('Header & Footer')}
                disabled={saving}
                style={{
                  padding: '12px 30px',
                  backgroundColor: saving ? '#f8bbd0' : '#d81b60',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: saving ? 'not-allowed' : 'pointer',
                  marginTop: '10px',
                  boxShadow: saving ? 'none' : '0 4px 20px rgba(216, 27, 96, 0.25)',
                  transition: 'all 0.3s ease'
                }}
              >
                {saving ? '⏳ Saving...' : '💾 Save Header Settings'}
              </button>
            </div>
          </div>
        )}

        {/* ===== HOMEPAGE ===== */}
        {activeTab === 'homepage' && (
          <div>
            <h2 style={{
              fontSize: '20px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '20px'
            }}>
              🏠 Homepage Settings
            </h2>
            <div style={{ display: 'grid', gap: '15px' }}>
              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  Hero Title
                </label>
                <input
                  type="text"
                  value={homepageSettings.heroTitle}
                  onChange={(e) => setHomepageSettings({ ...homepageSettings, heroTitle: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: '#fdf2f5',
                    color: '#4a1a2a'
                  }}
                  disabled={saving}
                />
              </div>

              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  Hero Subtitle
                </label>
                <textarea
                  value={homepageSettings.heroSubtitle}
                  onChange={(e) => setHomepageSettings({ ...homepageSettings, heroSubtitle: e.target.value })}
                  rows="2"
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    resize: 'vertical',
                    backgroundColor: '#fdf2f5',
                    color: '#4a1a2a'
                  }}
                  disabled={saving}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div>
                  <label style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#4a1a2a',
                    display: 'block',
                    marginBottom: '5px'
                  }}>
                    Button Text
                  </label>
                  <input
                    type="text"
                    value={homepageSettings.heroButtonText}
                    onChange={(e) => setHomepageSettings({ ...homepageSettings, heroButtonText: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 15px',
                      borderRadius: '10px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      outline: 'none',
                      backgroundColor: '#fdf2f5',
                      color: '#4a1a2a'
                    }}
                    disabled={saving}
                  />
                </div>
                <div>
                  <label style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#4a1a2a',
                    display: 'block',
                    marginBottom: '5px'
                  }}>
                    Button Link
                  </label>
                  <input
                    type="text"
                    value={homepageSettings.heroButtonLink}
                    onChange={(e) => setHomepageSettings({ ...homepageSettings, heroButtonLink: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 15px',
                      borderRadius: '10px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      outline: 'none',
                      backgroundColor: '#fdf2f5',
                      color: '#4a1a2a'
                    }}
                    disabled={saving}
                  />
                </div>
              </div>

              <button
                onClick={() => handleSave('Homepage')}
                disabled={saving}
                style={{
                  padding: '12px 30px',
                  backgroundColor: saving ? '#f8bbd0' : '#d81b60',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: saving ? 'not-allowed' : 'pointer',
                  marginTop: '10px',
                  boxShadow: saving ? 'none' : '0 4px 20px rgba(216, 27, 96, 0.25)',
                  transition: 'all 0.3s ease'
                }}
              >
                {saving ? '⏳ Saving...' : '💾 Save Homepage Settings'}
              </button>
            </div>
          </div>
        )}

        {/* ===== SEO ===== */}
        {activeTab === 'seo' && (
          <div>
            <h2 style={{
              fontSize: '20px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '20px'
            }}>
              🔍 SEO Settings
            </h2>
            <div style={{ display: 'grid', gap: '15px' }}>
              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  Meta Title
                </label>
                <input
                  type="text"
                  value={seoSettings.metaTitle}
                  onChange={(e) => setSeoSettings({ ...seoSettings, metaTitle: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: '#fdf2f5',
                    color: '#4a1a2a'
                  }}
                  disabled={saving}
                />
                <div style={{
                  fontSize: '12px',
                  color: '#5d3a4a',
                  marginTop: '4px'
                }}>
                  {seoSettings.metaTitle.length} characters (Recommended: 50-60)
                </div>
              </div>

              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  Meta Description
                </label>
                <textarea
                  value={seoSettings.metaDescription}
                  onChange={(e) => setSeoSettings({ ...seoSettings, metaDescription: e.target.value })}
                  rows="3"
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    resize: 'vertical',
                    backgroundColor: '#fdf2f5',
                    color: '#4a1a2a'
                  }}
                  disabled={saving}
                />
                <div style={{
                  fontSize: '12px',
                  color: '#5d3a4a',
                  marginTop: '4px'
                }}>
                  {seoSettings.metaDescription.length} characters (Recommended: 150-160)
                </div>
              </div>

              <button
                onClick={() => handleSave('SEO')}
                disabled={saving}
                style={{
                  padding: '12px 30px',
                  backgroundColor: saving ? '#f8bbd0' : '#d81b60',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: saving ? 'not-allowed' : 'pointer',
                  marginTop: '10px',
                  boxShadow: saving ? 'none' : '0 4px 20px rgba(216, 27, 96, 0.25)',
                  transition: 'all 0.3s ease'
                }}
              >
                {saving ? '⏳ Saving...' : '💾 Save SEO Settings'}
              </button>
            </div>
          </div>
        )}

        {/* ===== SOCIAL MEDIA ===== */}
        {activeTab === 'social' && (
          <div>
            <h2 style={{
              fontSize: '20px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '20px'
            }}>
              📱 Social Media Settings
            </h2>
            <div style={{ display: 'grid', gap: '15px' }}>
              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  📘 Facebook
                </label>
                <input
                  type="text"
                  value={socialSettings.facebook}
                  onChange={(e) => setSocialSettings({ ...socialSettings, facebook: e.target.value })}
                  placeholder="https://facebook.com/your-page"
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: '#fdf2f5',
                    color: '#4a1a2a'
                  }}
                  disabled={saving}
                />
              </div>

              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  📸 Instagram
                </label>
                <input
                  type="text"
                  value={socialSettings.instagram}
                  onChange={(e) => setSocialSettings({ ...socialSettings, instagram: e.target.value })}
                  placeholder="https://instagram.com/your-page"
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: '#fdf2f5',
                    color: '#4a1a2a'
                  }}
                  disabled={saving}
                />
              </div>

              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  ▶️ YouTube
                </label>
                <input
                  type="text"
                  value={socialSettings.youtube}
                  onChange={(e) => setSocialSettings({ ...socialSettings, youtube: e.target.value })}
                  placeholder="https://youtube.com/your-channel"
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: '#fdf2f5',
                    color: '#4a1a2a'
                  }}
                  disabled={saving}
                />
              </div>

              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  💬 WhatsApp
                </label>
                <input
                  type="text"
                  value={socialSettings.whatsapp}
                  onChange={(e) => setSocialSettings({ ...socialSettings, whatsapp: e.target.value })}
                  placeholder="https://wa.me/your-number"
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: '#fdf2f5',
                    color: '#4a1a2a'
                  }}
                  disabled={saving}
                />
              </div>

              <button
                onClick={() => handleSave('Social Media')}
                disabled={saving}
                style={{
                  padding: '12px 30px',
                  backgroundColor: saving ? '#f8bbd0' : '#d81b60',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: saving ? 'not-allowed' : 'pointer',
                  marginTop: '10px',
                  boxShadow: saving ? 'none' : '0 4px 20px rgba(216, 27, 96, 0.25)',
                  transition: 'all 0.3s ease'
                }}
              >
                {saving ? '⏳ Saving...' : '💾 Save Social Media Settings'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminWebsiteSettings;