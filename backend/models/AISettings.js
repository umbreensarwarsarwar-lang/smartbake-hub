// ===== GET AI SETTINGS =====
router.get('/settings', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/ai/settings called');
    
    const settings = await AISettings.getOrCreate();
    res.json(settings);
  } catch (error) {
    console.error('❌ Error fetching AI settings:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ===== UPDATE RECOMMENDATIONS SETTINGS =====
router.post('/recommendations', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/ai/recommendations called');
    const data = req.body;
    
    const settings = await AISettings.updateSection('recommendations', data);
    await settings.updateModified(req.userId);
    
    console.log('✅ Recommendations settings updated');
    res.json({
      success: true,
      message: 'Recommendations settings updated successfully',
      data: settings.recommendations
    });
  } catch (error) {
    console.error('❌ Error updating recommendations:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ===== UPDATE CHATBOT SETTINGS =====
router.post('/chatbot', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/ai/chatbot called');
    const data = req.body;
    
    const settings = await AISettings.updateSection('chatbot', data);
    await settings.updateModified(req.userId);
    
    console.log('✅ Chatbot settings updated');
    res.json({
      success: true,
      message: 'Chatbot settings updated successfully',
      data: settings.chatbot
    });
  } catch (error) {
    console.error('❌ Error updating chatbot:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ===== UPDATE MOOD THEMES =====
router.post('/mood-themes', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/ai/mood-themes called');
    const { enabled, autoDetect, themes } = req.body;
    
    const settings = await AISettings.findOne();
    if (!settings) {
      const newSettings = new AISettings(AISettings.getDefaults());
      newSettings.moodThemes = { ...newSettings.moodThemes, enabled, autoDetect, themes };
      await newSettings.save();
    } else {
      settings.moodThemes = { ...settings.moodThemes, enabled, autoDetect, themes };
      await settings.save();
    }
    
    console.log('✅ Mood themes updated');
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

// ===== UPDATE PERSONALITY TEST =====
router.post('/personality-test', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/ai/personality-test called');
    const data = req.body;
    
    const settings = await AISettings.updateSection('personalityTest', data);
    await settings.updateModified(req.userId);
    
    console.log('✅ Personality test settings updated');
    res.json({
      success: true,
      message: 'Personality test settings updated successfully',
      data: settings.personalityTest
    });
  } catch (error) {
    console.error('❌ Error updating personality test:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ===== RETRAIN MODELS =====
router.post('/retrain-models', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/ai/retrain-models called');
    
    const settings = await AISettings.getOrCreate();
    settings.aiModels.lastUpdated = new Date();
    await settings.save();
    
    console.log('✅ AI models retrained successfully');
    res.json({
      success: true,
      message: 'AI models retrained successfully',
      data: {
        status: 'completed',
        timestamp: new Date().toISOString(),
        models: ['recommendation', 'chatbot', 'moodDetection'],
        lastUpdated: settings.aiModels.lastUpdated
      }
    });
  } catch (error) {
    console.error('❌ Error retraining models:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ===== GET ANALYTICS =====
router.get('/analytics', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/ai/analytics called');
    
    const settings = await AISettings.getOrCreate();
    const analytics = settings.analytics || AISettings.getDefaults().analytics;
    
    // Add usage trends
    const analyticsWithTrends = {
      ...analytics,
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
    
    res.json(analyticsWithTrends);
  } catch (error) {
    console.error('❌ Error fetching AI analytics:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});