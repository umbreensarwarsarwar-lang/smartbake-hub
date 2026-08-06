import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function SecretMenu() {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  // ===== STATE =====
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [clickCount, setClickCount] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [secretCode, setSecretCode] = useState('');
  const [showCodeInput, setShowCodeInput] = useState(false);
  const [mysteryItem, setMysteryItem] = useState(null);
  const [showMystery, setShowMystery] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [wheelResult, setWheelResult] = useState(null);
  const [referralCode, setReferralCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [dailySpecial, setDailySpecial] = useState(null);

  // ===== DAILY SPECIAL =====
  useEffect(() => {
    const today = new Date().toDateString();
    const savedDaily = localStorage.getItem('secretDailySpecial');
    if (savedDaily) {
      try {
        const parsed = JSON.parse(savedDaily);
        if (parsed.date === today) {
          setDailySpecial(parsed.item);
          return;
        }
      } catch (e) {
        // If parsing fails, continue to generate new
      }
    }
    // Pick random daily special from all items
    const allItems = getAllItems();
    if (allItems.length > 0) {
      const randomItem = allItems[Math.floor(Math.random() * allItems.length)];
      const dailyData = { date: today, item: randomItem };
      localStorage.setItem('secretDailySpecial', JSON.stringify(dailyData));
      setDailySpecial(randomItem);
    }
  }, []);

  // ===== CHECK IF ALREADY UNLOCKED =====
  useEffect(() => {
    const unlocked = localStorage.getItem('secretMenuUnlocked');
    if (unlocked === 'true') {
      setIsUnlocked(true);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    }
    // Generate referral code
    const genCode = 'SM' + Math.random().toString(36).substring(2, 8).toUpperCase();
    setReferralCode(genCode);
  }, []);

  // ===== ALL ITEMS (All Categories) =====
  const getAllItems = () => {
    return [
      // ===== CAKES =====
      { id: 1, name: 'Chocolate Truffle Cake', price: 2450, image: '/images/cakes/birthday-chocolate.jpg', category: 'Cakes', emoji: '🎂', rarity: '⭐⭐⭐' },
      { id: 2, name: 'Red Velvet Cake', price: 2200, image: '/images/cakes/wedding-red-velvet.jpg', category: 'Cakes', emoji: '🎂', rarity: '⭐⭐⭐' },
      { id: 3, name: 'Butterscotch Cake', price: 1850, image: '/images/cakes/birthday-caramel.jpg', category: 'Cakes', emoji: '🎂', rarity: '⭐⭐' },
      { id: 4, name: 'Black Forest Cake', price: 2300, image: '/images/cakes/birthday-caramel.jpg', category: 'Cakes', emoji: '🎂', rarity: '⭐⭐⭐' },
      { id: 5, name: 'Pineapple Cake', price: 2100, image: '/images/cakes/pineapple-cake.jpg', category: 'Cakes', emoji: '🎂', rarity: '⭐⭐' },
      { id: 6, name: 'Vanilla Cake', price: 1800, image: '/images/cakes/birthday-vanilla.jpg', category: 'Cakes', emoji: '🎂', rarity: '⭐' },
      { id: 7, name: 'Strawberry Cake', price: 2000, image: '/images/cakes/birthday-strawberry.jpg', category: 'Cakes', emoji: '🎂', rarity: '⭐⭐' },
      { id: 8, name: 'Rainbow Cake', price: 2200, image: '/images/cakes/birthday-rainbow.jpg', category: 'Cakes', emoji: '🎂', rarity: '⭐⭐⭐' },
      // ===== CUPCAKES =====
      { id: 9, name: 'Chocolate Cupcake', price: 1250, image: '/images/cakes/chocolate-cupcake.jpg', category: 'Cupcakes', emoji: '🧁', rarity: '⭐⭐' },
      { id: 10, name: 'Vanilla Cupcake', price: 1200, image: '/images/cakes/vanilla-cupcake.jpg', category: 'Cupcakes', emoji: '🧁', rarity: '⭐' },
      { id: 11, name: 'Strawberry Cupcake', price: 1350, image: '/images/cakes/strawberry-cupcake.jpg', category: 'Cupcakes', emoji: '🧁', rarity: '⭐⭐' },
      { id: 12, name: 'Red Velvet Cupcake', price: 1400, image: '/images/cakes/red-velvet-cupcake.jpg', category: 'Cupcakes', emoji: '🧁', rarity: '⭐⭐' },
      { id: 13, name: 'Blueberry Cupcake', price: 1450, image: '/images/cakes/blueberry-cupcake.jpg', category: 'Cupcakes', emoji: '🧁', rarity: '⭐⭐⭐' },
      // ===== BROWNIES =====
      { id: 14, name: 'Classic Brownie Box', price: 950, image: '/images/cakes/classic-brownie.jpg', category: 'Brownies', emoji: '🍫', rarity: '⭐' },
      { id: 15, name: 'Walnut Brownie', price: 1050, image: '/images/cakes/walnut-brownie.jpg', category: 'Brownies', emoji: '🍫', rarity: '⭐⭐' },
      { id: 16, name: 'Chocolate Fudge Brownie', price: 1150, image: '/images/cakes/fudge-brownie.jpg', category: 'Brownies', emoji: '🍫', rarity: '⭐⭐⭐' },
      { id: 17, name: 'Caramel Brownie', price: 1100, image: '/images/cakes/caramel-brownie.jpg', category: 'Brownies', emoji: '🍫', rarity: '⭐⭐' },
      // ===== COOKIES =====
      { id: 18, name: 'Chocolate Chip Cookies', price: 750, image: '/images/cakes/chocolate-chip-cookies.jpg', category: 'Cookies', emoji: '🍪', rarity: '⭐' },
      { id: 19, name: 'Oatmeal Raisin Cookies', price: 800, image: '/images/cakes/oatmeal-cookies.jpg', category: 'Cookies', emoji: '🍪', rarity: '⭐' },
      { id: 20, name: 'Butter Cookies', price: 700, image: '/images/cakes/butter-cookies.jpg', category: 'Cookies', emoji: '🍪', rarity: '⭐' },
      { id: 21, name: 'Double Chocolate Cookies', price: 850, image: '/images/cakes/double-chocolate-cookies.jpg', category: 'Cookies', emoji: '🍪', rarity: '⭐⭐' },
      // ===== CHEESECAKES =====
      { id: 22, name: 'Blueberry Cheesecake', price: 2600, image: '/images/cakes/blueberry-cheesecake.jpg', category: 'Cheesecakes', emoji: '🧀', rarity: '⭐⭐⭐⭐' },
      { id: 23, name: 'Strawberry Cheesecake', price: 2500, image: '/images/cakes/strawberry-cheesecake.jpg', category: 'Cheesecakes', emoji: '🧀', rarity: '⭐⭐⭐' },
      { id: 24, name: 'Chocolate Cheesecake', price: 2700, image: '/images/cakes/chocolate-cheesecake.jpg', category: 'Cheesecakes', emoji: '🧀', rarity: '⭐⭐⭐⭐' },
      { id: 25, name: 'New York Cheesecake', price: 2400, image: '/images/cakes/new-york-cheesecake.jpg', category: 'Cheesecakes', emoji: '🧀', rarity: '⭐⭐⭐' },
      // ===== DONUTS =====
      { id: 26, name: 'Glazed Donut', price: 450, image: '/images/cakes/glazed-donut.jpg', category: 'Donuts', emoji: '🍩', rarity: '⭐' },
      { id: 27, name: 'Chocolate Donut', price: 500, image: '/images/cakes/chocolate-donut.jpg', category: 'Donuts', emoji: '🍩', rarity: '⭐' },
      { id: 28, name: 'Strawberry Donut', price: 550, image: '/images/cakes/strawberry-donut.jpg', category: 'Donuts', emoji: '🍩', rarity: '⭐⭐' },
      { id: 29, name: 'Sprinkles Donut', price: 480, image: '/images/cakes/sprinkles-donut.jpg', category: 'Donuts', emoji: '🍩', rarity: '⭐' },
      // ===== PASTRIES =====
      { id: 30, name: 'Chocolate Pastry', price: 350, image: '/images/cakes/chocolate-pastry.jpg', category: 'Pastries', emoji: '🥐', rarity: '⭐' },
      { id: 31, name: 'Vanilla Pastry', price: 300, image: '/images/cakes/vanilla-pastry.jpg', category: 'Pastries', emoji: '🥐', rarity: '⭐' },
      { id: 32, name: 'Strawberry Pastry', price: 380, image: '/images/cakes/strawberry-pastry.jpg', category: 'Pastries', emoji: '🥐', rarity: '⭐⭐' },
      { id: 33, name: 'Red Velvet Pastry', price: 400, image: '/images/cakes/red-velvet-pastry.jpg', category: 'Pastries', emoji: '🥐', rarity: '⭐⭐' },
      // ===== DESSERT BOXES =====
      { id: 34, name: 'Small Dessert Box', price: 1500, image: '/images/cakes/small-dessert-box.jpg', category: 'Dessert Boxes', emoji: '🎁', rarity: '⭐⭐' },
      { id: 35, name: 'Medium Dessert Box', price: 2200, image: '/images/cakes/medium-dessert-box.jpg', category: 'Dessert Boxes', emoji: '🎁', rarity: '⭐⭐⭐' },
      { id: 36, name: 'Large Dessert Box', price: 3200, image: '/images/cakes/large-dessert-box.jpg', category: 'Dessert Boxes', emoji: '🎁', rarity: '⭐⭐⭐⭐' },
      { id: 37, name: 'Premium Dessert Box', price: 4500, image: '/images/cakes/premium-dessert-box.jpg', category: 'Dessert Boxes', emoji: '🎁', rarity: '⭐⭐⭐⭐⭐' }
    ];
  };

  // ===== SECRET ITEMS (Exclusive) =====
  const secretItems = [
    {
      id: 101,
      name: 'Golden Chocolate Cake',
      description: 'Luxurious chocolate cake adorned with 24k edible gold leaf. A truly royal experience!',
      price: 1800,
      originalPrice: 3200,
      image: '/images/cakes/wedding-gold.jpg',
      category: 'Exclusive',
      rarity: '⭐⭐⭐⭐⭐',
      badge: '👑 Royal',
      flavor: 'Chocolate',
      size: '2lb',
      servings: '8-10 people',
      eggless: false,
      inStock: true,
      secretCode: 'GOLD2024'
    },
    {
      id: 102,
      name: 'Rose Petal Dream Cake',
      description: 'Delicate rose-infused cake with real rose petals and cream cheese frosting.',
      price: 2200,
      originalPrice: 3500,
      image: '/images/cakes/wedding-rose.jpg',
      category: 'Exclusive',
      rarity: '⭐⭐⭐⭐',
      badge: '🌹 Floral',
      flavor: 'Rose',
      size: '2lb',
      servings: '8-10 people',
      eggless: true,
      inStock: true,
      secretCode: 'ROSE2024'
    },
    {
      id: 103,
      name: 'Matcha Magic Cake',
      description: 'Exquisite matcha green tea cake with white chocolate ganache and gold dust.',
      price: 2100,
      originalPrice: 3400,
      image: '/images/cakes/party-rainbow-sprinkles.jpg',
      category: 'Exclusive',
      rarity: '⭐⭐⭐⭐',
      badge: '🍵 Matcha',
      flavor: 'Matcha',
      size: '2lb',
      servings: '8-10 people',
      eggless: true,
      inStock: true,
      secretCode: 'MATCHA2024'
    },
    {
      id: 104,
      name: 'Saffron Sunrise Cake',
      description: 'Exotic saffron and orange cake with pistachio crunch and cream cheese frosting.',
      price: 2500,
      originalPrice: 3800,
      image: '/images/cakes/birthday-caramel.jpg',
      category: 'Exclusive',
      rarity: '⭐⭐⭐⭐⭐',
      badge: '✨ Exotic',
      flavor: 'Saffron',
      size: '2lb',
      servings: '8-10 people',
      eggless: true,
      inStock: true,
      secretCode: 'SAFFRON2024'
    },
    {
      id: 105,
      name: 'Coconut Paradise Cake',
      description: 'Tropical coconut cream cake with toasted coconut flakes and mango filling.',
      price: 1950,
      originalPrice: 2800,
      image: '/images/cakes/pineapple-cake.jpg',
      category: 'Exclusive',
      rarity: '⭐⭐⭐',
      badge: '🥥 Tropical',
      flavor: 'Coconut',
      size: '2lb',
      servings: '8-10 people',
      eggless: true,
      inStock: true,
      secretCode: 'COCONUT2024'
    },
    {
      id: 106,
      name: 'Choco-Orange Fusion Cake',
      description: 'Dark chocolate cake with fresh orange zest and orange cream filling.',
      price: 2300,
      originalPrice: 3600,
      image: '/images/cakes/birthday-chocolate.jpg',
      category: 'Exclusive',
      rarity: '⭐⭐⭐⭐',
      badge: '🍊 Fusion',
      flavor: 'Chocolate Orange',
      size: '2lb',
      servings: '8-10 people',
      eggless: false,
      inStock: true,
      secretCode: 'ORANGE2024'
    },
    {
      id: 107,
      name: 'Strawberry Basil Cake',
      description: 'Unique combination of fresh strawberries with aromatic basil and vanilla cream.',
      price: 2050,
      originalPrice: 3100,
      image: '/images/cakes/birthday-strawberry.jpg',
      category: 'Exclusive',
      rarity: '⭐⭐⭐⭐',
      badge: '🌿 Herbal',
      flavor: 'Strawberry Basil',
      size: '2lb',
      servings: '8-10 people',
      eggless: true,
      inStock: true,
      secretCode: 'BASIL2024'
    },
    {
      id: 108,
      name: 'Lemon Lavender Cake',
      description: 'Elegant lemon cake infused with lavender and topped with lemon buttercream.',
      price: 2150,
      originalPrice: 3300,
      image: '/images/cakes/birthday-fruit.jpg',
      category: 'Exclusive',
      rarity: '⭐⭐⭐⭐',
      badge: '🌸 Floral',
      flavor: 'Lemon Lavender',
      size: '2lb',
      servings: '8-10 people',
      eggless: true,
      inStock: true,
      secretCode: 'LAVENDER2024'
    }
  ];

  // ===== MYSTERY BOX ITEMS =====
  const mysteryBoxItems = [
    { id: 201, name: 'Surprise Cake Box', price: 500, image: '/images/cakes/birthday-chocolate.jpg', emoji: '🎁', discount: 70 },
    { id: 202, name: "Chef's Special", price: 700, image: '/images/cakes/wedding-red-velvet.jpg', emoji: '👨‍🍳', discount: 60 },
    { id: 203, name: 'Mystery Flavor Cake', price: 600, image: '/images/cakes/birthday-rainbow.jpg', emoji: '🔮', discount: 50 },
    { id: 204, name: 'Premium Surprise Box', price: 900, image: '/images/cakes/premium-dessert-box.jpg', emoji: '💎', discount: 80 }
  ];

  // ===== WHEEL OPTIONS =====
  const wheelOptions = [
    { label: '10% OFF', value: 10, icon: '🎯' },
    { label: '20% OFF', value: 20, icon: '🎯' },
    { label: 'Free Delivery', value: 'free', icon: '🚚' },
    { label: '15% OFF', value: 15, icon: '🎯' },
    { label: 'Free Cake', value: 'freecake', icon: '🎂' },
    { label: '5% OFF', value: 5, icon: '🎯' },
    { label: '30% OFF', value: 30, icon: '🎯' },
    { label: 'Free Gift', value: 'freegift', icon: '🎁' }
  ];

  // ===== CATEGORIES =====
  const categories = ['All', 'Exclusive', 'Cakes', 'Cupcakes', 'Brownies', 'Cookies', 'Cheesecakes', 'Donuts', 'Pastries', 'Dessert Boxes'];

  // ===== FILTERED ITEMS =====
  const getFilteredItems = () => {
    let filtered = [];
    if (filter === 'Exclusive') {
      filtered = secretItems;
    } else if (filter === 'All') {
      filtered = [...secretItems, ...getAllItems()];
    } else {
      filtered = getAllItems().filter(item => item.category === filter);
    }
    
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    return filtered;
  };

  const filteredItems = getFilteredItems();

  // ===== HANDLE CLICK TO UNLOCK =====
  const handleLogoClick = () => {
    if (isUnlocked) return;
    
    const newCount = clickCount + 1;
    setClickCount(newCount);
    
    if (newCount >= 5) {
      setIsUnlocked(true);
      setShowConfetti(true);
      localStorage.setItem('secretMenuUnlocked', 'true');
      setTimeout(() => setShowConfetti(false), 5000);
    }
  };

  // ===== HANDLE SECRET CODE =====
  const handleSecretCode = () => {
    const codes = ['SECRET2024', 'BAKEHUB', 'SMARTBAKE', 'GOLD2024', 'ROSE2024', 'MATCHA2024'];
    if (codes.includes(secretCode.toUpperCase())) {
      setIsUnlocked(true);
      setShowConfetti(true);
      localStorage.setItem('secretMenuUnlocked', 'true');
      setTimeout(() => setShowConfetti(false), 5000);
      setShowCodeInput(false);
      alert('🔮 Secret code accepted! Welcome to the Secret Menu!');
    } else {
      alert('❌ Invalid secret code! Try again.');
    }
  };

  // ===== MYSTERY BOX =====
  const handleMysteryBox = () => {
    const random = mysteryBoxItems[Math.floor(Math.random() * mysteryBoxItems.length)];
    setMysteryItem(random);
    setShowMystery(true);
  };

  // ===== SPIN WHEEL =====
  const handleSpinWheel = () => {
    if (spinning) return;
    setSpinning(true);
    const random = Math.floor(Math.random() * wheelOptions.length);
    let count = 0;
    const interval = setInterval(() => {
      const current = document.getElementById('wheelResult');
      if (current) {
        const option = wheelOptions[count % wheelOptions.length];
        current.textContent = option.icon + ' ' + option.label;
      }
      count++;
      if (count > 30) {
        clearInterval(interval);
        const result = wheelOptions[random];
        setWheelResult(result);
        setSpinning(false);
        alert('🎉 You won: ' + result.icon + ' ' + result.label + '!');
      }
    }, 100);
  };

  // ===== HANDLE ADD TO CART =====
  const handleAddToCart = (item) => {
    const addItem = {
      id: item.id,
      name: '🔮 ' + item.name,
      price: item.price,
      image: item.image
    };
    addToCart(addItem);
    alert('🔮 "' + item.name + '" (Secret Menu) added to cart!');
  };

  // ===== HANDLE VIEW DETAILS =====
  const handleViewDetails = (item) => {
    setSelectedItem(item);
    setShowModal(true);
  };

  // ===== GET BADGE COLOR =====
  const getBadgeColor = (badge) => {
    const colors = {
      '👑 Royal': '#FFD700',
      '🌹 Floral': '#e91e63',
      '🍵 Matcha': '#4CAF50',
      '✨ Exotic': '#FF9800',
      '🥥 Tropical': '#2196F3',
      '🍊 Fusion': '#9C27B0',
      '🌿 Herbal': '#4CAF50',
      '🌸 Floral': '#e91e63'
    };
    return colors[badge] || '#d81b60';
  };

  // ===== COPY REFERRAL CODE =====
  const copyReferralCode = () => {
    navigator.clipboard.writeText(referralCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = referralCode;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '30px 20px',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fff5f7 0%, #ffffff 50%, #fce4ec 100%)',
      position: 'relative',
      overflow: 'hidden'
    }}>

      {/* ===== CONFETTI ===== */}
      {showConfetti && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          pointerEvents: 'none',
          zIndex: 1000,
          overflow: 'hidden'
        }}>
          {[...Array(100)].map((_, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                width: '10px',
                height: '10px',
                borderRadius: '2px',
                backgroundColor: ['#d81b60', '#FFD700', '#9C27B0', '#4CAF50', '#FF6B6B', '#2196F3', '#FF9800', '#e91e63'][Math.floor(Math.random() * 8)],
                left: Math.random() * 100 + '%',
                top: '-10px',
                animation: 'confetti ' + (2 + Math.random() * 3) + 's ease-in forwards',
                animationDelay: Math.random() * 2 + 's',
                transform: 'rotate(' + Math.random() * 360 + 'deg)'
              }}
            />
          ))}
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: '60px',
            animation: 'bounce 1s ease infinite'
          }}>
            🔮
          </div>
        </div>
      )}

      {/* ===== HERO SECTION ===== */}
      <div style={{
        textAlign: 'center',
        padding: '40px 20px 30px',
        background: isUnlocked 
          ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #d81b60 100%)'
          : 'linear-gradient(135deg, #4a1a2a 0%, #5d3a4a 50%, #8a6d5a 100%)',
        borderRadius: '20px',
        marginBottom: '30px',
        position: 'relative',
        overflow: 'hidden',
        cursor: isUnlocked ? 'default' : 'pointer'
      }}
      onClick={handleLogoClick}>
        
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          fontSize: '150px',
          opacity: 0.05
        }}>🔮</div>
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '-30px',
          fontSize: '120px',
          opacity: 0.05
        }}>✨</div>

        {!isUnlocked ? (
          <>
            <div style={{ fontSize: '48px', marginBottom: '10px', position: 'relative', zIndex: 1 }}>🔒</div>
            <h1 style={{
              fontSize: '38px',
              color: '#ffffff',
              fontWeight: 'bold',
              marginBottom: '8px',
              position: 'relative',
              zIndex: 1
            }}>
              🔮 Secret Menu
            </h1>
            <p style={{
              fontSize: '16px',
              color: 'rgba(255,255,255,0.7)',
              maxWidth: '500px',
              margin: '0 auto',
              position: 'relative',
              zIndex: 1
            }}>
              {5 - clickCount > 0 
                ? 'Click the 🧁 logo ' + (5 - clickCount) + ' more times to unlock!'
                : 'Click the 🧁 logo to unlock the secret menu!'}
            </p>
            <div style={{
              marginTop: '15px',
              width: '200px',
              height: '4px',
              backgroundColor: 'rgba(255,255,255,0.1)',
              borderRadius: '2px',
              margin: '15px auto 0',
              position: 'relative',
              zIndex: 1
            }}>
              <div style={{
                width: (clickCount / 5) * 100 + '%',
                height: '100%',
                backgroundColor: '#FFD700',
                borderRadius: '2px',
                transition: 'width 0.3s ease'
              }} />
            </div>
            <div style={{
              marginTop: '8px',
              fontSize: '13px',
              color: 'rgba(255,255,255,0.5)',
              position: 'relative',
              zIndex: 1
            }}>
              {clickCount} / 5 clicks
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowCodeInput(!showCodeInput);
              }}
              style={{
                marginTop: '15px',
                padding: '8px 20px',
                backgroundColor: 'rgba(255,215,0,0.2)',
                color: '#FFD700',
                border: '1px solid #FFD700',
                borderRadius: '20px',
                fontSize: '13px',
                cursor: 'pointer',
                position: 'relative',
                zIndex: 1,
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = 'rgba(255,215,0,0.3)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'rgba(255,215,0,0.2)';
              }}
            >
              🔑 Have a Secret Code?
            </button>
            {showCodeInput && (
              <div style={{
                marginTop: '10px',
                display: 'flex',
                gap: '10px',
                justifyContent: 'center',
                position: 'relative',
                zIndex: 1,
                flexWrap: 'wrap'
              }}>
                <input
                  type="text"
                  value={secretCode}
                  onChange={(e) => setSecretCode(e.target.value)}
                  placeholder="Enter secret code..."
                  style={{
                    padding: '8px 16px',
                    borderRadius: '10px',
                    border: '1px solid #FFD700',
                    fontSize: '14px',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    color: '#fff',
                    outline: 'none',
                    width: '200px'
                  }}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') handleSecretCode();
                  }}
                />
                <button
                  onClick={handleSecretCode}
                  style={{
                    padding: '8px 20px',
                    backgroundColor: '#FFD700',
                    color: '#1a1a2e',
                    border: 'none',
                    borderRadius: '10px',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                  }}
                >
                  Unlock
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            <div style={{ fontSize: '48px', marginBottom: '10px', position: 'relative', zIndex: 1 }}>🔮</div>
            <h1 style={{
              fontSize: '38px',
              color: '#ffffff',
              fontWeight: 'bold',
              marginBottom: '8px',
              position: 'relative',
              zIndex: 1
            }}>
              ✨ Secret Menu Unlocked! ✨
            </h1>
            <p style={{
              fontSize: '16px',
              color: 'rgba(255,255,255,0.9)',
              maxWidth: '500px',
              margin: '0 auto',
              position: 'relative',
              zIndex: 1
            }}>
              Welcome to the exclusive club! Discover hidden treasures and secret deals.
            </p>
            <div style={{
              display: 'flex',
              gap: '15px',
              justifyContent: 'center',
              marginTop: '15px',
              flexWrap: 'wrap',
              position: 'relative',
              zIndex: 1
            }}>
              <span style={{
                padding: '4px 14px',
                backgroundColor: 'rgba(255,215,0,0.2)',
                borderRadius: '20px',
                fontSize: '12px',
                color: '#FFD700'
              }}>
                🏆 Limited Edition
              </span>
              <span style={{
                padding: '4px 14px',
                backgroundColor: 'rgba(255,255,255,0.1)',
                borderRadius: '20px',
                fontSize: '12px',
                color: '#fff'
              }}>
                🎁 All Categories
              </span>
              <span style={{
                padding: '4px 14px',
                backgroundColor: 'rgba(255,255,255,0.1)',
                borderRadius: '20px',
                fontSize: '12px',
                color: '#fff'
              }}>
                ⭐ Premium Quality
              </span>
            </div>

            {/* Referral Code */}
            <div style={{
              marginTop: '15px',
              padding: '8px 20px',
              backgroundColor: 'rgba(255,255,255,0.05)',
              borderRadius: '12px',
              display: 'inline-block',
              position: 'relative',
              zIndex: 1
            }}>
              <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px' }}>🔗 Share your secret: </span>
              <span style={{
                color: '#FFD700',
                fontWeight: 'bold',
                fontSize: '16px',
                letterSpacing: '2px',
                cursor: 'pointer'
              }}
              onClick={copyReferralCode}
              >
                {referralCode}
              </span>
              <button
                onClick={copyReferralCode}
                style={{
                  marginLeft: '10px',
                  padding: '2px 12px',
                  backgroundColor: 'rgba(255,215,0,0.2)',
                  color: '#FFD700',
                  border: '1px solid #FFD700',
                  borderRadius: '10px',
                  fontSize: '11px',
                  cursor: 'pointer'
                }}
              >
                {copied ? '✅ Copied!' : '📋 Copy'}
              </button>
            </div>
          </>
        )}
      </div>

      {/* ===== ONLY SHOW IF UNLOCKED ===== */}
      {isUnlocked && (
        <>
          {/* ===== DAILY SPECIAL ===== */}
          {dailySpecial && (
            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '2px solid #FFD700',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '15px',
              boxShadow: '0 4px 20px rgba(255,215,0,0.15)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{ fontSize: '36px' }}>⭐</div>
                <div>
                  <div style={{ fontSize: '13px', color: '#FFD700', fontWeight: 'bold' }}>🌟 DAILY SPECIAL</div>
                  <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#4a1a2a' }}>{dailySpecial.name}</div>
                  <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Today only! Limited stock.</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <span style={{
                  fontSize: '20px',
                  fontWeight: 'bold',
                  color: '#d81b60'
                }}>
                  Rs. {dailySpecial.price}
                </span>
                <button
                  onClick={() => handleAddToCart(dailySpecial)}
                  style={{
                    padding: '8px 20px',
                    backgroundColor: '#FFD700',
                    color: '#1a1a2e',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'scale(1.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'scale(1)';
                  }}
                >
                  🛒 Grab Now
                </button>
              </div>
            </div>
          )}

          {/* ===== FUN STUFF - Mystery Box & Wheel ===== */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '15px',
            marginBottom: '25px'
          }}>
            {/* Mystery Box */}
            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid #fce4ec',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
            onClick={handleMysteryBox}
            >
              <div style={{ fontSize: '40px' }}>🎁</div>
              <h3 style={{ fontSize: '18px', color: '#4a1a2a', fontWeight: 'bold' }}>Mystery Box</h3>
              <p style={{ fontSize: '13px', color: '#5d3a4a' }}>Get a surprise item with up to 80% off!</p>
              <button
                style={{
                  marginTop: '10px',
                  padding: '6px 20px',
                  backgroundColor: '#9C27B0',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '20px',
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                🎲 Open Box
              </button>
            </div>

            {/* Wheel of Fortune */}
            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid #fce4ec',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
            onClick={handleSpinWheel}
            >
              <div style={{ fontSize: '40px' }}>🎡</div>
              <h3 style={{ fontSize: '18px', color: '#4a1a2a', fontWeight: 'bold' }}>Wheel of Fortune</h3>
              <p style={{ fontSize: '13px', color: '#5d3a4a' }}>Spin to win discounts & free items!</p>
              <div style={{
                marginTop: '10px',
                padding: '6px 20px',
                backgroundColor: spinning ? '#FF9800' : '#FF9800',
                color: '#fff',
                borderRadius: '20px',
                fontSize: '13px',
                display: 'inline-block',
                opacity: spinning ? 0.7 : 1,
                transition: 'all 0.3s ease'
              }}
              id="wheelResult"
              >
                {spinning ? '🔄 Spinning...' : '🎯 Spin Now!'}
              </div>
            </div>
          </div>

          {/* ===== MYSTERY BOX MODAL ===== */}
          {showMystery && mysteryItem && (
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
            onClick={() => setShowMystery(false)}>
              <div style={{
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                maxWidth: '400px',
                width: '100%',
                padding: '35px',
                textAlign: 'center',
                position: 'relative',
                boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
              }}
              onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => setShowMystery(false)}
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
                <div style={{ fontSize: '64px' }}>{mysteryItem.emoji}</div>
                <h2 style={{ fontSize: '24px', color: '#4a1a2a', marginBottom: '5px' }}>🎁 Mystery Box</h2>
                <p style={{ fontSize: '16px', color: '#5d3a4a', marginBottom: '10px' }}>
                  You got: <strong>{mysteryItem.name}</strong>
                </p>
                <div style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '15px',
                  marginBottom: '15px'
                }}>
                  <span style={{
                    fontSize: '20px',
                    fontWeight: 'bold',
                    color: '#4CAF50'
                  }}>
                    Rs. {mysteryItem.price}
                  </span>
                  <span style={{
                    fontSize: '16px',
                    color: '#f44336',
                    textDecoration: 'line-through'
                  }}>
                    Rs. {Math.round(mysteryItem.price / (1 - mysteryItem.discount / 100))}
                  </span>
                </div>
                <button
                  onClick={() => {
                    handleAddToCart(mysteryItem);
                    setShowMystery(false);
                  }}
                  style={{
                    padding: '12px 30px',
                    backgroundColor: '#9C27B0',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                  }}
                >
                  🛒 Add to Cart
                </button>
              </div>
            </div>
          )}

          {/* ===== FILTERS & SEARCH ===== */}
          <div style={{
            backgroundColor: '#ffffff',
            padding: '20px',
            borderRadius: '16px',
            border: '1px solid #fce4ec',
            marginBottom: '25px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '15px',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  style={{
                    padding: '6px 16px',
                    backgroundColor: filter === cat ? '#d81b60' : '#fdf2f5',
                    color: filter === cat ? '#ffffff' : '#4a1a2a',
                    border: filter === cat ? 'none' : '1px solid #fce4ec',
                    borderRadius: '20px',
                    fontSize: '13px',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                >
                  {cat === 'All' ? '📋 All Items' : cat === 'Exclusive' ? '🔮 ' + cat : cat}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '10px', flex: '1', maxWidth: '300px' }}>
              <input
                type="text"
                placeholder="🔍 Search items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 16px',
                  borderRadius: '10px',
                  border: '1px solid #fce4ec',
                  fontSize: '14px',
                  backgroundColor: '#fdf2f5',
                  outline: 'none',
                  color: '#4a1a2a'
                }}
              />
            </div>
          </div>

          {/* ===== ITEMS COUNT ===== */}
          <div style={{
            marginBottom: '15px',
            color: '#5d3a4a',
            fontSize: '14px'
          }}>
            Showing <strong style={{ color: '#d81b60' }}>{filteredItems.length}</strong> items
          </div>

          {/* ===== ITEMS GRID ===== */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: '25px',
            marginBottom: '30px'
          }}>
            {filteredItems.map((item) => {
              const isExclusive = item.category === 'Exclusive' || item.badge;
              return (
                <div
                  key={item.id}
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    border: isExclusive ? '2px solid #FFD700' : '1px solid #fce4ec',
                    boxShadow: isExclusive ? '0 4px 20px rgba(255,215,0,0.1)' : '0 2px 10px rgba(0,0,0,0.03)',
                    transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
                    cursor: 'pointer',
                    position: 'relative'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-8px)';
                    e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.08)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = isExclusive ? '0 4px 20px rgba(255,215,0,0.1)' : '0 2px 10px rgba(0,0,0,0.03)';
                  }}
                  onClick={() => handleViewDetails(item)}
                >
                  {isExclusive && (
                    <div style={{
                      position: 'absolute',
                      top: '12px',
                      left: '12px',
                      backgroundColor: '#FFD700',
                      color: '#1a1a2e',
                      padding: '4px 12px',
                      borderRadius: '12px',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      zIndex: 2
                    }}>
                      🔮 Secret
                    </div>
                  )}
                  {item.badge && (
                    <div style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      backgroundColor: getBadgeColor(item.badge),
                      color: '#fff',
                      padding: '3px 10px',
                      borderRadius: '12px',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      zIndex: 2
                    }}>
                      {item.badge}
                    </div>
                  )}
                  {item.rarity && (
                    <div style={{
                      position: 'absolute',
                      bottom: '100px',
                      right: '12px',
                      backgroundColor: 'rgba(0,0,0,0.6)',
                      color: '#fff',
                      padding: '2px 10px',
                      borderRadius: '12px',
                      fontSize: '10px',
                      zIndex: 2
                    }}>
                      {item.rarity}
                    </div>
                  )}

                  <img
                    src={item.image}
                    alt={item.name}
                    style={{
                      width: '100%',
                      height: '180px',
                      objectFit: 'cover',
                      transition: 'transform 0.5s ease',
                      backgroundColor: '#fdf2f5'
                    }}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://via.placeholder.com/400x180/fdf2f5/d81b60?text=' + (isExclusive ? '🔮' : item.emoji || '🍰');
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.transform = 'scale(1.05)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = 'scale(1)';
                    }}
                  />

                  <div style={{ padding: '16px' }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: '4px'
                    }}>
                      <h3 style={{
                        fontSize: '15px',
                        color: '#4a1a2a',
                        fontWeight: 'bold'
                      }}>
                        {isExclusive ? '🔮 ' : ''}{item.name}
                      </h3>
                    </div>

                    <div style={{
                      display: 'flex',
                      gap: '8px',
                      flexWrap: 'wrap',
                      fontSize: '11px',
                      color: '#5d3a4a',
                      marginBottom: '8px'
                    }}>
                      <span style={{
                        backgroundColor: '#fdf2f5',
                        padding: '2px 10px',
                        borderRadius: '10px',
                        border: '1px solid #fce4ec'
                      }}>
                        {item.category || 'Exclusive'}
                      </span>
                      {item.eggless !== undefined && item.eggless && (
                        <span style={{ color: '#4CAF50' }}>✅ Eggless</span>
                      )}
                    </div>

                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <span style={{
                        fontSize: '18px',
                        fontWeight: 'bold',
                        color: '#d81b60'
                      }}>
                        Rs. {item.price}
                      </span>
                      {item.originalPrice && (
                        <span style={{
                          fontSize: '13px',
                          color: '#8a6d5a',
                          textDecoration: 'line-through'
                        }}>
                          Rs. {item.originalPrice}
                        </span>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToCart(item);
                        }}
                        style={{
                          padding: '6px 16px',
                          backgroundColor: isExclusive ? '#FFD700' : '#d81b60',
                          color: isExclusive ? '#1a1a2e' : '#fff',
                          border: 'none',
                          borderRadius: '12px',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.transform = 'scale(1.05)';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.transform = 'scale(1)';
                        }}
                      >
                        🛒
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ===== EMPTY STATE ===== */}
          {filteredItems.length === 0 && (
            <div style={{
              textAlign: 'center',
              padding: '60px 20px',
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              border: '1px solid #fce4ec'
            }}>
              <div style={{ fontSize: '64px' }}>🔮</div>
              <h3 style={{ fontSize: '22px', color: '#4a1a2a', marginBottom: '10px' }}>No items found</h3>
              <p style={{ color: '#5d3a4a' }}>
                Try adjusting your filters or search
              </p>
            </div>
          )}

          {/* ===== DETAIL MODAL ===== */}
          {showModal && selectedItem && (
            <div
              style={{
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
              onClick={() => setShowModal(false)}
            >
              <div
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '20px',
                  maxWidth: '550px',
                  width: '100%',
                  maxHeight: '90vh',
                  overflow: 'auto',
                  padding: '30px',
                  position: 'relative',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
                  border: selectedItem.category === 'Exclusive' ? '2px solid #FFD700' : '1px solid #fce4ec'
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => setShowModal(false)}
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

                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '15px'
                }}>
                  {selectedItem.category === 'Exclusive' && (
                    <div style={{
                      backgroundColor: '#FFD700',
                      padding: '4px 14px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      color: '#1a1a2e',
                      display: 'inline-block',
                      alignSelf: 'flex-start'
                    }}>
                      🔮 Secret Menu
                    </div>
                  )}
                  {selectedItem.badge && (
                    <span style={{
                      padding: '3px 10px',
                      backgroundColor: getBadgeColor(selectedItem.badge),
                      borderRadius: '12px',
                      fontSize: '11px',
                      fontWeight: 'bold',
                      color: '#fff',
                      display: 'inline-block',
                      alignSelf: 'flex-start'
                    }}>
                      {selectedItem.badge}
                    </span>
                  )}

                  <img
                    src={selectedItem.image}
                    alt={selectedItem.name}
                    style={{
                      width: '100%',
                      height: '200px',
                      objectFit: 'cover',
                      borderRadius: '12px',
                      backgroundColor: '#fdf2f5'
                    }}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://via.placeholder.com/600x200/fdf2f5/d81b60?text=' + (selectedItem.category === 'Exclusive' ? '🔮' : '🍰');
                    }}
                  />

                  <div>
                    <h2 style={{
                      fontSize: '24px',
                      color: '#4a1a2a',
                      fontWeight: 'bold'
                    }}>
                      {selectedItem.name}
                    </h2>
                    <p style={{
                      fontSize: '14px',
                      color: '#5d3a4a',
                      marginTop: '8px',
                      lineHeight: '1.6'
                    }}>
                      {selectedItem.description || 'A delicious treat from SmartBake Hub!'}
                    </p>

                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '10px',
                      marginTop: '15px',
                      marginBottom: '15px'
                    }}>
                      <div style={{
                        padding: '10px',
                        backgroundColor: '#fdf2f5',
                        borderRadius: '10px',
                        border: '1px solid #fce4ec'
                      }}>
                        <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Category</div>
                        <div style={{ fontWeight: '600', color: '#4a1a2a' }}>{selectedItem.category || 'Exclusive'}</div>
                      </div>
                      {selectedItem.flavor && (
                        <div style={{
                          padding: '10px',
                          backgroundColor: '#fdf2f5',
                          borderRadius: '10px',
                          border: '1px solid #fce4ec'
                        }}>
                          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Flavor</div>
                          <div style={{ fontWeight: '600', color: '#4a1a2a' }}>{selectedItem.flavor}</div>
                        </div>
                      )}
                      {selectedItem.servings && (
                        <div style={{
                          padding: '10px',
                          backgroundColor: '#fdf2f5',
                          borderRadius: '10px',
                          border: '1px solid #fce4ec'
                        }}>
                          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Serves</div>
                          <div style={{ fontWeight: '600', color: '#4a1a2a' }}>{selectedItem.servings}</div>
                        </div>
                      )}
                      {selectedItem.eggless !== undefined && (
                        <div style={{
                          padding: '10px',
                          backgroundColor: '#fdf2f5',
                          borderRadius: '10px',
                          border: '1px solid #fce4ec'
                        }}>
                          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Eggless</div>
                          <div style={{ fontWeight: '600', color: selectedItem.eggless ? '#4CAF50' : '#f44336' }}>
                            {selectedItem.eggless ? '✅ Yes' : '❌ No'}
                          </div>
                        </div>
                      )}
                    </div>

                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingTop: '15px',
                      borderTop: '1px solid #fce4ec'
                    }}>
                      <div>
                        <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Price</div>
                        <div>
                          <span style={{
                            fontSize: '28px',
                            fontWeight: 'bold',
                            color: '#d81b60'
                          }}>
                            Rs. {selectedItem.price}
                          </span>
                          {selectedItem.originalPrice && (
                            <span style={{
                              fontSize: '16px',
                              color: '#8a6d5a',
                              textDecoration: 'line-through',
                              marginLeft: '10px'
                            }}>
                              Rs. {selectedItem.originalPrice}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          handleAddToCart(selectedItem);
                          setShowModal(false);
                        }}
                        style={{
                          padding: '12px 30px',
                          backgroundColor: selectedItem.category === 'Exclusive' ? '#FFD700' : '#d81b60',
                          color: selectedItem.category === 'Exclusive' ? '#1a1a2e' : '#fff',
                          border: 'none',
                          borderRadius: '12px',
                          fontSize: '16px',
                          fontWeight: 'bold',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease'
                        }}
                      >
                        🛒 Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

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
            marginBottom: '20px'
          }}>
            <div>
              <div style={{ fontSize: '28px' }}>🔮</div>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Secret Items</div>
              <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Exclusive finds</div>
            </div>
            <div>
              <div style={{ fontSize: '28px' }}>🎁</div>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Mystery Box</div>
              <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Surprise deals</div>
            </div>
            <div>
              <div style={{ fontSize: '28px' }}>🎡</div>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Wheel of Fortune</div>
              <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Spin & win</div>
            </div>
            <div>
              <div style={{ fontSize: '28px' }}>⭐</div>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Daily Special</div>
              <div style={{ fontSize: '11px', color: '#5d3a4a' }}>New every day</div>
            </div>
          </div>
        </>
      )}

      {/* ===== ANIMATIONS ===== */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes confetti {
          0% {
            top: -10px;
            transform: rotate(0deg) scale(1);
            opacity: 1;
          }
          100% {
            top: 110vh;
            transform: rotate(720deg) scale(0);
            opacity: 0;
          }
        }
        @keyframes bounce {
          0%, 100% { transform: translate(-50%, -50%) scale(1); }
          50% { transform: translate(-50%, -50%) scale(1.2); }
        }
      `}</style>

    </div>
  );
}

export default SecretMenu;