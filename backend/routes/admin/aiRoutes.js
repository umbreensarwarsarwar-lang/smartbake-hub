const express = require('express');
const router = express.Router();
const { auth, isAdmin } = require('../../middleware/auth');

console.log('✅ AI routes loaded successfully!');

// ============================================
// GET AI SETTINGS
// ============================================
router.get('/settings', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/ai/settings called');
    
    // In production, fetch from database
    // For now, return default settings
    const settings = {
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
    };
    
    res.json(settings);
  } catch (error) {
    console.error('❌ Error fetching AI settings:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// UPDATE RECOMMENDATIONS SETTINGS
// ============================================
router.post('/recommendations', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/ai/recommendations called');
    const { enabled, maxSuggestions, personalizationLevel, updateFrequency } = req.body;
    
    // In production, save to database
    // For now, just return success
    console.log('✅ Recommendations settings updated:', { enabled, maxSuggestions, personalizationLevel, updateFrequency });
    
    res.json({
      success: true,
      message: 'Recommendations settings updated successfully',
      data: { enabled, maxSuggestions, personalizationLevel, updateFrequency }
    });
  } catch (error) {
    console.error('❌ Error updating recommendations:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// UPDATE CHATBOT SETTINGS
// ============================================
router.post('/chatbot', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/ai/chatbot called');
    const { enabled, autoRespond, responseTime, fallbackMessage } = req.body;
    
    console.log('✅ Chatbot settings updated:', { enabled, autoRespond, responseTime, fallbackMessage });
    
    res.json({
      success: true,
      message: 'Chatbot settings updated successfully',
      data: { enabled, autoRespond, responseTime, fallbackMessage }
    });
  } catch (error) {
    console.error('❌ Error updating chatbot:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// UPDATE MOOD THEMES SETTINGS
// ============================================
router.post('/mood-themes', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/ai/mood-themes called');
    const { enabled, autoDetect, themes } = req.body;
    
    console.log('✅ Mood themes updated:', { enabled, autoDetect, themes });
    
    res.json({
      success: true,
      message: 'Mood themes updated successfully',
      data: { enabled, autoDetect, themes }
    });
  } catch (error) {
    console.error('❌ Error updating mood themes:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// UPDATE PERSONALITY TEST SETTINGS
// ============================================
router.post('/personality-test', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/ai/personality-test called');
    const { enabled, questions, showResults } = req.body;
    
    console.log('✅ Personality test settings updated:', { enabled, questions, showResults });
    
    res.json({
      success: true,
      message: 'Personality test settings updated successfully',
      data: { enabled, questions, showResults }
    });
  } catch (error) {
    console.error('❌ Error updating personality test:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// RETRAIN AI MODELS
// ============================================
router.post('/retrain-models', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/ai/retrain-models called');
    
    // Simulate model retraining
    setTimeout(() => {
      console.log('✅ AI models retrained successfully');
    }, 2000);
    
    res.json({
      success: true,
      message: 'AI models retrained successfully',
      data: {
        status: 'completed',
        timestamp: new Date().toISOString(),
        models: ['recommendation', 'chatbot', 'moodDetection']
      }
    });
  } catch (error) {
    console.error('❌ Error retraining models:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// GET AI ANALYTICS
// ============================================
router.get('/analytics', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/ai/analytics called');
    
    // In production, fetch from database
    const analytics = {
      totalRecommendations: 1247,
      chatInteractions: 893,
      moodDetections: 456,
      personalityTests: 234,
      averageResponseTime: '1.2s',
      accuracy: '94.5%',
      usageTrends: {
        recommendations: 85,
        chatbot: 72,
        moodThemes: 63,
        personalityTest: 48
      },
      performance: {
        userSatisfaction: 4.8,
        activeUsers: 342
      }
    };
    
    res.json(analytics);
  } catch (error) {
    console.error('❌ Error fetching AI analytics:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// GET AI MODELS STATUS
// ============================================
router.get('/models/status', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/ai/models/status called');
    
    res.json({
      models: [
        { name: 'Recommendation Model', version: 'v2.1', status: 'active', accuracy: '85%', lastUpdated: '2024-05-20' },
        { name: 'Chatbot Model', version: 'gpt-3.5-turbo', status: 'active', accuracy: '92%', lastUpdated: '2024-05-20' },
        { name: 'Mood Detection Model', version: 'v1.0', status: 'active', accuracy: '78%', lastUpdated: '2024-05-20' }
      ]
    });
  } catch (error) {
    console.error('❌ Error fetching models status:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;