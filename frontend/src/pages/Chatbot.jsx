import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function Chatbot() {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  // ===== STATE =====
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [userName, setUserName] = useState('');
  const [showNameInput, setShowNameInput] = useState(true);
  const [showCategory, setShowCategory] = useState('all');
  const [recommendedProducts, setRecommendedProducts] = useState([]);

  // ===== REFS =====
  const messagesEndRef = useRef(null);  // ← THIS WAS MISSING

  // ===== ALL PRODUCTS DATA WITH CATEGORIES =====
  const allProducts = [
    // ===== CAKES =====
    { id: 1, name: 'Chocolate Truffle Cake', price: 2450, image: '/images/cakes/birthday-chocolate.jpg', category: 'Cakes', emoji: '🎂', rating: 4.8 },
    { id: 2, name: 'Red Velvet Cake', price: 2200, image: '/images/cakes/wedding-red-velvet.jpg', category: 'Cakes', emoji: '🎂', rating: 4.7 },
    { id: 3, name: 'Butterscotch Cake', price: 1850, image: '/images/cakes/birthday-caramel.jpg', category: 'Cakes', emoji: '🎂', rating: 4.6 },
    { id: 4, name: 'Black Forest Cake', price: 2300, image: '/images/cakes/birthday-caramel.jpg', category: 'Cakes', emoji: '🎂', rating: 4.7 },
    { id: 5, name: 'Vanilla Cake', price: 1800, image: '/images/cakes/birthday-vanilla.jpg', category: 'Cakes', emoji: '🎂', rating: 4.4 },
    { id: 6, name: 'Strawberry Cake', price: 2000, image: '/images/cakes/birthday-strawberry.jpg', category: 'Cakes', emoji: '🎂', rating: 4.6 },
    { id: 7, name: 'Rainbow Cake', price: 2200, image: '/images/cakes/birthday-rainbow.jpg', category: 'Cakes', emoji: '🎂', rating: 4.8 },
    
    // ===== CUPCAKES =====
    { id: 8, name: 'Chocolate Cupcake', price: 1250, image: '/images/cakes/chocolate-cupcake.jpg', category: 'Cupcakes', emoji: '🧁', rating: 4.5 },
    { id: 9, name: 'Vanilla Cupcake', price: 1200, image: '/images/cakes/vanilla-cupcake.jpg', category: 'Cupcakes', emoji: '🧁', rating: 4.4 },
    { id: 10, name: 'Strawberry Cupcake', price: 1350, image: '/images/cakes/strawberry-cupcake.jpg', category: 'Cupcakes', emoji: '🧁', rating: 4.6 },
    { id: 11, name: 'Red Velvet Cupcake', price: 1400, image: '/images/cakes/red-velvet-cupcake.jpg', category: 'Cupcakes', emoji: '🧁', rating: 4.7 },
    { id: 12, name: 'Blueberry Cupcake', price: 1450, image: '/images/cakes/blueberry-cupcake.jpg', category: 'Cupcakes', emoji: '🧁', rating: 4.3 },
    
    // ===== BROWNIES =====
    { id: 13, name: 'Classic Brownie Box', price: 950, image: '/images/cakes/classic-brownie.jpg', category: 'Brownies', emoji: '🍫', rating: 4.6 },
    { id: 14, name: 'Walnut Brownie', price: 1050, image: '/images/cakes/walnut-brownie.jpg', category: 'Brownies', emoji: '🍫', rating: 4.5 },
    { id: 15, name: 'Chocolate Fudge Brownie', price: 1150, image: '/images/cakes/fudge-brownie.jpg', category: 'Brownies', emoji: '🍫', rating: 4.8 },
    { id: 16, name: 'Caramel Brownie', price: 1100, image: '/images/cakes/caramel-brownie.jpg', category: 'Brownies', emoji: '🍫', rating: 4.4 },
    
    // ===== COOKIES =====
    { id: 17, name: 'Chocolate Chip Cookies', price: 750, image: '/images/cakes/chocolate-chip-cookies.jpg', category: 'Cookies', emoji: '🍪', rating: 4.3 },
    { id: 18, name: 'Oatmeal Raisin Cookies', price: 800, image: '/images/cakes/oatmeal-cookies.jpg', category: 'Cookies', emoji: '🍪', rating: 4.2 },
    { id: 19, name: 'Butter Cookies', price: 700, image: '/images/cakes/butter-cookies.jpg', category: 'Cookies', emoji: '🍪', rating: 4.4 },
    { id: 20, name: 'Double Chocolate Cookies', price: 850, image: '/images/cakes/double-chocolate-cookies.jpg', category: 'Cookies', emoji: '🍪', rating: 4.6 },
    
    // ===== CHEESECAKES =====
    { id: 21, name: 'Blueberry Cheesecake', price: 2600, image: '/images/cakes/blueberry-cheesecake.jpg', category: 'Cheesecakes', emoji: '🧀', rating: 4.9 },
    { id: 22, name: 'Strawberry Cheesecake', price: 2500, image: '/images/cakes/strawberry-cheesecake.jpg', category: 'Cheesecakes', emoji: '🧀', rating: 4.8 },
    { id: 23, name: 'Chocolate Cheesecake', price: 2700, image: '/images/cakes/chocolate-cheesecake.jpg', category: 'Cheesecakes', emoji: '🧀', rating: 4.7 },
    { id: 24, name: 'New York Cheesecake', price: 2400, image: '/images/cakes/new-york-cheesecake.jpg', category: 'Cheesecakes', emoji: '🧀', rating: 4.6 },
    
    // ===== DONUTS =====
    { id: 25, name: 'Glazed Donut', price: 450, image: '/images/cakes/glazed-donut.jpg', category: 'Donuts', emoji: '🍩', rating: 4.3 },
    { id: 26, name: 'Chocolate Donut', price: 500, image: '/images/cakes/chocolate-donut.jpg', category: 'Donuts', emoji: '🍩', rating: 4.5 },
    { id: 27, name: 'Strawberry Donut', price: 550, image: '/images/cakes/strawberry-donut.jpg', category: 'Donuts', emoji: '🍩', rating: 4.4 },
    { id: 28, name: 'Sprinkles Donut', price: 480, image: '/images/cakes/sprinkles-donut.jpg', category: 'Donuts', emoji: '🍩', rating: 4.2 },
    
    // ===== PASTRIES =====
    { id: 29, name: 'Chocolate Pastry', price: 350, image: '/images/cakes/chocolate-pastry.jpg', category: 'Pastries', emoji: '🥐', rating: 4.4 },
    { id: 30, name: 'Vanilla Pastry', price: 300, image: '/images/cakes/vanilla-pastry.jpg', category: 'Pastries', emoji: '🥐', rating: 4.3 },
    { id: 31, name: 'Strawberry Pastry', price: 380, image: '/images/cakes/strawberry-pastry.jpg', category: 'Pastries', emoji: '🥐', rating: 4.5 },
    { id: 32, name: 'Red Velvet Pastry', price: 400, image: '/images/cakes/red-velvet-pastry.jpg', category: 'Pastries', emoji: '🥐', rating: 4.6 },
    
    // ===== DESSERT BOXES =====
    { id: 33, name: 'Small Dessert Box', price: 1500, image: '/images/cakes/small-dessert-box.jpg', category: 'Dessert Boxes', emoji: '🎁', rating: 4.5 },
    { id: 34, name: 'Medium Dessert Box', price: 2200, image: '/images/cakes/medium-dessert-box.jpg', category: 'Dessert Boxes', emoji: '🎁', rating: 4.6 },
    { id: 35, name: 'Large Dessert Box', price: 3200, image: '/images/cakes/large-dessert-box.jpg', category: 'Dessert Boxes', emoji: '🎁', rating: 4.7 },
    { id: 36, name: 'Premium Dessert Box', price: 4500, image: '/images/cakes/premium-dessert-box.jpg', category: 'Dessert Boxes', emoji: '🎁', rating: 4.8 }
  ];

  // ===== CATEGORIES =====
  const categories = ['all', 'Cakes', 'Cupcakes', 'Brownies', 'Cookies', 'Cheesecakes', 'Donuts', 'Pastries', 'Dessert Boxes'];

  // ===== GET PRODUCTS BY CATEGORY =====
  const getProductsByCategory = (category) => {
    if (category === 'all') return allProducts;
    return allProducts.filter(p => p.category === category);
  };

  // ===== CHATBOT RESPONSES =====
  const getBotResponse = (userMessage) => {
    const msg = userMessage.toLowerCase().trim();

    // ===== SHOW CATEGORY PRODUCTS =====
    for (const category of categories) {
      if (msg.includes(category.toLowerCase()) && category !== 'all') {
        const products = getProductsByCategory(category);
        setRecommendedProducts(products);
        setShowCategory(category);
        return {
          text: '🍰 **Here are our ' + category + ':**',
          type: 'category',
          showProducts: true,
          products: products,
          category: category,
          quickReplies: ['🛒 View All Products', '🔙 Back to Menu']
        };
      }
    }

    // ===== RECOMMEND CAKE =====
    if (msg.match(/recommend|suggest|what cake|which cake|best cake|favorite cake|popular cake|suggestions|suggest me|tell me a cake|recommend a cake/)) {
      const cakes = allProducts.filter(p => p.category === 'Cakes').slice(0, 6);
      setRecommendedProducts(cakes);
      setShowCategory('Cakes');
      return {
        text: '🎂 **Here are my top cake recommendations for you!**',
        type: 'recommendation',
        showProducts: true,
        products: cakes,
        category: 'Cakes',
        quickReplies: ['🛒 View All Products', '💰 Budget Suggestions', '🎨 Customize Cake', '🧁 Cupcakes']
      };
    }

    // ===== VIEW ALL PRODUCTS =====
    if (msg.match(/view all products|all products|show all products|see all products|menu|full menu/)) {
      setRecommendedProducts(allProducts);
      setShowCategory('all');
      return {
        text: '🛒 **Here are all our delicious products!**',
        type: 'all_products',
        showProducts: true,
        products: allProducts,
        category: 'all',
        quickReplies: ['🎂 Cakes', '🧁 Cupcakes', '🍫 Brownies', '🍪 Cookies', '🔙 Back to Menu']
      };
    }

    // ===== SHOW POPULAR/TRENDING =====
    if (msg.match(/popular|trending|best selling|top rated|most popular|bestseller|best seller/)) {
      const popular = [...allProducts].sort((a, b) => b.rating - a.rating).slice(0, 6);
      setRecommendedProducts(popular);
      return {
        text: '⭐ **Our Most Popular Products:**',
        type: 'popular',
        showProducts: true,
        products: popular,
        quickReplies: ['🛒 View All Products', '🔙 Back to Menu']
      };
    }

    // ===== BUDGET SUGGESTIONS =====
    const budgetMatch = msg.match(/budget|rs\.?\s*(\d+)|₹\s*(\d+)|rupees\s*(\d+)|below\s*(\d+)|under\s*(\d+)/);
    if (budgetMatch) {
      const budget = parseInt(budgetMatch[1] || budgetMatch[2] || budgetMatch[3] || budgetMatch[4] || budgetMatch[5]);
      if (budget && budget > 0) {
        let suggestions = allProducts.filter(p => p.price <= budget);
        if (suggestions.length === 0) {
          return {
            text: '💰 **Aap ke budget mein ye items available hain:**\n\n🍪 **Butter Cookies** - Rs. 700\n🍪 **Chocolate Chip Cookies** - Rs. 750\n🧁 **Vanilla Cupcake** - Rs. 1,200\n\nWould you like to explore more options?',
            type: 'budget',
            quickReplies: ['🛒 View Products', '💬 Help Me Choose', '🔙 Back to Menu']
          };
        }
        setRecommendedProducts(suggestions.slice(0, 6));
        return {
          text: '💰 **Aap ke budget (Rs. ' + budget + ') mein ye products available hain!**',
          type: 'budget',
          showProducts: true,
          products: suggestions.slice(0, 6),
          quickReplies: ['🛒 View All Products', '💬 Help Me Choose', '🔙 Back to Menu']
        };
      }
    }

    // ===== ORDER TRACKING =====
    if (msg.match(/track|order status|where is my order|delivery status|check order|my order|track my order|order id|sbh/)) {
      const orderIdMatch = msg.match(/SBH-\d{4}-\d{3}|SBH-\d{3,4}/i);
      if (orderIdMatch) {
        return {
          text: '📦 **Order Status:**\n\n📋 **Order ID:** ' + orderIdMatch[0] + '\n🔵 **Status:** Baking\n⏱️ **Estimated Delivery:** 2 Hours\n📍 **Location:** Preparing in kitchen\n\nYour cake is being prepared with love! 🧁',
          type: 'track',
          quickReplies: ['📍 Track Live', '🔄 Refresh Status', '📞 Contact Support', '🔙 Back to Menu']
        };
      }
      return {
        text: '📦 **I can help you track your order!**\n\nPlease enter your **Order ID** (like SBH-2024-001) to check the status.\n\nOr click the button below to go directly to tracking.',
        type: 'track',
        quickReplies: ['📍 Go to Track Order', '🔙 Back to Menu']
      };
    }

    // ===== CUSTOMIZATION HELP =====
    if (msg.match(/customize|custom cake|design cake|create cake|build cake|personalize|pink wedding cake|wedding cake|design my cake|suggest design|decoration/)) {
      const isWedding = msg.match(/wedding|bride|groom|marriage/);
      const isPink = msg.match(/pink|rose|romantic/);
      
      let customText = '🎨 **Create Your Dream Cake!**\n\n';
      
      if (isWedding && isPink) {
        customText += '💒 **Pink Wedding Cake Design:**\n\n';
        customText += '✅ **Size:** 3lb (Serves 15-20)\n';
        customText += '✅ **Flavor:** Red Velvet\n';
        customText += '✅ **Cream:** Pink Buttercream\n';
        customText += '✅ **Decoration:** Roses & Gold Leaf\n';
        customText += '✅ **Message:** "Just Married"\n\n';
        customText += '**Ready to create this beauty? Click below!**';
      } else {
        customText += '**Here\'s what you can customize:**\n\n';
        customText += '📏 **Size** - 1lb, 2lb, or 3lb\n';
        customText += '🧁 **Flavor** - Chocolate, Vanilla, Strawberry & more\n';
        customText += '🎨 **Color** - Choose any cream color\n';
        customText += '🍬 **Toppings** - Sprinkles, nuts, cherries & more\n';
        customText += '💬 **Message** - Personalize with any text\n';
        customText += '🕯️ **Candles** - Add up to 10 candles\n\n';
        customText += '**Ready to start? Click the button below!**';
      }
      
      return {
        text: customText,
        type: 'customize',
        quickReplies: ['🎨 Start Customizing', '💒 Wedding Package', '🔙 Back to Menu']
      };
    }

    // ===== PRODUCT INFORMATION (EGGLESS) =====
    if (msg.match(/egg|eggless|egg less|no egg|without egg|vegetarian|vegan|contains egg|is it eggless/)) {
      const hasEgg = msg.match(/has egg|contains egg|with egg|not eggless|contains eggs/);
      if (hasEgg) {
        return {
          text: '✅ **Yes**\n\nThis cake contains eggs.\n\n🍰 **Eggless options available:**\n- Chocolate Truffle Cake\n- Red Velvet Cake\n- Vanilla Cake\n- Strawberry Cake\n\nWould you like to see our eggless collection?',
          type: 'product_info',
          quickReplies: ['🥚 View Eggless Products', '🛒 Order Now', '🔙 Back to Menu']
        };
      }
      return {
        text: '❌ **No**\n\nThis cake is **100% Eggless**! 🥚\n\n✅ **Eggless options available:**\n- Chocolate Truffle Cake\n- Red Velvet Cake\n- Vanilla Cake\n- Strawberry Cake\n- Rainbow Cake\n\nAll our eggless cakes are equally delicious!',
        type: 'product_info',
        quickReplies: ['🥚 View All Eggless', '🛒 Order Now', '🔙 Back to Menu']
      };
    }

    // ===== DELIVERY INFORMATION =====
    if (msg.match(/delivery|deliver|shipping|free delivery|delivery time|when will|arrive|charges|fee|cost delivery/)) {
      return {
        text: '🚚 **Delivery Information:**\n\n**Delivery Charges:**\n📍 **Within City:** Rs. 200\n📍 **Outside City:** Rs. 350\n📍 **Free Delivery:** On orders above Rs. 1,500\n\n**Delivery Time:**\n⏱️ **Same Day Delivery** - Order before 4 PM\n⏱️ **Delivery Time** - 45-90 minutes\n\n**Tracking:**\n📦 **Live Order Tracking** - Track in real-time\n\n**Service Areas:**\n📍 All major cities in Pakistan',
        type: 'delivery',
        quickReplies: ['📍 Track Order', '📞 Contact Support', '🔙 Back to Menu']
      };
    }

    // ===== OFFERS & DISCOUNTS =====
    if (msg.match(/offer|discount|deal|promo|coupon|sale|cheap|save|any discount|today offer|special offer/)) {
      return {
        text: '🎉 **Today\'s Special Offers!**\n\n🎂 **Birthday Package** → 10% OFF\n📦 **Dessert Box** → Free Cookies\n🍫 **Chocolate Lovers** → Buy 1 Get 1 Free Cupcake\n🎁 **First Order** → 10% off your first order\n🔥 **Lucky Order** → Every 50th order gets FREE cake\n\n**Use Code:** 🏷️ **BAKE10** for 10% OFF\n\n**Hurry! Limited time offers!**',
        type: 'offers',
        quickReplies: ['🛒 Claim Offer', '🎂 Birthday Package', '📦 Dessert Box', '🔙 Back to Menu']
      };
    }

    // ===== PERSONALITY TEST =====
    if (msg.match(/personality test|help me choose|choose a cake|what cake suits me|test|quiz|cake test/)) {
      return {
        text: '🧠 **Find Your Perfect Cake!**\n\nTake our **Cake Personality Test** and discover which cake matches your personality! ✨\n\n🎯 **What you\'ll get:**\n- Personalized cake recommendations\n- Your unique cake personality\n- Special discount on your match\n\n**Ready to discover your cake personality?**',
        type: 'personality',
        quickReplies: ['🧠 Start Personality Test', '🎂 Recommend a Cake', '🔙 Back to Menu']
      };
    }

    // ===== AR PREVIEW =====
    if (msg.match(/ar preview|ar|augmented reality|see the cake|view in ar|3d view|camera preview|before ordering/)) {
      return {
        text: '📷 **Yes! You can see the cake before ordering!** 🎉\n\n**AR Preview Feature:**\n📱 Place the cake on your table using your mobile camera\n🔄 Rotate and zoom to view from all angles\n🎨 See your customizations in real-time\n✅ Perfect for checking design and size\n\n**Click below to try AR Preview!**',
        type: 'ar_preview',
        quickReplies: ['📷 View in AR', '🎨 Customize First', '🔙 Back to Menu']
      };
    }

    // ===== OCCASION PACKAGES =====
    if (msg.match(/occasion package|wedding package|birthday package|anniversary package|party package|corporate package|package|packages|special occasion/)) {
      const isWedding = msg.match(/wedding|marriage|bride|groom/);
      const isBirthday = msg.match(/birthday|birth day/);
      
      if (isWedding) {
        return {
          text: '💒 **Available Wedding Packages:**\n\n🎂 **Silver Package** - Rs. 15,000\n- 3-Tier Cake (Serves 50)\n- 24 Cupcakes\n- Cake Stand\n\n🎂 **Gold Package** - Rs. 25,000\n- 4-Tier Cake (Serves 80)\n- 48 Cupcakes\n- Cake Stand + Knife Set\n- Flower Decoration\n\n🎂 **Premium Package** - Rs. 40,000\n- 5-Tier Cake (Serves 120)\n- 72 Cupcakes\n- Full Setup + Decoration\n- 2 Pastry Chefs',
          type: 'occasion',
          quickReplies: ['💒 Silver Package', '💒 Gold Package', '💒 Premium Package', '🔙 Back to Menu']
        };
      } else if (isBirthday) {
        return {
          text: '🎂 **Birthday Packages:**\n\n🎈 **Basic** - Rs. 3,500\n- 2lb Cake\n- 12 Cupcakes\n- 1 Candle Set\n\n🎈 **Premium** - Rs. 6,500\n- 3lb Cake\n- 24 Cupcakes\n- 2 Candle Sets\n- Birthday Banner\n- 1 Balloon\n\n🎈 **Ultimate** - Rs. 10,000\n- 4lb Cake\n- 36 Cupcakes\n- 3 Candle Sets\n- Full Decor Set\n- 5 Balloons\n- Party Hats',
          type: 'occasion',
          quickReplies: ['🎈 Basic Package', '🎈 Premium Package', '🎈 Ultimate Package', '🔙 Back to Menu']
        };
      }
      
      return {
        text: '🎉 **Occasion Packages Available:**\n\n🎂 **Birthday Packages** - From Rs. 3,500\n💒 **Wedding Packages** - From Rs. 15,000\n💕 **Anniversary Packages** - From Rs. 4,000\n🎓 **Graduation Packages** - From Rs. 3,000\n🎉 **Party Packages** - From Rs. 2,500\n\n**Which occasion are you celebrating?**',
        type: 'occasion',
        quickReplies: ['🎂 Birthday', '💒 Wedding', '💕 Anniversary', '🎉 Party', '🔙 Back to Menu']
      };
    }

    // ===== CONTACT SUPPORT =====
    if (msg.match(/support|contact|help|assist|problem|issue|complaint|concern|contact support|call|email|whatsapp|live chat/)) {
      return {
        text: '💬 **We\'re here to help!**\n\n📞 **Call Us:** +92-300-1234567\n📧 **Email:** support@smartbakehub.com\n💬 **WhatsApp:** +92-321-7654321\n💬 **Live Chat:** Available 24/7\n📍 **Visit:** 123 Bakery Street, Lahore\n\n**Our support team is always ready to assist you!**',
        type: 'support',
        quickReplies: ['📞 Call Now', '📧 Email Support', '💬 WhatsApp', '📍 Visit Us', '🔙 Back to Menu']
      };
    }

    // ===== GREETINGS =====
    if (msg.match(/^(hi|hello|hey|good morning|good evening|hola|yo|sup|what's up|howdy|assalam|salam|salaam)/)) {
      return {
        text: '👋 **Hello there!** Welcome to SmartBake Hub! 🧁\n\nI\'m your AI bakery assistant. How can I make your day sweeter?\n\n**Here\'s what I can help you with:**\n🍰 Cake Recommendations\n💰 Budget Suggestions\n📦 Order Tracking\n🎨 Cake Customization\n🥚 Product Information\n🚚 Delivery Info\n🎁 Offers & Discounts\n🧠 Personality Test\n📷 AR Preview\n🎉 Occasion Packages\n💬 Contact Support',
        type: 'greeting',
        quickReplies: ['🍰 Recommend a Cake', '💰 Budget Suggestions', '📦 Track Order', '🛒 View All Products']
      };
    }

    // ===== PRICING =====
    if (msg.match(/price|cost|how much|expensive|cheap|affordable|rates|pricing/)) {
      return {
        text: '💰 **Our Pricing:**\n\n**Cakes:**\n🍰 Basic Cakes - Rs. 1,800 - 2,200\n🍰 Premium Cakes - Rs. 2,200 - 3,200\n🍰 Luxury Cakes - Rs. 3,200 - 4,500+\n\n**Desserts:**\n🧁 Cupcakes - Rs. 1,200 - 1,450 (6 pcs)\n🍫 Brownies - Rs. 950 - 1,150 (6 pcs)\n🍪 Cookies - Rs. 700 - 850 (12 pcs)\n🍩 Donuts - Rs. 450 - 550 (per piece)\n\n**Special Offers:**\n🎉 Free Delivery on orders above Rs. 1,500\n🎁 First Order - 10% OFF\n\n**Need a specific budget? Tell me!**',
        type: 'pricing',
        quickReplies: ['💰 Budget Suggestions', '🛒 View Products', '🔙 Back to Menu']
      };
    }

    // ===== STORE HOURS =====
    if (msg.match(/hours|timing|open|close|when|operating|working hour|timings/)) {
      return {
        text: '🕐 **Store Hours:**\n\n📅 **Monday - Sunday**\n🕘 **9:00 AM - 10:00 PM**\n\nWe\'re open every day to serve you!\n\n📍 **Location:** 123 Bakery Street, Model Town, Lahore\n\n**Come visit us anytime!**',
        type: 'hours',
        quickReplies: ['📍 Get Directions', '📞 Contact Us', '🔙 Back to Menu']
      };
    }

    // ===== ORDER NOW =====
    if (msg.match(/order now|place order|buy|purchase|i want to order|order cake/)) {
      return {
        text: '🛒 **Ready to Order!**\n\nGreat choice! Here\'s how to place your order:\n\n✅ **Visit our Products page** - Browse all items\n✅ **Customize your cake** - Make it perfect\n✅ **Add to cart** - Review your items\n✅ **Checkout** - Complete your order\n\n**Click below to get started!**',
        type: 'order',
        quickReplies: ['🛒 View Products', '🎨 Customize Cake', '🔙 Back to Menu']
      };
    }

    // ===== THANK YOU =====
    if (msg.match(/thank|thanks|thx|ty|appreciate|shukriya/)) {
      return {
        text: '🥰 **You\'re most welcome!**\n\nIt\'s my pleasure to help you.\n\nIs there anything else I can assist you with?',
        type: 'thankyou',
        quickReplies: ['❓ Ask Another Question', '🛒 Order Now', '🔙 Back to Menu']
      };
    }

    // ===== GOODBYE =====
    if (msg.match(/bye|goodbye|see you|later|exit|quit|end|khuda hafiz|allah hafiz/)) {
      return {
        text: '👋 **Goodbye!**\n\nIt was wonderful chatting with you!\n\nRemember, SmartBake Hub is always here to make your moments sweeter. 🧁\n\n**Come back anytime!**',
        type: 'goodbye',
        quickReplies: ['🔄 Start New Chat', '🛒 Order Now']
      };
    }

    // ===== FALLBACK =====
    return {
      text: '🤔 **I\'m not sure I understood that. I\'m still learning!**\n\nHere are some things I can help with:\n\n📦 Track Order\n🎂 Cake Recommendations\n💰 Budget Suggestions\n🎨 Customize Cake\n🎉 Occasion Packages\n🍩 Dessert Box\n📷 AR Preview\n📞 Contact Support\n\n**Could you please rephrase your question?**',
      type: 'fallback',
      quickReplies: ['📦 Track Order', '🎂 Recommend a Cake', '💰 Budget Suggestions', '📞 Contact Support']
    };
  };

  // ===== HANDLE SEND MESSAGE =====
  const handleSendMessage = (messageText) => {
    const userMessage = messageText || input;
    if (!userMessage.trim()) return;

    const userMsg = {
      id: Date.now(),
      text: userMessage,
      sender: 'user',
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setShowSuggestions(false);

    setIsTyping(true);

    setTimeout(() => {
      const response = getBotResponse(userMessage);
      
      const botMsg = {
        id: Date.now() + 1,
        text: response.text,
        sender: 'bot',
        type: response.type,
        quickReplies: response.quickReplies || [],
        showProducts: response.showProducts || false,
        products: response.products || [],
        category: response.category || 'all',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);

      if (response.quickReplies && response.quickReplies.length > 0) {
        setShowSuggestions(true);
      }
    }, 800 + Math.random() * 600);
  };

  // ===== HANDLE ADD TO CART =====
  const handleAddToCart = (product) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image
    });
    alert('🎉 "' + product.name + '" added to cart!');
  };

  // ===== HANDLE QUICK REPLY =====
  const handleQuickReply = (reply) => {
    const cleanReply = reply.replace(/^[^\s]+\s/, '').trim();
    handleSendMessage(cleanReply);
  };

  // ===== HANDLE KEY PRESS =====
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // ===== SCROLL TO BOTTOM =====
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // ===== INITIAL GREETING =====
  useEffect(() => {
    const savedName = localStorage.getItem('chatbotUserName');
    if (savedName) {
      setUserName(savedName);
      setShowNameInput(false);
      setTimeout(() => {
        const welcomeMsg = {
          id: Date.now(),
          text: '👋 Welcome back, ' + savedName + '! 🧁\n\nI\'m your AI bakery assistant. How can I make your day sweeter today?',
          sender: 'bot',
          type: 'greeting',
          quickReplies: ['🍰 Recommend a Cake', '💰 Budget Suggestions', '📦 Track Order', '🛒 View All Products'],
          timestamp: new Date()
        };
        setMessages([welcomeMsg]);
        setShowSuggestions(true);
      }, 500);
    } else {
      const namePrompt = {
        id: Date.now(),
        text: '👋 Hello! Welcome to SmartBake Hub! 🧁\n\nI\'m your AI bakery assistant. What\'s your name?',
        sender: 'bot',
        type: 'greeting',
        timestamp: new Date()
      };
      setMessages([namePrompt]);
    }
  }, []);

  // ===== HANDLE NAME SUBMIT =====
  const handleNameSubmit = (e) => {
    e.preventDefault();
    if (!userName.trim()) return;
    
    localStorage.setItem('chatbotUserName', userName);
    setShowNameInput(false);
    
    const nameMsg = {
      id: Date.now(),
      text: userName,
      sender: 'user',
      timestamp: new Date()
    };
    setMessages(prev => [...prev, nameMsg]);
    
    setTimeout(() => {
      const welcomeMsg = {
        id: Date.now() + 1,
        text: '🎉 Welcome ' + userName + '! 🧁\n\nI\'m your AI bakery assistant. How can I make your day sweeter?\n\n**Here\'s what I can help you with:**\n🍰 Cake Recommendations\n💰 Budget Suggestions\n📦 Order Tracking\n🎨 Cake Customization\n🥚 Product Information\n🚚 Delivery Info\n🎁 Offers & Discounts\n🧠 Personality Test\n📷 AR Preview\n🎉 Occasion Packages\n💬 Contact Support',
        sender: 'bot',
        type: 'greeting',
        quickReplies: ['🍰 Recommend a Cake', '💰 Budget Suggestions', '📦 Track Order', '🛒 View All Products'],
        timestamp: new Date()
      };
      setMessages(prev => [...prev, welcomeMsg]);
      setShowSuggestions(true);
    }, 600);
  };

  // ===== RENDER PRODUCT CARDS =====
  const renderProductCards = (products) => {
    if (!products || products.length === 0) return null;
    
    return (
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
        gap: '10px',
        marginTop: '12px',
        marginBottom: '8px'
      }}>
        {products.map((product, index) => (
          <div
            key={index}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              overflow: 'hidden',
              border: '1px solid #fce4ec',
              boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 8px 25px rgba(216,27,96,0.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.04)';
            }}
          >
            <img
              src={product.image}
              alt={product.name}
              style={{
                width: '100%',
                height: '90px',
                objectFit: 'cover',
                backgroundColor: '#fdf2f5'
              }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://via.placeholder.com/140x90/fdf2f5/d81b60?text=' + product.emoji;
              }}
            />
            <div style={{ padding: '8px' }}>
              <div style={{
                fontSize: '11px',
                fontWeight: 'bold',
                color: '#4a1a2a',
                marginBottom: '2px',
                lineHeight: '1.2',
                height: '26px',
                overflow: 'hidden'
              }}>
                {product.name}
              </div>
              <div style={{
                fontSize: '9px',
                color: '#8a6d5a',
                marginBottom: '4px'
              }}>
                {product.category} ⭐{product.rating}
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span style={{
                  fontSize: '12px',
                  fontWeight: 'bold',
                  color: '#d81b60'
                }}>
                  Rs. {product.price}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAddToCart(product);
                  }}
                  style={{
                    padding: '3px 8px',
                    backgroundColor: '#d81b60',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '9px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = '#ad1457';
                    e.target.style.transform = 'scale(1.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = '#d81b60';
                    e.target.style.transform = 'scale(1)';
                  }}
                >
                  🛒
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  // ===== RENDER CATEGORY QUICK LINKS =====
  const renderCategoryLinks = () => {
    return (
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '4px',
        marginTop: '8px'
      }}>
        {categories.slice(0, 5).map((cat) => (
          <button
            key={cat}
            onClick={() => {
              if (cat === 'all') {
                handleSendMessage('View All Products');
              } else {
                handleSendMessage('Show ' + cat);
              }
            }}
            style={{
              padding: '2px 10px',
              backgroundColor: '#ffffff',
              color: '#d81b60',
              border: '1px solid #d81b60',
              borderRadius: '12px',
              fontSize: '10px',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#d81b60';
              e.target.style.color = '#fff';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = '#ffffff';
              e.target.style.color = '#d81b60';
            }}
          >
            {cat === 'all' ? '📋 All' : cat}
          </button>
        ))}
      </div>
    );
  };

  // ===== RENDER MESSAGE =====
  const renderMessage = (message) => {
    const isBot = message.sender === 'bot';
    
    return (
      <div
        key={message.id}
        style={{
          display: 'flex',
          justifyContent: isBot ? 'flex-start' : 'flex-end',
          marginBottom: '12px'
        }}
      >
        <div style={{
          maxWidth: '85%',
          padding: '12px 16px',
          borderRadius: '16px',
          backgroundColor: isBot ? '#fdf2f5' : '#d81b60',
          color: isBot ? '#4a1a2a' : '#ffffff',
          border: isBot ? '1px solid #fce4ec' : 'none',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
          whiteSpace: 'pre-line',
          wordBreak: 'break-word'
        }}>
          {message.text.split('\n').map((line, i) => (
            <div key={i}>{line}</div>
          ))}
          
          {isBot && message.showProducts && message.products && (
            <>
              {renderProductCards(message.products)}
              {renderCategoryLinks()}
            </>
          )}
          
          {isBot && message.quickReplies && message.quickReplies.length > 0 && showSuggestions && (
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '6px',
              marginTop: '10px'
            }}>
              {message.quickReplies.map((reply, idx) => (
                <button
                  key={idx}
                  onClick={() => handleQuickReply(reply)}
                  style={{
                    padding: '4px 14px',
                    backgroundColor: '#ffffff',
                    color: '#d81b60',
                    border: '1px solid #d81b60',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = '#d81b60';
                    e.target.style.color = '#fff';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = '#ffffff';
                    e.target.style.color = '#d81b60';
                  }}
                >
                  {reply}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  // ===== MAIN RENDER =====
  return (
    <>
      {/* ===== NAME INPUT OVERLAY ===== */}
      {showNameInput && (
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
          zIndex: 9999,
          padding: '20px',
          backdropFilter: 'blur(8px)'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            maxWidth: '400px',
            width: '100%',
            padding: '35px',
            textAlign: 'center',
            boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '10px' }}>🧁</div>
            <h2 style={{
              fontSize: '24px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '5px'
            }}>
              Welcome to SmartBake Hub!
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Please tell us your name to get started.
            </p>
            <form onSubmit={handleNameSubmit} style={{ display: 'flex', gap: '10px' }}>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Enter your name..."
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  borderRadius: '12px',
                  border: '1px solid #fce4ec',
                  fontSize: '16px',
                  backgroundColor: '#fdf2f5',
                  outline: 'none',
                  color: '#4a1a2a'
                }}
                autoFocus
              />
              <button
                type="submit"
                style={{
                  padding: '12px 25px',
                  backgroundColor: '#d81b60',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                Start
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ===== MAIN PAGE CONTENT ===== */}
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
          }}>💬</div>
          <div style={{
            position: 'absolute',
            bottom: '-30px',
            left: '-30px',
            fontSize: '120px',
            opacity: 0.08
          }}>🤖</div>
          
          <div style={{ fontSize: '48px', marginBottom: '10px', position: 'relative', zIndex: 1 }}>💬</div>
          <h1 style={{
            fontSize: '38px',
            color: '#ffffff',
            fontWeight: 'bold',
            marginBottom: '8px',
            position: 'relative',
            zIndex: 1
          }}>
            SmartBake AI Assistant
          </h1>
          <p style={{
            fontSize: '16px',
            color: 'rgba(255,255,255,0.9)',
            maxWidth: '600px',
            margin: '0 auto',
            position: 'relative',
            zIndex: 1
          }}>
            Your 24/7 AI-powered bakery assistant here to help you with recommendations, order tracking, customization, and more! 🧁
          </p>

          {userName && (
            <div style={{
              marginTop: '12px',
              padding: '6px 18px',
              backgroundColor: 'rgba(255,255,255,0.15)',
              borderRadius: '20px',
              display: 'inline-block',
              position: 'relative',
              zIndex: 1
            }}>
              <span style={{ color: '#fff', fontSize: '14px' }}>👋 Welcome back, {userName}!</span>
            </div>
          )}
        </div>

        {/* ===== CHAT CONTAINER ===== */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '20px',
          border: '1px solid #fce4ec',
          boxShadow: '0 4px 30px rgba(216, 27, 96, 0.06)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          height: '600px'
        }}>

          {/* ===== CHAT HEADER ===== */}
          <div style={{
            padding: '15px 20px',
            backgroundColor: '#fdf2f5',
            borderBottom: '1px solid #fce4ec',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: '#d81b60',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px',
              color: '#fff'
            }}>
              🤖
            </div>
            <div>
              <div style={{
                fontSize: '16px',
                fontWeight: 'bold',
                color: '#4a1a2a'
              }}>
                SmartBake Assistant
              </div>
              <div style={{
                fontSize: '12px',
                color: '#4CAF50',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}>
                <span style={{
                  display: 'inline-block',
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: '#4CAF50'
                }} />
                Online • 24/7 Support • {allProducts.length} Products
              </div>
            </div>
            <button
              onClick={() => {
                setMessages([]);
                setShowSuggestions(true);
                const welcomeMsg = {
                  id: Date.now(),
                  text: '👋 Hello' + (userName ? ' ' + userName : '') + '! 🧁\n\nI\'m your AI bakery assistant. How can I make your day sweeter?',
                  sender: 'bot',
                  type: 'greeting',
                  quickReplies: ['🍰 Recommend a Cake', '💰 Budget Suggestions', '📦 Track Order', '🛒 View All Products'],
                  timestamp: new Date()
                };
                setMessages([welcomeMsg]);
                setShowSuggestions(true);
              }}
              style={{
                marginLeft: 'auto',
                padding: '6px 16px',
                backgroundColor: 'transparent',
                color: '#5d3a4a',
                border: '1px solid #fce4ec',
                borderRadius: '15px',
                fontSize: '12px',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#fce4ec';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'transparent';
              }}
            >
              🔄 New Chat
            </button>
          </div>

          {/* ===== MESSAGES ===== */}
          <div style={{
            flex: 1,
            padding: '20px',
            overflowY: 'auto',
            backgroundColor: '#faf8f6'
          }}>
            {messages.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '60px 20px',
                color: '#5d3a4a'
              }}>
                <div style={{ fontSize: '60px' }}>💬</div>
                <h3 style={{ color: '#4a1a2a', marginTop: '10px' }}>How can I help you?</h3>
                <p style={{ fontSize: '14px' }}>Ask me about cakes, orders, or anything else!</p>
                <div style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '8px',
                  justifyContent: 'center',
                  marginTop: '15px'
                }}>
                  <button
                    onClick={() => handleSendMessage('Recommend a Cake')}
                    style={{
                      padding: '8px 18px',
                      backgroundColor: '#d81b60',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '20px',
                      fontSize: '13px',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = '#ad1457';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = '#d81b60';
                    }}
                  >
                    🎂 Recommend Cake
                  </button>
                  <button
                    onClick={() => handleSendMessage('Track Order')}
                    style={{
                      padding: '8px 18px',
                      backgroundColor: 'transparent',
                      color: '#d81b60',
                      border: '1px solid #d81b60',
                      borderRadius: '20px',
                      fontSize: '13px',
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
                    📦 Track Order
                  </button>
                  <button
                    onClick={() => handleSendMessage('View All Products')}
                    style={{
                      padding: '8px 18px',
                      backgroundColor: 'transparent',
                      color: '#d81b60',
                      border: '1px solid #d81b60',
                      borderRadius: '20px',
                      fontSize: '13px',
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
                    🛒 All Products
                  </button>
                </div>
              </div>
            ) : (
              messages.map((msg) => renderMessage(msg))
            )}
            {isTyping && (
              <div style={{
                display: 'flex',
                justifyContent: 'flex-start',
                marginBottom: '12px'
              }}>
                <div style={{
                  padding: '12px 20px',
                  borderRadius: '16px',
                  backgroundColor: '#fdf2f5',
                  border: '1px solid #fce4ec',
                  display: 'flex',
                  gap: '4px'
                }}>
                  <span style={{
                    display: 'inline-block',
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: '#d81b60',
                    animation: 'typing 1.4s ease-in-out infinite'
                  }} />
                  <span style={{
                    display: 'inline-block',
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: '#d81b60',
                    animation: 'typing 1.4s ease-in-out infinite 0.2s'
                  }} />
                  <span style={{
                    display: 'inline-block',
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: '#d81b60',
                    animation: 'typing 1.4s ease-in-out infinite 0.4s'
                  }} />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* ===== INPUT ===== */}
          <div style={{
            padding: '15px 20px',
            borderTop: '1px solid #fce4ec',
            backgroundColor: '#ffffff'
          }}>
            <div style={{
              display: 'flex',
              gap: '10px'
            }}>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message here..."
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  borderRadius: '12px',
                  border: '1px solid #fce4ec',
                  fontSize: '15px',
                  backgroundColor: '#fdf2f5',
                  outline: 'none',
                  color: '#4a1a2a',
                  transition: 'all 0.3s ease'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#d81b60';
                  e.target.style.boxShadow = '0 0 0 4px rgba(216,27,96,0.08)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#fce4ec';
                  e.target.style.boxShadow = 'none';
                }}
              />
              <button
                onClick={() => handleSendMessage()}
                disabled={!input.trim() || isTyping}
                style={{
                  padding: '12px 24px',
                  backgroundColor: input.trim() && !isTyping ? '#d81b60' : '#e0e0e0',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: input.trim() && !isTyping ? 'pointer' : 'not-allowed',
                  transition: 'all 0.3s ease'
                }}
              >
                Send
              </button>
            </div>
            <div style={{
              fontSize: '11px',
              color: '#5d3a4a',
              textAlign: 'center',
              marginTop: '8px'
            }}>
              🤖 AI-powered • {allProducts.length} products available • Type or use quick replies
            </div>
          </div>
        </div>

        {/* ===== CATEGORY QUICK ACCESS ===== */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
          gap: '10px',
          marginTop: '25px',
          padding: '20px',
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          border: '1px solid #fce4ec'
        }}>
          {categories.map((cat) => (
            <div
              key={cat}
              onClick={() => {
                if (cat === 'all') {
                  handleSendMessage('View All Products');
                } else {
                  handleSendMessage('Show ' + cat);
                }
              }}
              style={{
                textAlign: 'center',
                padding: '10px',
                backgroundColor: '#fdf2f5',
                borderRadius: '12px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                border: '1px solid #fce4ec'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#fce4ec';
                e.currentTarget.style.transform = 'scale(1.02)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#fdf2f5';
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              <div style={{ fontSize: '20px' }}>
                {cat === 'all' ? '📋' : 
                 cat === 'Cakes' ? '🎂' :
                 cat === 'Cupcakes' ? '🧁' :
                 cat === 'Brownies' ? '🍫' :
                 cat === 'Cookies' ? '🍪' :
                 cat === 'Cheesecakes' ? '🧀' :
                 cat === 'Donuts' ? '🍩' :
                 cat === 'Pastries' ? '🥐' : '🎁'}
              </div>
              <div style={{ fontSize: '11px', fontWeight: '600', color: '#4a1a2a' }}>
                {cat === 'all' ? 'All' : cat}
              </div>
            </div>
          ))}
        </div>

        {/* ===== TRUST BADGES ===== */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
          gap: '15px',
          padding: '20px',
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          textAlign: 'center',
          marginTop: '20px'
        }}>
          <div>
            <div style={{ fontSize: '24px' }}>🤖</div>
            <div style={{ fontSize: '12px', fontWeight: '600', color: '#4a1a2a' }}>AI Powered</div>
            <div style={{ fontSize: '10px', color: '#5d3a4a' }}>Smart responses</div>
          </div>
          <div>
            <div style={{ fontSize: '24px' }}>💬</div>
            <div style={{ fontSize: '12px', fontWeight: '600', color: '#4a1a2a' }}>24/7 Support</div>
            <div style={{ fontSize: '10px', color: '#5d3a4a' }}>Always available</div>
          </div>
          <div>
            <div style={{ fontSize: '24px' }}>🛡️</div>
            <div style={{ fontSize: '12px', fontWeight: '600', color: '#4a1a2a' }}>Secure</div>
            <div style={{ fontSize: '10px', color: '#5d3a4a' }}>Privacy protected</div>
          </div>
          <div>
            <div style={{ fontSize: '24px' }}>⚡</div>
            <div style={{ fontSize: '12px', fontWeight: '600', color: '#4a1a2a' }}>Fast</div>
            <div style={{ fontSize: '10px', color: '#5d3a4a' }}>Instant responses</div>
          </div>
        </div>

      </div>

      {/* ===== ANIMATIONS ===== */}
      <style>{`
        @keyframes typing {
          0%, 60%, 100% {
            transform: translateY(0);
          }
          30% {
            transform: translateY(-10px);
          }
        }
      `}</style>
    </>
  );
}

export default Chatbot;