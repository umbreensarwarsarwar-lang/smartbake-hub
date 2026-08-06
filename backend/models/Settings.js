const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  // ===== GENERAL SETTINGS =====
  general: {
    siteName: {
      type: String,
      default: 'SmartBake Hub'
    },
    siteTagline: {
      type: String,
      default: 'Bake with Love, Serve with Joy'
    },
    siteEmail: {
      type: String,
      default: 'info@smartbake.com'
    },
    sitePhone: {
      type: String,
      default: '+92 300 1234567'
    },
    siteAddress: {
      type: String,
      default: 'House #12, Street 5, Faisalabad, Pakistan'
    },
    siteCurrency: {
      type: String,
      enum: ['PKR', 'USD', 'EUR', 'GBP'],
      default: 'PKR'
    },
    siteLanguage: {
      type: String,
      enum: ['en', 'ur'],
      default: 'en'
    }
  },

  // ===== APPEARANCE SETTINGS =====
  appearance: {
    primaryColor: {
      type: String,
      default: '#d81b60'
    },
    secondaryColor: {
      type: String,
      default: '#1a1a2e'
    },
    fontFamily: {
      type: String,
      default: 'Poppins, sans-serif'
    },
    logo: {
      type: String,
      default: ''
    },
    favicon: {
      type: String,
      default: ''
    }
  },

  // ===== HEADER & FOOTER SETTINGS =====
  headerFooter: {
    topBarText: {
      type: String,
      default: 'Free Delivery on Orders Above Rs. 1000'
    },
    footerText: {
      type: String,
      default: '© 2024 SmartBake Hub. All rights reserved.'
    },
    headerScripts: {
      type: String,
      default: ''
    },
    footerScripts: {
      type: String,
      default: ''
    }
  },

  // ===== HOMEPAGE SETTINGS =====
  homepage: {
    heroTitle: {
      type: String,
      default: 'Freshly Baked with Love'
    },
    heroSubtitle: {
      type: String,
      default: 'Indulge in our delicious cakes, pastries, and desserts.'
    },
    heroButtonText: {
      type: String,
      default: 'Explore Our Menu'
    },
    heroButtonLink: {
      type: String,
      default: '/products'
    },
    heroImage: {
      type: String,
      default: ''
    },
    showFeaturedProducts: {
      type: Boolean,
      default: true
    },
    showCategories: {
      type: Boolean,
      default: true
    },
    showTestimonials: {
      type: Boolean,
      default: true
    }
  },

  // ===== SEO SETTINGS =====
  seo: {
    metaTitle: {
      type: String,
      default: 'SmartBake Hub - Premium Bakery in Faisalabad'
    },
    metaDescription: {
      type: String,
      default: 'Order delicious cakes, pastries, and desserts online. Freshly baked with love.'
    },
    metaKeywords: {
      type: String,
      default: 'bakery, cakes, pastries, desserts, SmartBake'
    },
    ogImage: {
      type: String,
      default: ''
    },
    twitterCard: {
      type: String,
      default: 'summary_large_image'
    },
    googleAnalytics: {
      type: String,
      default: ''
    },
    googleSiteVerification: {
      type: String,
      default: ''
    }
  },

  // ===== SOCIAL MEDIA SETTINGS =====
  social: {
    facebook: {
      type: String,
      default: 'https://facebook.com/smartbake'
    },
    instagram: {
      type: String,
      default: 'https://instagram.com/smartbake'
    },
    youtube: {
      type: String,
      default: 'https://youtube.com/smartbake'
    },
    whatsapp: {
      type: String,
      default: 'https://wa.me/923001234567'
    },
    twitter: {
      type: String,
      default: ''
    },
    linkedin: {
      type: String,
      default: ''
    },
    pinterest: {
      type: String,
      default: ''
    },
    tiktok: {
      type: String,
      default: ''
    }
  },

  // ===== EMAIL SETTINGS =====
  email: {
    smtpHost: {
      type: String,
      default: ''
    },
    smtpPort: {
      type: Number,
      default: 587
    },
    smtpUser: {
      type: String,
      default: ''
    },
    smtpPass: {
      type: String,
      default: ''
    },
    fromEmail: {
      type: String,
      default: ''
    },
    fromName: {
      type: String,
      default: 'SmartBake Hub'
    }
  },

  // ===== PAYMENT SETTINGS =====
  payment: {
    currency: {
      type: String,
      default: 'PKR'
    },
    taxRate: {
      type: Number,
      default: 0
    },
    deliveryFee: {
      type: Number,
      default: 0
    },
    freeDeliveryThreshold: {
      type: Number,
      default: 1000
    },
    paymentMethods: {
      type: [String],
      default: ['cash', 'card', 'easypaisa', 'jazzcash']
    }
  },

  // ===== ORDER SETTINGS =====
  order: {
    autoConfirm: {
      type: Boolean,
      default: true
    },
    orderPrefix: {
      type: String,
      default: 'ORD-'
    },
    orderNumberStart: {
      type: Number,
      default: 1000
    },
    cancellationWindow: {
      type: Number,
      default: 30 // minutes
    },
    maxOrderItems: {
      type: Number,
      default: 50
    }
  },

  // ===== NOTIFICATION SETTINGS =====
  notification: {
    emailNotifications: {
      type: Boolean,
      default: true
    },
    smsNotifications: {
      type: Boolean,
      default: false
    },
    pushNotifications: {
      type: Boolean,
      default: true
    },
    orderConfirmationEmail: {
      type: Boolean,
      default: true
    },
    orderStatusEmail: {
      type: Boolean,
      default: true
    },
    promotionEmail: {
      type: Boolean,
      default: true
    }
  },

  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Static method to get settings (singleton pattern)
settingsSchema.statics.getSettings = async function() {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({});
  }
  return settings;
};

module.exports = mongoose.model('Settings', settingsSchema);