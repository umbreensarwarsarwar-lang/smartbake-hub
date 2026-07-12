import { useState } from 'react';

function Recommendations() {
  // ===== ALL YOUR CAKES WITH CORRECT IMAGE PATHS =====
  const allCakes = [
    // ===== BIRTHDAY CAKES (8) =====
    { 
      id: 1, name: 'Chocolate Dream', category: 'birthday', price: 1500, flavor: 'Chocolate', rating: 4.8, 
      image: '/images/cakes/birthday-chocolate.jpg', popularity: 95,
      description: 'Rich chocolate cake with ganache filling', servings: '6-8 people', tags: ['best seller'] },
    { 
      id: 2, name: 'Vanilla Bliss', category: 'birthday', price: 1200, flavor: 'Vanilla', rating: 4.5, 
      image: '/images/cakes/birthday-vanilla.jpg', popularity: 80,
      description: 'Classic vanilla cake with buttercream frosting', servings: '4-6 people', tags: ['classic'] },
    { 
      id: 3, name: 'Strawberry Heaven', category: 'birthday', price: 1800, flavor: 'Strawberry', rating: 4.9, 
      image: '/images/cakes/birthday-strawberry.jpg', popularity: 90,
      description: 'Fresh strawberry cake with cream cheese frosting', servings: '6-8 people', tags: ['popular'] },
    { 
      id: 4, name: 'Rainbow Magic', category: 'birthday', price: 2000, flavor: 'Vanilla', rating: 4.7, 
      image: '/images/cakes/birthday-rainbow.jpg', popularity: 85,
      description: 'Colorful rainbow layers with vanilla buttercream', servings: '8-10 people', tags: ['colorful'] },
    { 
      id: 5, name: 'Caramel Crunch', category: 'birthday', price: 1900, flavor: 'Vanilla', rating: 4.6, 
      image: '/images/cakes/birthday-caramel.jpg', popularity: 78,
      description: 'Vanilla cake with caramel sauce and crunch', servings: '6-8 people', tags: ['crunchy'] },
    { 
      id: 6, name: 'Mango Tango', category: 'birthday', price: 2100, flavor: 'Vanilla', rating: 4.5, 
      image: '/images/cakes/birthday-mango.jpg', popularity: 72,
      description: 'Mango infused cake with cream cheese', servings: '6-8 people', tags: ['fruity'] },
    { 
      id: 7, name: 'Cookies & Cream', category: 'birthday', price: 1700, flavor: 'Vanilla', rating: 4.8, 
      image: '/images/cakes/birthday-cookies.jpg', popularity: 88,
      description: 'Vanilla cake with crushed Oreo cookies', servings: '6-8 people', tags: ['cookies'] },
    { 
      id: 8, name: 'Fruit Garden', category: 'birthday', price: 2200, flavor: 'Vanilla', rating: 4.4, 
      image: '/images/cakes/birthday-fruit.jpg', popularity: 70,
      description: 'Fresh fruit cake with seasonal berries', servings: '8-10 people', tags: ['fruity'] },

    // ===== WEDDING CAKES (5) =====
    { 
      id: 9, name: 'Chocolate Romance', category: 'wedding', price: 3200, flavor: 'Chocolate', rating: 4.8, 
      image: '/images/cakes/wedding-chocolate.jpg', popularity: 85,
      description: 'Decadent chocolate cake with chocolate fudge', servings: '10-15 people', tags: ['chocolate'] },
    { 
      id: 10, name: 'Golden Dream', category: 'wedding', price: 3800, flavor: 'Vanilla', rating: 4.9, 
      image: '/images/cakes/wedding-gold.jpg', popularity: 90,
      description: 'Luxurious gold leaf wedding cake', servings: '12-20 people', tags: ['premium'] },
    { 
      id: 11, name: 'Pearl Elegance', category: 'wedding', price: 3600, flavor: 'Red Velvet', rating: 4.8, 
      image: '/images/cakes/wedding-pearl.jpg', popularity: 87,
      description: 'Elegant pearl-themed red velvet cake', servings: '10-16 people', tags: ['elegant'] },
    { 
      id: 12, name: 'Red Velvet Royal', category: 'wedding', price: 2800, flavor: 'Red Velvet', rating: 4.9, 
      image: '/images/cakes/wedding-red-velvet.jpg', popularity: 88,
      description: 'Royal red velvet cake with cream cheese', servings: '8-12 people', tags: ['royal'] },
    { 
      id: 13, name: 'Rose Garden', category: 'wedding', price: 3500, flavor: 'Strawberry', rating: 4.7, 
      image: '/images/cakes/wedding-rose.jpg', popularity: 82,
      description: 'Rose-themed cake with strawberry filling', servings: '12-18 people', tags: ['romantic'] },

    // ===== ANNIVERSARY CAKES (6) =====
    { 
      id: 14, name: 'Fruit Symphony', category: 'anniversary', price: 2700, flavor: 'Vanilla', rating: 4.6, 
      image: '/images/cakes/anniversary-fruit.jpg', popularity: 78,
      description: 'Fresh fruit cake with mixed berries', servings: '8-12 people', tags: ['fruity'] },
    { 
      id: 15, name: 'Passionate Red', category: 'anniversary', price: 2400, flavor: 'Red Velvet', rating: 4.8, 
      image: '/images/cakes/anniversary-red.png', popularity: 85,
      description: 'Bold red velvet cake with passion fruit', servings: '6-10 people', tags: ['romantic'] },
    { 
      id: 16, name: 'Strawberry Romance', category: 'anniversary', price: 2500, flavor: 'Strawberry', rating: 4.9, 
      image: '/images/cakes/anniversary-strawberry.jpg', popularity: 88,
      description: 'Fresh strawberry cake with champagne cream', servings: '6-10 people', tags: ['popular'] },
    { 
      id: 17, name: 'Vanilla Dream', category: 'anniversary', price: 2000, flavor: 'Vanilla', rating: 4.4, 
      image: '/images/cakes/anniversary-vanilla.png', popularity: 75,
      description: 'Classic vanilla cake with buttercream', servings: '4-8 people', tags: ['classic'] },
    { 
      id: 18, name: 'Velvet Affair', category: 'anniversary', price: 2600, flavor: 'Red Velvet', rating: 4.7, 
      image: '/images/cakes/anniversary-velvet.jpg', popularity: 80,
      description: 'Elegant red velvet cake with mascarpone', servings: '6-10 people', tags: ['elegant'] },
    { 
      id: 19, name: 'Anniversary Special', category: 'anniversary', price: 2300, flavor: 'Chocolate', rating: 4.6, 
      image: '/images/cakes/anniversary-cake.png', popularity: 76,
      description: 'Special anniversary cake with chocolate ganache', servings: '6-10 people', tags: ['special'] },
  ];

  // ===== STATE =====
  const [eventType, setEventType] = useState('birthday');
  const [budget, setBudget] = useState(2500);
  const [favoriteFlavor, setFavoriteFlavor] = useState('Chocolate');
  const [servings, setServings] = useState(6);
  const [selectedCake, setSelectedCake] = useState(null);

  // ===== RECOMMENDATION ENGINE =====
  const getRecommendations = () => {
    let results = [...allCakes];
    results = results.filter(cake => cake.category === eventType);
    results = results.filter(cake => cake.price <= budget);
    results = results.filter(cake => {
      const min = parseInt(cake.servings.split('-')[0]);
      return min <= servings;
    });

    const scored = results.map(cake => {
      let score = 0;
      if (cake.category === eventType) score += 30;
      const budgetRatio = cake.price / budget;
      if (budgetRatio <= 0.7) score += 25;
      else if (budgetRatio <= 0.9) score += 20;
      else if (budgetRatio <= 1) score += 15;
      if (cake.flavor === favoriteFlavor) score += 20;
      score += (cake.rating / 5) * 15;
      score += (cake.popularity / 100) * 10;
      return { ...cake, score: Math.round(score) };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored;
  };

  const recommendations = getRecommendations();

  // ===== MODAL =====
  const CakeModal = ({ cake, onClose }) => {
    if (!cake) return null;
    return (
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.6)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1000, padding: '20px'
      }} onClick={onClose}>
        <div style={{
          backgroundColor: '#ffffff', borderRadius: '24px',
          maxWidth: '500px', width: '100%', padding: '35px',
          boxShadow: '0 30px 80px rgba(0,0,0,0.3)',
          position: 'relative'
        }} onClick={(e) => e.stopPropagation()}>
          <button onClick={onClose} style={{
            position: 'absolute', top: '15px', right: '20px',
            fontSize: '24px', background: 'none', border: 'none',
            cursor: 'pointer', color: '#8A6D5A'
          }}>✕</button>

          <div style={{ textAlign: 'center' }}>
            <img 
              src={cake.image} 
              alt={cake.name}
              style={{
                width: '200px', height: '200px', objectFit: 'cover',
                borderRadius: '50%', boxShadow: '0 8px 30px rgba(0,0,0,0.15)',
                border: '4px solid #ffffff'
              }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://via.placeholder.com/200x200/ffd4d4/5a2d1a?text=' + cake.name;
              }}
            />
            <h2 style={{ fontSize: '28px', color: '#3E1F0B', marginTop: '15px' }}>{cake.name}</h2>
            <p style={{ color: '#8A6D5A', marginBottom: '15px' }}>{cake.description}</p>

            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
              gap: '10px', marginBottom: '20px',
              backgroundColor: '#fdf6f0', borderRadius: '12px', padding: '15px'
            }}>
              <div><div style={{ fontSize: '12px', color: '#8A6D5A' }}>Flavor</div>
                <div style={{ fontWeight: 'bold', color: '#3E1F0B' }}>{cake.flavor}</div></div>
              <div><div style={{ fontSize: '12px', color: '#8A6D5A' }}>Rating</div>
                <div style={{ fontWeight: 'bold', color: '#3E1F0B' }}>⭐ {cake.rating}</div></div>
              <div><div style={{ fontSize: '12px', color: '#8A6D5A' }}>Servings</div>
                <div style={{ fontWeight: 'bold', color: '#3E1F0B' }}>{cake.servings}</div></div>
            </div>

            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#6B2E2E', marginBottom: '20px' }}>
              Rs. {cake.price}
            </div>

            <button
              style={{
                width: '100%', padding: '14px',
                backgroundColor: '#6B2E2E', color: '#ffffff',
                border: 'none', borderRadius: '12px', fontSize: '18px',
                fontWeight: 'bold', cursor: 'pointer'
              }}
              onMouseEnter={(e) => { e.target.style.backgroundColor = '#4a2018'; e.target.style.transform = 'scale(1.02)'; }}
              onMouseLeave={(e) => { e.target.style.backgroundColor = '#6B2E2E'; e.target.style.transform = 'scale(1)'; }}
              onClick={() => {
                alert(`🎉 "${cake.name}" added to cart!\n\nPrice: Rs. ${cake.price}\nFlavor: ${cake.flavor}\n⭐ Rating: ${cake.rating}`);
                onClose();
              }}
            >
              🛒 Add to Cart
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ===== EVENT LABELS =====
  const eventLabels = { birthday: '🎈 Birthday', wedding: '💍 Wedding', anniversary: '💕 Anniversary' };
  const inputStyle = {
    width: '100%', padding: '10px', borderRadius: '10px',
    border: '2px solid #e0d6ce', fontSize: '14px',
    backgroundColor: '#faf8f6', outline: 'none', cursor: 'pointer'
  };

  return (
    <div style={{
      maxWidth: '1200px', margin: '0 auto', padding: '30px 20px',
      minHeight: '100vh', background: 'linear-gradient(135deg, #fdf6f0 0%, #f8e8d8 100%)'
    }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <div style={{ fontSize: '48px', animation: 'float 3s ease-in-out infinite' }}>🤖</div>
        <h1 style={{ fontSize: '42px', color: '#3E1F0B', marginBottom: '5px', fontWeight: 'bold' }}>
          AI Cake Recommendations
        </h1>
        <p style={{ color: '#8A6D5A', fontSize: '18px' }}>
          Our AI analyzes your preferences and finds the perfect cake from {allCakes.length}+ options
        </p>
      </div>

      {/* Filters */}
      <div style={{
        backgroundColor: '#ffffff', padding: '25px', borderRadius: '20px',
        boxShadow: '0 8px 40px rgba(0,0,0,0.08)', marginBottom: '30px'
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
          <div>
            <label style={{ fontWeight: '600', fontSize: '14px', color: '#3E1F0B' }}>🎂 Event</label>
            <select value={eventType} onChange={(e) => setEventType(e.target.value)} style={inputStyle}>
              <option value="birthday">🎈 Birthday ({allCakes.filter(c => c.category === 'birthday').length})</option>
              <option value="wedding">💍 Wedding ({allCakes.filter(c => c.category === 'wedding').length})</option>
              <option value="anniversary">💕 Anniversary ({allCakes.filter(c => c.category === 'anniversary').length})</option>
            </select>
          </div>
          <div>
            <label style={{ fontWeight: '600', fontSize: '14px', color: '#3E1F0B' }}>💰 Budget: Rs. {budget}</label>
            <input type="range" min="500" max="4000" step="100" value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#6B2E2E', cursor: 'pointer' }} />
          </div>
          <div>
            <label style={{ fontWeight: '600', fontSize: '14px', color: '#3E1F0B' }}>🧁 Flavor</label>
            <select value={favoriteFlavor} onChange={(e) => setFavoriteFlavor(e.target.value)} style={inputStyle}>
              <option value="Chocolate">🍫 Chocolate</option>
              <option value="Vanilla">🍰 Vanilla</option>
              <option value="Strawberry">🍓 Strawberry</option>
              <option value="Red Velvet">❤️ Red Velvet</option>
            </select>
          </div>
          <div>
            <label style={{ fontWeight: '600', fontSize: '14px', color: '#3E1F0B' }}>👥 Servings: {servings}</label>
            <input type="range" min="4" max="20" step="2" value={servings}
              onChange={(e) => setServings(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#6B2E2E', cursor: 'pointer' }} />
          </div>
        </div>
        <div style={{ textAlign: 'center', marginTop: '15px', fontSize: '14px', color: '#8A6D5A' }}>
          {recommendations.length} cakes found for your {eventLabels[eventType]} event
        </div>
      </div>

      {/* Recommendations Grid */}
      {recommendations.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '25px' }}>
          {recommendations.map((cake) => (
            <div key={cake.id} style={{
              backgroundColor: '#ffffff', borderRadius: '16px', overflow: 'hidden',
              boxShadow: '0 4px 20px rgba(0,0,0,0.06)', transition: 'all 0.4s ease',
              cursor: 'pointer', position: 'relative', border: '1px solid rgba(212, 163, 115, 0.15)'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-10px)'; e.currentTarget.style.boxShadow = '0 20px 60px rgba(0,0,0,0.12)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.06)'; }}
            onClick={() => setSelectedCake(cake)}>
              <div style={{
                position: 'absolute', top: '15px', right: '15px',
                backgroundColor: '#6B2E2E', color: '#ffffff',
                padding: '6px 16px', borderRadius: '20px', fontSize: '13px',
                fontWeight: 'bold', zIndex: 2
              }}>{cake.score}% Match</div>

              <div style={{
                position: 'absolute', top: '15px', left: '15px',
                backgroundColor: 'rgba(255,255,255,0.9)', color: '#6B2E2E',
                padding: '4px 12px', borderRadius: '15px', fontSize: '11px',
                fontWeight: '600', zIndex: 2
              }}>{cake.category === 'birthday' ? '🎂' : cake.category === 'wedding' ? '💍' : '💕'}</div>

              <div style={{ height: '220px', overflow: 'hidden', backgroundColor: '#fdf6f0' }}>
                <img src={cake.image} alt={cake.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
                  onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                  onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                  onError={(e) => { e.target.onerror = null; e.target.src = 'https://via.placeholder.com/300x220/ffd4d4/5a2d1a?text=' + cake.name; }} />
              </div>

              <div style={{ padding: '20px' }}>
                <h3 style={{ fontSize: '20px', color: '#3E1F0B', marginBottom: '4px' }}>{cake.name}</h3>
                <p style={{ fontSize: '13px', color: '#8A6D5A', marginBottom: '10px' }}>{cake.description}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
                  {cake.tags.slice(0, 3).map(tag => (
                    <span key={tag} style={{
                      backgroundColor: '#fdf6f0', padding: '2px 10px', borderRadius: '12px',
                      fontSize: '10px', color: '#8A6D5A', border: '1px solid #f0ebe6'
                    }}># {tag}</span>
                  ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid #f0ebe6' }}>
                  <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#6B2E2E' }}>Rs. {cake.price}</span>
                  <span style={{ fontSize: '14px', color: '#8A6D5A', display: 'flex', alignItems: 'center', gap: '4px' }}>⭐ {cake.rating}</span>
                </div>
                <button
                  style={{
                    width: '100%', padding: '12px', marginTop: '12px',
                    backgroundColor: '#6B2E2E', color: '#ffffff',
                    border: 'none', borderRadius: '12px', fontSize: '15px',
                    fontWeight: '600', cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#4a2018'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = '#6B2E2E'}
                  onClick={(e) => { e.stopPropagation(); setSelectedCake(cake); }}>
                  👁️ View Cake
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '60px 20px', backgroundColor: '#ffffff', borderRadius: '16px' }}>
          <div style={{ fontSize: '60px' }}>🔍</div>
          <h3 style={{ color: '#3E1F0B', marginTop: '10px' }}>No Cakes Found</h3>
          <p style={{ color: '#8A6D5A' }}>Try adjusting your budget or selecting a different flavor</p>
          <button onClick={() => { setBudget(2500); setFavoriteFlavor('Chocolate'); setEventType('birthday'); setServings(6); }}
            style={{ padding: '12px 30px', backgroundColor: '#6B2E2E', color: '#ffffff', border: 'none', borderRadius: '30px', fontSize: '16px', cursor: 'pointer', marginTop: '15px' }}>
            🔄 Reset Filters
          </button>
        </div>
      )}

      {selectedCake && <CakeModal cake={selectedCake} onClose={() => setSelectedCake(null)} />}

      {/* How AI Works */}
      <div style={{ marginTop: '40px', padding: '30px', backgroundColor: '#6B2E2E', borderRadius: '20px', color: '#ffffff', textAlign: 'center' }}>
        <h3 style={{ fontSize: '24px', marginBottom: '15px' }}>🧠 How Our AI Recommendation Works</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px', maxWidth: '900px', margin: '0 auto' }}>
          <div><div style={{ fontSize: '32px' }}>🎯</div><div style={{ fontWeight: 'bold' }}>Event Matching</div><div style={{ fontSize: '12px', opacity: 0.8 }}>Cakes for your occasion</div></div>
          <div><div style={{ fontSize: '32px' }}>💰</div><div style={{ fontWeight: 'bold' }}>Budget Optimization</div><div style={{ fontSize: '12px', opacity: 0.8 }}>Best within budget</div></div>
          <div><div style={{ fontSize: '32px' }}>⭐</div><div style={{ fontWeight: 'bold' }}>Quality Rating</div><div style={{ fontSize: '12px', opacity: 0.8 }}>Highest rated first</div></div>
          <div><div style={{ fontSize: '32px' }}>📊</div><div style={{ fontWeight: 'bold' }}>Popularity Score</div><div style={{ fontSize: '12px', opacity: 0.8 }}>Customer favorites</div></div>
        </div>
      </div>

      <style>{`
        @keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-10px); } }
        @keyframes modalIn { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
      `}</style>
    </div>
  );
}

export default Recommendations;