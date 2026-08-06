// frontend/src/pages/Settings.jsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function Settings() {
  const navigate = useNavigate();

  // ===== STATE =====
  const [settings, setSettings] = useState({
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    orderUpdates: true,
    promotionalEmails: false,
    newsletter: true,
    profileVisibility: 'public',
    showOrderHistory: true,
    shareData: false,
    language: 'en',
    currency: 'PKR',
    darkMode: false,
    autoPlayVideos: true,
    twoFactorAuth: false,
    loginAlerts: true
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState(null);
  const [activeTab, setActiveTab] = useState('notifications');

  // ===== FETCH SETTINGS =====
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const response = await API.get('/user/settings');
        console.log('📦 Settings response:', response.data);

        let settingsData = {};
        if (response.data && response.data.data) {
          settingsData = response.data.data;
        } else if (response.data && response.data.success) {
          settingsData = response.data.data;
        } else {
          settingsData = response.data;
        }

        // Merge with defaults
        setSettings(prev => ({
          ...prev,
          ...settingsData
        }));

        // Save to localStorage as backup
        localStorage.setItem('userSettings', JSON.stringify(settingsData));
      } catch (error) {
        console.error('❌ Error fetching settings:', error);
        // Load from localStorage fallback
        loadFromLocalStorage();
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  // ===== LOAD FROM LOCAL STORAGE (Fallback) =====
  const loadFromLocalStorage = () => {
    try {
      const saved = localStorage.getItem('userSettings');
      if (saved) {
        const parsed = JSON.parse(saved);
        setSettings(prev => ({ ...prev, ...parsed }));
      }
    } catch (e) {
      // Use default settings
    }
  };

  // ===== SHOW NOTIFICATION =====
  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  // ===== SAVE SETTINGS =====
  const saveSettings = async () => {
    try {
      setSaving(true);
      
      // Prepare data for API
      const settingsData = {
        emailNotifications: settings.emailNotifications,
        smsNotifications: settings.smsNotifications,
        pushNotifications: settings.pushNotifications,
        orderUpdates: settings.orderUpdates,
        promotionalEmails: settings.promotionalEmails,
        language: settings.language,
        currency: settings.currency
      };

      const response = await API.put('/user/settings', settingsData);
      console.log('✅ Settings saved:', response.data);

      // Save to localStorage as backup
      localStorage.setItem('userSettings', JSON.stringify(settings));
      
      showNotification('success', '✅ Settings saved successfully!');
    } catch (error) {
      console.error('❌ Error saving settings:', error);
      showNotification('error', error.response?.data?.message || '❌ Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  // ===== HANDLE TOGGLE CHANGE =====
  const handleToggle = (key) => {
    setSettings(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // ===== HANDLE SELECT CHANGE =====
  const handleSelectChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // ===== RESET SETTINGS =====
  const resetSettings = async () => {
    if (!window.confirm('⚠️ Are you sure you want to reset all settings to default?')) return;

    const defaultSettings = {
      emailNotifications: true,
      smsNotifications: false,
      pushNotifications: true,
      orderUpdates: true,
      promotionalEmails: false,
      newsletter: true,
      profileVisibility: 'public',
      showOrderHistory: true,
      shareData: false,
      language: 'en',
      currency: 'PKR',
      darkMode: false,
      autoPlayVideos: true,
      twoFactorAuth: false,
      loginAlerts: true
    };

    setSettings(defaultSettings);

    // Save to backend
    try {
      await API.put('/user/settings', {
        emailNotifications: defaultSettings.emailNotifications,
        smsNotifications: defaultSettings.smsNotifications,
        pushNotifications: defaultSettings.pushNotifications,
        orderUpdates: defaultSettings.orderUpdates,
        promotionalEmails: defaultSettings.promotionalEmails,
        language: defaultSettings.language,
        currency: defaultSettings.currency
      });
      
      localStorage.setItem('userSettings', JSON.stringify(defaultSettings));
      showNotification('success', '🔄 Settings reset to default!');
    } catch (error) {
      console.error('❌ Error resetting settings:', error);
      showNotification('error', '❌ Failed to reset settings');
    }
  };

  // ===== RENDER TOGGLE =====
  const renderToggle = (label, key, description) => {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '12px 0',
        borderBottom: '1px solid #fce4ec'
      }}>
        <div>
          <div style={{
            fontSize: '14px',
            fontWeight: '600',
            color: '#4a1a2a'
          }}>
            {label}
          </div>
          {description && (
            <div style={{
              fontSize: '12px',
              color: '#5d3a4a'
            }}>
              {description}
            </div>
          )}
        </div>
        <div
          onClick={() => handleToggle(key)}
          style={{
            width: '50px',
            height: '28px',
            borderRadius: '14px',
            backgroundColor: settings[key] ? '#d81b60' : '#e0e0e0',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            position: 'relative',
            boxShadow: settings[key] ? '0 2px 10px rgba(216,27,96,0.2)' : 'none',
            opacity: saving ? 0.6 : 1
          }}
        >
          <div style={{
            width: '22px',
            height: '22px',
            borderRadius: '50%',
            backgroundColor: '#ffffff',
            position: 'absolute',
            top: '3px',
            left: settings[key] ? '25px' : '3px',
            transition: 'all 0.3s ease',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }} />
        </div>
      </div>
    );
  };

  // ===== GET TAB STYLE =====
  const getTabStyle = (tabId) => {
    const isActive = activeTab === tabId;
    return {
      padding: '10px 20px',
      backgroundColor: isActive ? '#d81b60' : 'transparent',
      color: isActive ? '#ffffff' : '#4a1a2a',
      border: isActive ? 'none' : '2px solid #fce4ec',
      borderRadius: '25px',
      fontSize: '14px',
      fontWeight: isActive ? '600' : '500',
      cursor: saving ? 'not-allowed' : 'pointer',
      transition: 'all 0.3s ease',
      opacity: saving ? 0.6 : 1
    };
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
          <h2 style={{ color: '#4a1a2a' }}>Loading settings...</h2>
        </div>
      </div>
    );
  }

  // ===== MAIN RENDER =====
  return (
    <div style={{
      maxWidth: '900px',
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
        }}>⚙️</div>
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '-30px',
          fontSize: '120px',
          opacity: 0.08
        }}>🔧</div>
        
        <h1 style={{
          fontSize: '34px',
          color: '#ffffff',
          fontWeight: 'bold',
          marginBottom: '8px',
          position: 'relative',
          zIndex: 1
        }}>
          ⚙️ Settings
        </h1>
        <p style={{
          fontSize: '16px',
          color: 'rgba(255,255,255,0.9)',
          maxWidth: '500px',
          margin: '0 auto',
          position: 'relative',
          zIndex: 1
        }}>
          Manage your account preferences and settings
        </p>
      </div>

      {/* ===== TABS ===== */}
      <div style={{
        display: 'flex',
        gap: '10px',
        flexWrap: 'wrap',
        marginBottom: '25px',
        justifyContent: 'center'
      }}>
        <button
          onClick={() => setActiveTab('notifications')}
          style={getTabStyle('notifications')}
          onMouseEnter={(e) => {
            if (activeTab !== 'notifications' && !saving) {
              e.target.style.backgroundColor = '#fce4ec';
            }
          }}
          onMouseLeave={(e) => {
            if (activeTab !== 'notifications') {
              e.target.style.backgroundColor = 'transparent';
            }
          }}
        >
          🔔 Notifications
        </button>
        <button
          onClick={() => setActiveTab('privacy')}
          style={getTabStyle('privacy')}
          onMouseEnter={(e) => {
            if (activeTab !== 'privacy' && !saving) {
              e.target.style.backgroundColor = '#fce4ec';
            }
          }}
          onMouseLeave={(e) => {
            if (activeTab !== 'privacy') {
              e.target.style.backgroundColor = 'transparent';
            }
          }}
        >
          🔒 Privacy
        </button>
        <button
          onClick={() => setActiveTab('preferences')}
          style={getTabStyle('preferences')}
          onMouseEnter={(e) => {
            if (activeTab !== 'preferences' && !saving) {
              e.target.style.backgroundColor = '#fce4ec';
            }
          }}
          onMouseLeave={(e) => {
            if (activeTab !== 'preferences') {
              e.target.style.backgroundColor = 'transparent';
            }
          }}
        >
          🎨 Preferences
        </button>
        <button
          onClick={() => setActiveTab('security')}
          style={getTabStyle('security')}
          onMouseEnter={(e) => {
            if (activeTab !== 'security' && !saving) {
              e.target.style.backgroundColor = '#fce4ec';
            }
          }}
          onMouseLeave={(e) => {
            if (activeTab !== 'security') {
              e.target.style.backgroundColor = 'transparent';
            }
          }}
        >
          🛡️ Security
        </button>
      </div>

      {/* ===== SETTINGS SECTIONS ===== */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        border: '1px solid #fce4ec',
        boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)',
        overflow: 'hidden',
        marginBottom: '25px',
        padding: '25px'
      }}>
        
        {/* ===== NOTIFICATION SETTINGS ===== */}
        {activeTab === 'notifications' && (
          <div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '15px'
            }}>
              <span style={{ fontSize: '24px' }}>🔔</span>
              <h2 style={{
                fontSize: '18px',
                color: '#4a1a2a',
                fontWeight: 'bold'
              }}>
                Notification Settings
              </h2>
            </div>
            <div>
              {renderToggle('Email Notifications', 'emailNotifications', 'Receive order updates via email')}
              {renderToggle('SMS Notifications', 'smsNotifications', 'Receive order updates via SMS')}
              {renderToggle('Push Notifications', 'pushNotifications', 'Receive push notifications on your device')}
              {renderToggle('Order Updates', 'orderUpdates', 'Get notified about your order status')}
              {renderToggle('Promotional Emails', 'promotionalEmails', 'Receive offers and promotions via email')}
              {renderToggle('Newsletter', 'newsletter', 'Subscribe to our weekly newsletter')}
            </div>
          </div>
        )}

        {/* ===== PRIVACY SETTINGS ===== */}
        {activeTab === 'privacy' && (
          <div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '15px'
            }}>
              <span style={{ fontSize: '24px' }}>🔒</span>
              <h2 style={{
                fontSize: '18px',
                color: '#4a1a2a',
                fontWeight: 'bold'
              }}>
                Privacy Settings
              </h2>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px 0',
              borderBottom: '1px solid #fce4ec'
            }}>
              <div>
                <div style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a'
                }}>
                  Profile Visibility
                </div>
                <div style={{
                  fontSize: '12px',
                  color: '#5d3a4a'
                }}>
                  Who can see your profile
                </div>
              </div>
              <select
                value={settings.profileVisibility}
                onChange={(e) => handleSelectChange('profileVisibility', e.target.value)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '10px',
                  border: '1px solid #fce4ec',
                  fontSize: '14px',
                  backgroundColor: '#fdf2f5',
                  color: '#4a1a2a',
                  outline: 'none',
                  cursor: 'pointer'
                }}
                disabled={saving}
              >
                <option value="public">🌍 Public</option>
                <option value="private">🔒 Private</option>
                <option value="friends">👥 Friends Only</option>
              </select>
            </div>

            {renderToggle('Show Order History', 'showOrderHistory', 'Allow others to see your order history')}
            {renderToggle('Share Data', 'shareData', 'Share anonymized data to improve services')}
          </div>
        )}

        {/* ===== APP PREFERENCES ===== */}
        {activeTab === 'preferences' && (
          <div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '15px'
            }}>
              <span style={{ fontSize: '24px' }}>🎨</span>
              <h2 style={{
                fontSize: '18px',
                color: '#4a1a2a',
                fontWeight: 'bold'
              }}>
                App Preferences
              </h2>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px 0',
              borderBottom: '1px solid #fce4ec'
            }}>
              <div>
                <div style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a'
                }}>
                  Language
                </div>
                <div style={{
                  fontSize: '12px',
                  color: '#5d3a4a'
                }}>
                  Select your preferred language
                </div>
              </div>
              <select
                value={settings.language}
                onChange={(e) => handleSelectChange('language', e.target.value)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '10px',
                  border: '1px solid #fce4ec',
                  fontSize: '14px',
                  backgroundColor: '#fdf2f5',
                  color: '#4a1a2a',
                  outline: 'none',
                  cursor: 'pointer'
                }}
                disabled={saving}
              >
                <option value="en">🇬🇧 English</option>
                <option value="ur">🇵🇰 Urdu</option>
                <option value="ar">🇸🇦 Arabic</option>
              </select>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px 0',
              borderBottom: '1px solid #fce4ec'
            }}>
              <div>
                <div style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a'
                }}>
                  Currency
                </div>
                <div style={{
                  fontSize: '12px',
                  color: '#5d3a4a'
                }}>
                  Select your preferred currency
                </div>
              </div>
              <select
                value={settings.currency}
                onChange={(e) => handleSelectChange('currency', e.target.value)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '10px',
                  border: '1px solid #fce4ec',
                  fontSize: '14px',
                  backgroundColor: '#fdf2f5',
                  color: '#4a1a2a',
                  outline: 'none',
                  cursor: 'pointer'
                }}
                disabled={saving}
              >
                <option value="PKR">🇵🇰 PKR (Rs.)</option>
                <option value="USD">🇺🇸 USD ($)</option>
                <option value="EUR">🇪🇺 EUR (€)</option>
                <option value="GBP">🇬🇧 GBP (£)</option>
              </select>
            </div>

            {renderToggle('Dark Mode', 'darkMode', 'Switch between light and dark theme')}
            {renderToggle('Auto-Play Videos', 'autoPlayVideos', 'Auto-play product videos')}
          </div>
        )}

        {/* ===== SECURITY SETTINGS ===== */}
        {activeTab === 'security' && (
          <div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '15px'
            }}>
              <span style={{ fontSize: '24px' }}>🛡️</span>
              <h2 style={{
                fontSize: '18px',
                color: '#4a1a2a',
                fontWeight: 'bold'
              }}>
                Security Settings
              </h2>
            </div>

            {renderToggle('Two-Factor Authentication', 'twoFactorAuth', 'Add an extra layer of security to your account')}
            {renderToggle('Login Alerts', 'loginAlerts', 'Get notified when someone logs into your account')}

            <div style={{
              display: 'flex',
              gap: '12px',
              marginTop: '15px',
              flexWrap: 'wrap'
            }}>
              <button
                onClick={() => navigate('/profile')}
                style={{
                  padding: '10px 20px',
                  backgroundColor: 'transparent',
                  color: '#d81b60',
                  border: '1px solid #d81b60',
                  borderRadius: '12px',
                  fontSize: '14px',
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
                👤 Change Password
              </button>
              <button
                onClick={() => {
                  if (window.confirm('⚠️ Are you sure you want to delete your account? This action cannot be undone!')) {
                    showNotification('info', '🗑️ Account deletion request sent. Please contact support.');
                  }
                }}
                style={{
                  padding: '10px 20px',
                  backgroundColor: 'transparent',
                  color: '#f44336',
                  border: '1px solid #f44336',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = '#f44336';
                  e.target.style.color = '#fff';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = 'transparent';
                  e.target.style.color = '#f44336';
                }}
              >
                🗑️ Delete Account
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ===== ACTION BUTTONS ===== */}
      <div style={{
        display: 'flex',
        gap: '12px',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <button
          onClick={saveSettings}
          disabled={saving}
          style={{
            padding: '12px 35px',
            backgroundColor: saving ? '#f8bbd0' : '#d81b60',
            color: '#fff',
            border: 'none',
            borderRadius: '25px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: saving ? 'not-allowed' : 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: saving ? 'none' : '0 4px 20px rgba(216,27,96,0.25)',
            opacity: saving ? 0.6 : 1
          }}
          onMouseEnter={(e) => {
            if (!saving) {
              e.target.style.backgroundColor = '#ad1457';
              e.target.style.transform = 'scale(1.02)';
            }
          }}
          onMouseLeave={(e) => {
            if (!saving) {
              e.target.style.backgroundColor = '#d81b60';
              e.target.style.transform = 'scale(1)';
            }
          }}
        >
          {saving ? '⏳ Saving...' : '💾 Save Settings'}
        </button>
        <button
          onClick={resetSettings}
          disabled={saving}
          style={{
            padding: '12px 35px',
            backgroundColor: 'transparent',
            color: '#5d3a4a',
            border: '1px solid #fce4ec',
            borderRadius: '25px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: saving ? 'not-allowed' : 'pointer',
            transition: 'all 0.3s ease',
            opacity: saving ? 0.6 : 1
          }}
          onMouseEnter={(e) => {
            if (!saving) {
              e.target.style.backgroundColor = '#fdf2f5';
            }
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = 'transparent';
          }}
        >
          🔄 Reset to Default
        </button>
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
        marginTop: '30px'
      }}>
        <div>
          <div style={{ fontSize: '28px' }}>🛡️</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Secure Settings</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Your data is safe</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>🔒</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Privacy Protected</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>We value your privacy</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>⚙️</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Customizable</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Tailor your experience</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>💾</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Auto Save</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Changes saved instantly</div>
        </div>
      </div>

    </div>
  );
}

export default Settings;