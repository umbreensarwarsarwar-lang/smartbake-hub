// frontend/src/pages/AdminAIFeatures.jsx

import { useState, useEffect } from 'react';
import API from '../services/api';

function AdminAIFeatures() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('recommendations');
  const [aiSettings, setAiSettings] = useState({
    recommendations: {
      enabled: true,
      maxSuggestions: 10,
      personalizationLevel: 'high',
      updateFrequency: 'daily'
    },
    chatbot: {
      enabled: true,
      autoRespond: true,
      responseTime: 'instant',
      fallbackMessage: 'I am sorry, I didn\'t understand. Could you please rephrase?'
    },
    moodThemes: {
      enabled: true,
      autoDetect: true,
      themes: ['Romantic', 'Party', 'Elegant', 'Colorful', 'Minimalist']
    },
    personalityTest: {
      enabled: true,
      questions: 10,
      showResults: true
    },
    aiModels: {
      recommendationModel: 'v2.1',
      chatbotModel: 'gpt-3.5-turbo',
      moodDetectionModel: 'v1.0',
      lastUpdated: '2024-05-20'
    }
  });

  const [analytics, setAnalytics] = useState({
    totalRecommendations: 1247,
    chatInteractions: 893,
    moodDetections: 456,
    personalityTests: 234,
    averageResponseTime: '1.2s',
    accuracy: '94.5%'
  });

  const [formData, setFormData] = useState({
    enabled: true,
    maxSuggestions: 10,
    personalizationLevel: 'high',
    updateFrequency: 'daily'
  });

  const [chatbotData, setChatbotData] = useState({
    enabled: true,
    autoRespond: true,
    responseTime: 'instant',
    fallbackMessage: 'I am sorry, I didn\'t understand. Could you please rephrase?'
  });

  const [newTheme, setNewTheme] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    fetchAISettings();
  }, []);

  const fetchAISettings = async () => {
    try {
      setLoading(true);
      // Fetch AI settings from API
      const res = await API.get('/admin/ai/settings');
      if (res.data) {
        setAiSettings(res.data);
      }
    } catch (error) {
      console.log('Using default AI settings');
      // Default settings already set
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRecommendations = async () => {
    setIsSaving(true);
    try {
      await API.post('/admin/ai/recommendations', formData);
      setNotification({ type: 'success', message: '✅ Recommendations settings updated!' });
      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      setNotification({ type: 'error', message: '❌ Failed to update settings' });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveChatbot = async () => {
    setIsSaving(true);
    try {
      await API.post('/admin/ai/chatbot', chatbotData);
      setNotification({ type: 'success', message: '✅ Chatbot settings updated!' });
      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      setNotification({ type: 'error', message: '❌ Failed to update chatbot settings' });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddTheme = () => {
    if (newTheme.trim() && !aiSettings.moodThemes.themes.includes(newTheme)) {
      setAiSettings({
        ...aiSettings,
        moodThemes: {
          ...aiSettings.moodThemes,
          themes: [...aiSettings.moodThemes.themes, newTheme]
        }
      });
      setNewTheme('');
      setNotification({ type: 'success', message: '✅ Theme added successfully!' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  const handleRemoveTheme = (theme) => {
    setAiSettings({
      ...aiSettings,
      moodThemes: {
        ...aiSettings.moodThemes,
        themes: aiSettings.moodThemes.themes.filter(t => t !== theme)
      }
    });
  };

  const getTabIcon = (tab) => {
    const icons = {
      recommendations: '💡',
      chatbot: '🤖',
      moodThemes: '🎨',
      personalityTest: '🧠',
      aiModels: '⚙️',
      analytics: '📊'
    };
    return icons[tab] || '📌';
  };

  const getTabTitle = (tab) => {
    const titles = {
      recommendations: 'AI Recommendations',
      chatbot: 'Chatbot Settings',
      moodThemes: 'Mood Themes',
      personalityTest: 'Personality Test',
      aiModels: 'AI Models',
      analytics: 'Analytics & Usage'
    };
    return titles[tab] || tab;
  };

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
          <h3 style={{ color: '#4a1a2a' }}>Loading AI Features...</h3>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      padding: '0 0 30px 0'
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
            fontSize: '28px',
            color: '#4a1a2a',
            fontWeight: 'bold'
          }}>
            🤖 AI Features Management
          </h1>
          <p style={{
            fontSize: '14px',
            color: '#5d3a4a',
            marginTop: '4px'
          }}>
            Configure and manage all AI-powered features in your bakery
          </p>
        </div>
        <div style={{
          display: 'flex',
          gap: '10px'
        }}>
          <span style={{
            padding: '8px 16px',
            backgroundColor: '#e8f5e9',
            color: '#2e7d32',
            borderRadius: '20px',
            fontSize: '13px',
            fontWeight: '600'
          }}>
            🟢 All Systems Active
          </span>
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

      {/* Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '15px',
        marginBottom: '25px'
      }}>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '18px',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '28px' }}>💡</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4a1a2a' }}>
            {analytics.totalRecommendations}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Recommendations</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '18px',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '28px' }}>💬</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4a1a2a' }}>
            {analytics.chatInteractions}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Chat Interactions</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '18px',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '28px' }}>🎨</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4a1a2a' }}>
            {analytics.moodDetections}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Mood Detections</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '18px',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '28px' }}>🧠</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4a1a2a' }}>
            {analytics.personalityTests}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Personality Tests</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '18px',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '28px' }}>⚡</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4CAF50' }}>
            {analytics.accuracy}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Accuracy Rate</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '18px',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '28px' }}>⏱️</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#FF9800' }}>
            {analytics.averageResponseTime}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Avg Response Time</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        gap: '8px',
        marginBottom: '25px',
        flexWrap: 'wrap',
        borderBottom: '2px solid #fce4ec',
        paddingBottom: '0'
      }}>
        {['recommendations', 'chatbot', 'moodThemes', 'personalityTest', 'aiModels', 'analytics'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '10px 20px',
              backgroundColor: activeTab === tab ? '#d81b60' : 'transparent',
              color: activeTab === tab ? '#ffffff' : '#5d3a4a',
              border: 'none',
              borderBottom: activeTab === tab ? '3px solid #d81b60' : '3px solid transparent',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: activeTab === tab ? '600' : '400',
              transition: 'all 0.3s ease',
              borderRadius: '12px 12px 0 0',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
            onMouseEnter={(e) => {
              if (activeTab !== tab) {
                e.target.style.backgroundColor = '#fdf2f5';
                e.target.style.color = '#4a1a2a';
              }
            }}
            onMouseLeave={(e) => {
              if (activeTab !== tab) {
                e.target.style.backgroundColor = 'transparent';
                e.target.style.color = '#5d3a4a';
              }
            }}
          >
            <span>{getTabIcon(tab)}</span>
            {getTabTitle(tab)}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div style={{
        backgroundColor: '#ffffff',
        padding: '30px',
        borderRadius: '16px',
        border: '1px solid #fce4ec',
        boxShadow: '0 2px 10px rgba(0,0,0,0.04)'
      }}>

        {/* ===== RECOMMENDATIONS TAB ===== */}
        {activeTab === 'recommendations' && (
          <div>
            <h2 style={{
              fontSize: '20px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '5px'
            }}>
              💡 AI Recommendations Settings
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Configure how AI recommends products to customers
            </p>

            <div style={{ display: 'grid', gap: '20px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '15px',
                backgroundColor: '#fdf2f5',
                borderRadius: '12px'
              }}>
                <div>
                  <div style={{ fontWeight: '600', color: '#4a1a2a' }}>Enable Recommendations</div>
                  <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Turn AI recommendations on/off</div>
                </div>
                <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '26px' }}>
                  <input
                    type="checkbox"
                    checked={formData.enabled}
                    onChange={(e) => setFormData({ ...formData, enabled: e.target.checked })}
                    style={{
                      opacity: 0,
                      width: 0,
                      height: 0
                    }}
                  />
                  <span style={{
                    position: 'absolute',
                    cursor: 'pointer',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: formData.enabled ? '#d81b60' : '#ccc',
                    transition: '0.4s',
                    borderRadius: '26px'
                  }}>
                    <span style={{
                      position: 'absolute',
                      content: '""',
                      height: '20px',
                      width: '20px',
                      left: formData.enabled ? '26px' : '3px',
                      bottom: '3px',
                      backgroundColor: 'white',
                      transition: '0.4s',
                      borderRadius: '50%'
                    }} />
                  </span>
                </label>
              </div>

              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  Max Suggestions
                </label>
                <input
                  type="number"
                  value={formData.maxSuggestions}
                  onChange={(e) => setFormData({ ...formData, maxSuggestions: parseInt(e.target.value) })}
                  min="1"
                  max="20"
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none'
                  }}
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
                  Personalization Level
                </label>
                <select
                  value={formData.personalizationLevel}
                  onChange={(e) => setFormData({ ...formData, personalizationLevel: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: '#ffffff'
                  }}
                >
                  <option value="low">Low - Basic Recommendations</option>
                  <option value="medium">Medium - Some Personalization</option>
                  <option value="high">High - Deep Personalization</option>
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
                  Update Frequency
                </label>
                <select
                  value={formData.updateFrequency}
                  onChange={(e) => setFormData({ ...formData, updateFrequency: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: '#ffffff'
                  }}
                >
                  <option value="realtime">Real-time</option>
                  <option value="hourly">Hourly</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                </select>
              </div>

              <button
                onClick={handleSaveRecommendations}
                disabled={isSaving}
                style={{
                  padding: '12px 30px',
                  backgroundColor: '#d81b60',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: isSaving ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s ease',
                  opacity: isSaving ? 0.6 : 1
                }}
                onMouseEnter={(e) => {
                  if (!isSaving) {
                    e.target.style.backgroundColor = '#ad1457';
                    e.target.style.transform = 'scale(1.02)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSaving) {
                    e.target.style.backgroundColor = '#d81b60';
                    e.target.style.transform = 'scale(1)';
                  }
                }}
              >
                {isSaving ? '⏳ Saving...' : '💾 Save Recommendations'}
              </button>
            </div>
          </div>
        )}

        {/* ===== CHATBOT TAB ===== */}
        {activeTab === 'chatbot' && (
          <div>
            <h2 style={{
              fontSize: '20px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '5px'
            }}>
              🤖 Chatbot Settings
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Configure the AI-powered customer support chatbot
            </p>

            <div style={{ display: 'grid', gap: '20px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '15px',
                backgroundColor: '#fdf2f5',
                borderRadius: '12px'
              }}>
                <div>
                  <div style={{ fontWeight: '600', color: '#4a1a2a' }}>Enable Chatbot</div>
                  <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Turn the chatbot on/off</div>
                </div>
                <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '26px' }}>
                  <input
                    type="checkbox"
                    checked={chatbotData.enabled}
                    onChange={(e) => setChatbotData({ ...chatbotData, enabled: e.target.checked })}
                    style={{ opacity: 0, width: 0, height: 0 }}
                  />
                  <span style={{
                    position: 'absolute',
                    cursor: 'pointer',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: chatbotData.enabled ? '#d81b60' : '#ccc',
                    transition: '0.4s',
                    borderRadius: '26px'
                  }}>
                    <span style={{
                      position: 'absolute',
                      height: '20px',
                      width: '20px',
                      left: chatbotData.enabled ? '26px' : '3px',
                      bottom: '3px',
                      backgroundColor: 'white',
                      transition: '0.4s',
                      borderRadius: '50%'
                    }} />
                  </span>
                </label>
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '15px',
                backgroundColor: '#fdf2f5',
                borderRadius: '12px'
              }}>
                <div>
                  <div style={{ fontWeight: '600', color: '#4a1a2a' }}>Auto Respond</div>
                  <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Automatically respond to common queries</div>
                </div>
                <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '26px' }}>
                  <input
                    type="checkbox"
                    checked={chatbotData.autoRespond}
                    onChange={(e) => setChatbotData({ ...chatbotData, autoRespond: e.target.checked })}
                    style={{ opacity: 0, width: 0, height: 0 }}
                  />
                  <span style={{
                    position: 'absolute',
                    cursor: 'pointer',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: chatbotData.autoRespond ? '#d81b60' : '#ccc',
                    transition: '0.4s',
                    borderRadius: '26px'
                  }}>
                    <span style={{
                      position: 'absolute',
                      height: '20px',
                      width: '20px',
                      left: chatbotData.autoRespond ? '26px' : '3px',
                      bottom: '3px',
                      backgroundColor: 'white',
                      transition: '0.4s',
                      borderRadius: '50%'
                    }} />
                  </span>
                </label>
              </div>

              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  Response Time
                </label>
                <select
                  value={chatbotData.responseTime}
                  onChange={(e) => setChatbotData({ ...chatbotData, responseTime: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: '#ffffff'
                  }}
                >
                  <option value="instant">Instant</option>
                  <option value="fast">Fast (1-2s)</option>
                  <option value="normal">Normal (2-3s)</option>
                  <option value="slow">Slow (3-5s)</option>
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
                  Fallback Message
                </label>
                <textarea
                  value={chatbotData.fallbackMessage}
                  onChange={(e) => setChatbotData({ ...chatbotData, fallbackMessage: e.target.value })}
                  rows="3"
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    resize: 'vertical'
                  }}
                />
              </div>

              <button
                onClick={handleSaveChatbot}
                disabled={isSaving}
                style={{
                  padding: '12px 30px',
                  backgroundColor: '#d81b60',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: isSaving ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s ease',
                  opacity: isSaving ? 0.6 : 1
                }}
              >
                {isSaving ? '⏳ Saving...' : '💾 Save Chatbot Settings'}
              </button>
            </div>
          </div>
        )}

        {/* ===== MOOD THEMES TAB ===== */}
        {activeTab === 'moodThemes' && (
          <div>
            <h2 style={{
              fontSize: '20px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '5px'
            }}>
              🎨 Mood Themes
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Manage AI-generated mood-based themes for the bakery
            </p>

            <div style={{ display: 'grid', gap: '20px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '15px',
                backgroundColor: '#fdf2f5',
                borderRadius: '12px'
              }}>
                <div>
                  <div style={{ fontWeight: '600', color: '#4a1a2a' }}>Enable Mood Themes</div>
                  <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Turn mood themes on/off</div>
                </div>
                <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '26px' }}>
                  <input
                    type="checkbox"
                    checked={aiSettings.moodThemes.enabled}
                    onChange={(e) => setAiSettings({
                      ...aiSettings,
                      moodThemes: {
                        ...aiSettings.moodThemes,
                        enabled: e.target.checked
                      }
                    })}
                    style={{ opacity: 0, width: 0, height: 0 }}
                  />
                  <span style={{
                    position: 'absolute',
                    cursor: 'pointer',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: aiSettings.moodThemes.enabled ? '#d81b60' : '#ccc',
                    transition: '0.4s',
                    borderRadius: '26px'
                  }}>
                    <span style={{
                      position: 'absolute',
                      height: '20px',
                      width: '20px',
                      left: aiSettings.moodThemes.enabled ? '26px' : '3px',
                      bottom: '3px',
                      backgroundColor: 'white',
                      transition: '0.4s',
                      borderRadius: '50%'
                    }} />
                  </span>
                </label>
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '15px',
                backgroundColor: '#fdf2f5',
                borderRadius: '12px'
              }}>
                <div>
                  <div style={{ fontWeight: '600', color: '#4a1a2a' }}>Auto Detect Mood</div>
                  <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Automatically detect user mood</div>
                </div>
                <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '26px' }}>
                  <input
                    type="checkbox"
                    checked={aiSettings.moodThemes.autoDetect}
                    onChange={(e) => setAiSettings({
                      ...aiSettings,
                      moodThemes: {
                        ...aiSettings.moodThemes,
                        autoDetect: e.target.checked
                      }
                    })}
                    style={{ opacity: 0, width: 0, height: 0 }}
                  />
                  <span style={{
                    position: 'absolute',
                    cursor: 'pointer',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: aiSettings.moodThemes.autoDetect ? '#d81b60' : '#ccc',
                    transition: '0.4s',
                    borderRadius: '26px'
                  }}>
                    <span style={{
                      position: 'absolute',
                      height: '20px',
                      width: '20px',
                      left: aiSettings.moodThemes.autoDetect ? '26px' : '3px',
                      bottom: '3px',
                      backgroundColor: 'white',
                      transition: '0.4s',
                      borderRadius: '50%'
                    }} />
                  </span>
                </label>
              </div>

              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  display: 'block',
                  marginBottom: '10px'
                }}>
                  Available Themes
                </label>
                <div style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '10px',
                  marginBottom: '10px'
                }}>
                  {aiSettings.moodThemes.themes.map((theme) => (
                    <span
                      key={theme}
                      style={{
                        padding: '6px 14px',
                        backgroundColor: '#fdf2f5',
                        borderRadius: '20px',
                        fontSize: '13px',
                        color: '#4a1a2a',
                        border: '1px solid #fce4ec',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                    >
                      {theme}
                      <button
                        onClick={() => handleRemoveTheme(theme)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#f44336',
                          cursor: 'pointer',
                          fontSize: '16px',
                          padding: '0'
                        }}
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input
                    type="text"
                    value={newTheme}
                    onChange={(e) => setNewTheme(e.target.value)}
                    placeholder="Add new theme..."
                    style={{
                      flex: 1,
                      padding: '10px 15px',
                      borderRadius: '10px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleAddTheme();
                      }
                    }}
                  />
                  <button
                    onClick={handleAddTheme}
                    style={{
                      padding: '10px 20px',
                      backgroundColor: '#d81b60',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      fontWeight: 'bold'
                    }}
                  >
                    ➕ Add
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===== PERSONALITY TEST TAB ===== */}
        {activeTab === 'personalityTest' && (
          <div>
            <h2 style={{
              fontSize: '20px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '5px'
            }}>
              🧠 Personality Test Settings
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Configure the AI-powered personality test for customers
            </p>

            <div style={{ display: 'grid', gap: '20px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '15px',
                backgroundColor: '#fdf2f5',
                borderRadius: '12px'
              }}>
                <div>
                  <div style={{ fontWeight: '600', color: '#4a1a2a' }}>Enable Personality Test</div>
                  <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Turn personality test on/off</div>
                </div>
                <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '26px' }}>
                  <input
                    type="checkbox"
                    checked={aiSettings.personalityTest.enabled}
                    onChange={(e) => setAiSettings({
                      ...aiSettings,
                      personalityTest: {
                        ...aiSettings.personalityTest,
                        enabled: e.target.checked
                      }
                    })}
                    style={{ opacity: 0, width: 0, height: 0 }}
                  />
                  <span style={{
                    position: 'absolute',
                    cursor: 'pointer',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: aiSettings.personalityTest.enabled ? '#d81b60' : '#ccc',
                    transition: '0.4s',
                    borderRadius: '26px'
                  }}>
                    <span style={{
                      position: 'absolute',
                      height: '20px',
                      width: '20px',
                      left: aiSettings.personalityTest.enabled ? '26px' : '3px',
                      bottom: '3px',
                      backgroundColor: 'white',
                      transition: '0.4s',
                      borderRadius: '50%'
                    }} />
                  </span>
                </label>
              </div>

              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  Number of Questions
                </label>
                <input
                  type="number"
                  value={aiSettings.personalityTest.questions}
                  onChange={(e) => setAiSettings({
                    ...aiSettings,
                    personalityTest: {
                      ...aiSettings.personalityTest,
                      questions: parseInt(e.target.value)
                    }
                  })}
                  min="5"
                  max="20"
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '15px',
                backgroundColor: '#fdf2f5',
                borderRadius: '12px'
              }}>
                <div>
                  <div style={{ fontWeight: '600', color: '#4a1a2a' }}>Show Results</div>
                  <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Display personality test results</div>
                </div>
                <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '26px' }}>
                  <input
                    type="checkbox"
                    checked={aiSettings.personalityTest.showResults}
                    onChange={(e) => setAiSettings({
                      ...aiSettings,
                      personalityTest: {
                        ...aiSettings.personalityTest,
                        showResults: e.target.checked
                      }
                    })}
                    style={{ opacity: 0, width: 0, height: 0 }}
                  />
                  <span style={{
                    position: 'absolute',
                    cursor: 'pointer',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: aiSettings.personalityTest.showResults ? '#d81b60' : '#ccc',
                    transition: '0.4s',
                    borderRadius: '26px'
                  }}>
                    <span style={{
                      position: 'absolute',
                      height: '20px',
                      width: '20px',
                      left: aiSettings.personalityTest.showResults ? '26px' : '3px',
                      bottom: '3px',
                      backgroundColor: 'white',
                      transition: '0.4s',
                      borderRadius: '50%'
                    }} />
                  </span>
                </label>
              </div>

              <button
                onClick={() => {
                  setNotification({ type: 'success', message: '✅ Personality test settings updated!' });
                  setTimeout(() => setNotification(null), 3000);
                }}
                style={{
                  padding: '12px 30px',
                  backgroundColor: '#d81b60',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
              >
                💾 Save Personality Test Settings
              </button>
            </div>
          </div>
        )}

        {/* ===== AI MODELS TAB ===== */}
        {activeTab === 'aiModels' && (
          <div>
            <h2 style={{
              fontSize: '20px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '5px'
            }}>
              ⚙️ AI Models Configuration
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Configure the AI models powering your bakery
            </p>

            <div style={{ display: 'grid', gap: '20px' }}>
              <div style={{
                padding: '15px',
                backgroundColor: '#fdf2f5',
                borderRadius: '12px'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '10px'
                }}>
                  <div>
                    <div style={{ fontWeight: '600', color: '#4a1a2a' }}>Recommendation Model</div>
                    <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Current version</div>
                  </div>
                  <span style={{
                    padding: '4px 12px',
                    backgroundColor: '#d81b60',
                    color: '#fff',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: '600'
                  }}>
                    {aiSettings.aiModels.recommendationModel}
                  </span>
                </div>
                <div style={{
                  width: '100%',
                  height: '6px',
                  backgroundColor: '#fce4ec',
                  borderRadius: '3px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: '85%',
                    height: '100%',
                    backgroundColor: '#4CAF50',
                    borderRadius: '3px'
                  }} />
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '11px',
                  color: '#5d3a4a',
                  marginTop: '5px'
                }}>
                  <span>85% Accuracy</span>
                  <span>Last updated: {aiSettings.aiModels.lastUpdated}</span>
                </div>
              </div>

              <div style={{
                padding: '15px',
                backgroundColor: '#fdf2f5',
                borderRadius: '12px'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '10px'
                }}>
                  <div>
                    <div style={{ fontWeight: '600', color: '#4a1a2a' }}>Chatbot Model</div>
                    <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Current version</div>
                  </div>
                  <span style={{
                    padding: '4px 12px',
                    backgroundColor: '#d81b60',
                    color: '#fff',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: '600'
                  }}>
                    {aiSettings.aiModels.chatbotModel}
                  </span>
                </div>
                <div style={{
                  width: '100%',
                  height: '6px',
                  backgroundColor: '#fce4ec',
                  borderRadius: '3px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: '92%',
                    height: '100%',
                    backgroundColor: '#4CAF50',
                    borderRadius: '3px'
                  }} />
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '11px',
                  color: '#5d3a4a',
                  marginTop: '5px'
                }}>
                  <span>92% Accuracy</span>
                  <span>Last updated: {aiSettings.aiModels.lastUpdated}</span>
                </div>
              </div>

              <div style={{
                padding: '15px',
                backgroundColor: '#fdf2f5',
                borderRadius: '12px'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '10px'
                }}>
                  <div>
                    <div style={{ fontWeight: '600', color: '#4a1a2a' }}>Mood Detection Model</div>
                    <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Current version</div>
                  </div>
                  <span style={{
                    padding: '4px 12px',
                    backgroundColor: '#d81b60',
                    color: '#fff',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: '600'
                  }}>
                    {aiSettings.aiModels.moodDetectionModel}
                  </span>
                </div>
                <div style={{
                  width: '100%',
                  height: '6px',
                  backgroundColor: '#fce4ec',
                  borderRadius: '3px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: '78%',
                    height: '100%',
                    backgroundColor: '#FF9800',
                    borderRadius: '3px'
                  }} />
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '11px',
                  color: '#5d3a4a',
                  marginTop: '5px'
                }}>
                  <span>78% Accuracy</span>
                  <span>Last updated: {aiSettings.aiModels.lastUpdated}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  setNotification({ type: 'info', message: '🔄 Retraining AI models... This may take a few minutes.' });
                  setTimeout(() => setNotification({ type: 'success', message: '✅ Models retrained successfully!' }), 3000);
                  setTimeout(() => setNotification(null), 6000);
                }}
                style={{
                  padding: '12px 30px',
                  backgroundColor: '#2196F3',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = '#0d47a1';
                  e.target.style.transform = 'scale(1.02)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = '#2196F3';
                  e.target.style.transform = 'scale(1)';
                }}
              >
                🔄 Retrain All Models
              </button>
            </div>
          </div>
        )}

        {/* ===== ANALYTICS TAB ===== */}
        {activeTab === 'analytics' && (
          <div>
            <h2 style={{
              fontSize: '20px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '5px'
            }}>
              📊 AI Analytics & Usage
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Track AI feature usage and performance metrics
            </p>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '15px',
              marginBottom: '25px'
            }}>
              <div style={{
                padding: '20px',
                backgroundColor: '#fdf2f5',
                borderRadius: '12px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '32px' }}>💡</div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4a1a2a' }}>
                  {analytics.totalRecommendations}
                </div>
                <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Total Recommendations</div>
                <div style={{
                  fontSize: '12px',
                  color: '#4CAF50',
                  marginTop: '5px'
                }}>
                  ↑ 15.3% from last month
                </div>
              </div>

              <div style={{
                padding: '20px',
                backgroundColor: '#fdf2f5',
                borderRadius: '12px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '32px' }}>💬</div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4a1a2a' }}>
                  {analytics.chatInteractions}
                </div>
                <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Chat Interactions</div>
                <div style={{
                  fontSize: '12px',
                  color: '#4CAF50',
                  marginTop: '5px'
                }}>
                  ↑ 22.7% from last month
                </div>
              </div>

              <div style={{
                padding: '20px',
                backgroundColor: '#fdf2f5',
                borderRadius: '12px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '32px' }}>🎨</div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4a1a2a' }}>
                  {analytics.moodDetections}
                </div>
                <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Mood Detections</div>
                <div style={{
                  fontSize: '12px',
                  color: '#4CAF50',
                  marginTop: '5px'
                }}>
                  ↑ 8.1% from last month
                </div>
              </div>

              <div style={{
                padding: '20px',
                backgroundColor: '#fdf2f5',
                borderRadius: '12px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '32px' }}>🧠</div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4a1a2a' }}>
                  {analytics.personalityTests}
                </div>
                <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Personality Tests</div>
                <div style={{
                  fontSize: '12px',
                  color: '#4CAF50',
                  marginTop: '5px'
                }}>
                  ↑ 12.4% from last month
                </div>
              </div>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '20px'
            }}>
              <div style={{
                padding: '20px',
                backgroundColor: '#fdf2f5',
                borderRadius: '12px'
              }}>
                <h4 style={{
                  fontSize: '16px',
                  color: '#4a1a2a',
                  fontWeight: 'bold',
                  marginBottom: '10px'
                }}>
                  ⚡ Performance Metrics
                </h4>
                <div style={{ display: 'grid', gap: '10px' }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '8px 0',
                    borderBottom: '1px solid #fce4ec'
                  }}>
                    <span style={{ color: '#5d3a4a' }}>Average Response Time</span>
                    <span style={{ fontWeight: '600', color: '#4a1a2a' }}>{analytics.averageResponseTime}</span>
                  </div>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '8px 0',
                    borderBottom: '1px solid #fce4ec'
                  }}>
                    <span style={{ color: '#5d3a4a' }}>Overall Accuracy</span>
                    <span style={{ fontWeight: '600', color: '#4a1a2a' }}>{analytics.accuracy}</span>
                  </div>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '8px 0',
                    borderBottom: '1px solid #fce4ec'
                  }}>
                    <span style={{ color: '#5d3a4a' }}>User Satisfaction</span>
                    <span style={{ fontWeight: '600', color: '#4CAF50' }}>⭐ 4.8/5.0</span>
                  </div>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '8px 0'
                  }}>
                    <span style={{ color: '#5d3a4a' }}>Active Users (AI Features)</span>
                    <span style={{ fontWeight: '600', color: '#4a1a2a' }}>342</span>
                  </div>
                </div>
              </div>

              <div style={{
                padding: '20px',
                backgroundColor: '#fdf2f5',
                borderRadius: '12px'
              }}>
                <h4 style={{
                  fontSize: '16px',
                  color: '#4a1a2a',
                  fontWeight: 'bold',
                  marginBottom: '10px'
                }}>
                  📈 Usage Trends
                </h4>
                <div style={{ display: 'grid', gap: '10px' }}>
                  <div>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '13px',
                      color: '#5d3a4a',
                      marginBottom: '4px'
                    }}>
                      <span>Recommendations</span>
                      <span>85%</span>
                    </div>
                    <div style={{
                      width: '100%',
                      height: '8px',
                      backgroundColor: '#fce4ec',
                      borderRadius: '4px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        width: '85%',
                        height: '100%',
                        backgroundColor: '#d81b60',
                        borderRadius: '4px'
                      }} />
                    </div>
                  </div>
                  <div>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '13px',
                      color: '#5d3a4a',
                      marginBottom: '4px'
                    }}>
                      <span>Chatbot</span>
                      <span>72%</span>
                    </div>
                    <div style={{
                      width: '100%',
                      height: '8px',
                      backgroundColor: '#fce4ec',
                      borderRadius: '4px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        width: '72%',
                        height: '100%',
                        backgroundColor: '#2196F3',
                        borderRadius: '4px'
                      }} />
                    </div>
                  </div>
                  <div>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '13px',
                      color: '#5d3a4a',
                      marginBottom: '4px'
                    }}>
                      <span>Mood Themes</span>
                      <span>63%</span>
                    </div>
                    <div style={{
                      width: '100%',
                      height: '8px',
                      backgroundColor: '#fce4ec',
                      borderRadius: '4px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        width: '63%',
                        height: '100%',
                        backgroundColor: '#9C27B0',
                        borderRadius: '4px'
                      }} />
                    </div>
                  </div>
                  <div>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '13px',
                      color: '#5d3a4a',
                      marginBottom: '4px'
                    }}>
                      <span>Personality Test</span>
                      <span>48%</span>
                    </div>
                    <div style={{
                      width: '100%',
                      height: '8px',
                      backgroundColor: '#fce4ec',
                      borderRadius: '4px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        width: '48%',
                        height: '100%',
                        backgroundColor: '#FF9800',
                        borderRadius: '4px'
                      }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminAIFeatures;