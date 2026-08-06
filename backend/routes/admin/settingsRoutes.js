const express = require('express');
const router = express.Router();
const Settings = require('../../models/Settings');
const { auth, isAdmin } = require('../../middleware/auth');

console.log('✅ Settings routes loaded successfully!');

// ============================================
// GET ALL SETTINGS
// ============================================
router.get('/', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/settings called');
    const settings = await Settings.getSettings();
    console.log('✅ Settings fetched successfully');
    res.json(settings);
  } catch (error) {
    console.error('❌ Error fetching settings:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// UPDATE GENERAL SETTINGS
// ============================================
router.put('/general', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 PUT /api/admin/settings/general called');
    const { siteName, siteTagline, siteEmail, sitePhone, siteAddress, siteCurrency, siteLanguage } = req.body;
    
    const settings = await Settings.getSettings();
    
    settings.general.siteName = siteName || settings.general.siteName;
    settings.general.siteTagline = siteTagline || settings.general.siteTagline;
    settings.general.siteEmail = siteEmail || settings.general.siteEmail;
    settings.general.sitePhone = sitePhone || settings.general.sitePhone;
    settings.general.siteAddress = siteAddress || settings.general.siteAddress;
    settings.general.siteCurrency = siteCurrency || settings.general.siteCurrency;
    settings.general.siteLanguage = siteLanguage || settings.general.siteLanguage;
    settings.updatedBy = req.userId;
    settings.updatedAt = new Date();
    
    await settings.save();
    console.log('✅ General settings updated successfully');
    res.json({ 
      success: true,
      message: 'General settings updated successfully',
      data: settings.general 
    });
  } catch (error) {
    console.error('❌ Error updating general settings:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// UPDATE APPEARANCE SETTINGS
// ============================================
router.put('/appearance', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 PUT /api/admin/settings/appearance called');
    const { primaryColor, secondaryColor, fontFamily, logo, favicon } = req.body;
    
    const settings = await Settings.getSettings();
    
    if (primaryColor) settings.appearance.primaryColor = primaryColor;
    if (secondaryColor) settings.appearance.secondaryColor = secondaryColor;
    if (fontFamily) settings.appearance.fontFamily = fontFamily;
    if (logo !== undefined) settings.appearance.logo = logo;
    if (favicon !== undefined) settings.appearance.favicon = favicon;
    settings.updatedBy = req.userId;
    settings.updatedAt = new Date();
    
    await settings.save();
    console.log('✅ Appearance settings updated successfully');
    res.json({ 
      success: true,
      message: 'Appearance settings updated successfully',
      data: settings.appearance 
    });
  } catch (error) {
    console.error('❌ Error updating appearance settings:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// UPDATE HEADER & FOOTER SETTINGS
// ============================================
router.put('/header-footer', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 PUT /api/admin/settings/header-footer called');
    const { topBarText, footerText, headerScripts, footerScripts } = req.body;
    
    const settings = await Settings.getSettings();
    
    if (topBarText !== undefined) settings.headerFooter.topBarText = topBarText;
    if (footerText !== undefined) settings.headerFooter.footerText = footerText;
    if (headerScripts !== undefined) settings.headerFooter.headerScripts = headerScripts;
    if (footerScripts !== undefined) settings.headerFooter.footerScripts = footerScripts;
    settings.updatedBy = req.userId;
    settings.updatedAt = new Date();
    
    await settings.save();
    console.log('✅ Header & Footer settings updated successfully');
    res.json({ 
      success: true,
      message: 'Header & Footer settings updated successfully',
      data: settings.headerFooter 
    });
  } catch (error) {
    console.error('❌ Error updating header-footer settings:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// UPDATE HOMEPAGE SETTINGS
// ============================================
router.put('/homepage', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 PUT /api/admin/settings/homepage called');
    const { 
      heroTitle, heroSubtitle, heroButtonText, heroButtonLink, 
      heroImage, showFeaturedProducts, showCategories, showTestimonials 
    } = req.body;
    
    const settings = await Settings.getSettings();
    
    if (heroTitle !== undefined) settings.homepage.heroTitle = heroTitle;
    if (heroSubtitle !== undefined) settings.homepage.heroSubtitle = heroSubtitle;
    if (heroButtonText !== undefined) settings.homepage.heroButtonText = heroButtonText;
    if (heroButtonLink !== undefined) settings.homepage.heroButtonLink = heroButtonLink;
    if (heroImage !== undefined) settings.homepage.heroImage = heroImage;
    if (showFeaturedProducts !== undefined) settings.homepage.showFeaturedProducts = showFeaturedProducts;
    if (showCategories !== undefined) settings.homepage.showCategories = showCategories;
    if (showTestimonials !== undefined) settings.homepage.showTestimonials = showTestimonials;
    settings.updatedBy = req.userId;
    settings.updatedAt = new Date();
    
    await settings.save();
    console.log('✅ Homepage settings updated successfully');
    res.json({ 
      success: true,
      message: 'Homepage settings updated successfully',
      data: settings.homepage 
    });
  } catch (error) {
    console.error('❌ Error updating homepage settings:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// UPDATE SEO SETTINGS
// ============================================
router.put('/seo', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 PUT /api/admin/settings/seo called');
    const { 
      metaTitle, metaDescription, metaKeywords, ogImage, 
      twitterCard, googleAnalytics, googleSiteVerification 
    } = req.body;
    
    const settings = await Settings.getSettings();
    
    if (metaTitle !== undefined) settings.seo.metaTitle = metaTitle;
    if (metaDescription !== undefined) settings.seo.metaDescription = metaDescription;
    if (metaKeywords !== undefined) settings.seo.metaKeywords = metaKeywords;
    if (ogImage !== undefined) settings.seo.ogImage = ogImage;
    if (twitterCard !== undefined) settings.seo.twitterCard = twitterCard;
    if (googleAnalytics !== undefined) settings.seo.googleAnalytics = googleAnalytics;
    if (googleSiteVerification !== undefined) settings.seo.googleSiteVerification = googleSiteVerification;
    settings.updatedBy = req.userId;
    settings.updatedAt = new Date();
    
    await settings.save();
    console.log('✅ SEO settings updated successfully');
    res.json({ 
      success: true,
      message: 'SEO settings updated successfully',
      data: settings.seo 
    });
  } catch (error) {
    console.error('❌ Error updating SEO settings:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// UPDATE SOCIAL MEDIA SETTINGS
// ============================================
router.put('/social', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 PUT /api/admin/settings/social called');
    const { 
      facebook, instagram, youtube, whatsapp, 
      twitter, linkedin, pinterest, tiktok 
    } = req.body;
    
    const settings = await Settings.getSettings();
    
    if (facebook !== undefined) settings.social.facebook = facebook;
    if (instagram !== undefined) settings.social.instagram = instagram;
    if (youtube !== undefined) settings.social.youtube = youtube;
    if (whatsapp !== undefined) settings.social.whatsapp = whatsapp;
    if (twitter !== undefined) settings.social.twitter = twitter;
    if (linkedin !== undefined) settings.social.linkedin = linkedin;
    if (pinterest !== undefined) settings.social.pinterest = pinterest;
    if (tiktok !== undefined) settings.social.tiktok = tiktok;
    settings.updatedBy = req.userId;
    settings.updatedAt = new Date();
    
    await settings.save();
    console.log('✅ Social media settings updated successfully');
    res.json({ 
      success: true,
      message: 'Social media settings updated successfully',
      data: settings.social 
    });
  } catch (error) {
    console.error('❌ Error updating social media settings:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// UPLOAD LOGO
// ============================================
router.post('/upload-logo', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/settings/upload-logo called');
    const { logoUrl } = req.body;
    
    if (!logoUrl) {
      return res.status(400).json({ 
        success: false,
        message: 'Logo URL is required' 
      });
    }
    
    const settings = await Settings.getSettings();
    settings.appearance.logo = logoUrl;
    settings.updatedBy = req.userId;
    settings.updatedAt = new Date();
    
    await settings.save();
    console.log('✅ Logo uploaded successfully');
    res.json({ 
      success: true,
      message: 'Logo uploaded successfully',
      data: { logoUrl } 
    });
  } catch (error) {
    console.error('❌ Error uploading logo:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// RESET SETTINGS TO DEFAULT
// ============================================
router.post('/reset', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/settings/reset called');
    await Settings.deleteOne({});
    const settings = await Settings.create({});
    console.log('✅ Settings reset to default');
    res.json({ 
      success: true,
      message: 'Settings reset to default successfully',
      data: settings 
    });
  } catch (error) {
    console.error('❌ Error resetting settings:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

module.exports = router;