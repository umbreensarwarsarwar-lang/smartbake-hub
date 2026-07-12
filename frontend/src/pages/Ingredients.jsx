import { useNavigate } from 'react-router-dom';

function Ingredients() {
  const navigate = useNavigate();

  const ingredients = [
    { 
      id: 1, 
      name: 'Premium Flour', 
      icon: '🌾', 
      description: 'Finest quality wheat flour, sifted to perfection for light and fluffy cakes.',
      benefit: 'Makes cakes soft and airy'
    },
    { 
      id: 2, 
      name: 'Fresh Eggs', 
      icon: '🥚', 
      description: 'Farm-fresh eggs sourced daily from local farms for rich texture and flavor.',
      benefit: 'Adds richness and structure'
    },
    { 
      id: 3, 
      name: 'Pure Butter', 
      icon: '🧈', 
      description: '100% pure unsalted butter, churned fresh for that perfect creamy taste.',
      benefit: 'Gives cakes a rich, buttery flavor'
    },
    { 
      id: 4, 
      name: 'Real Chocolate', 
      icon: '🍫', 
      description: 'Premium Belgian chocolate, melted to perfection for intense chocolate flavor.',
      benefit: 'Provides deep, rich chocolate taste'
    },
    { 
      id: 5, 
      name: 'Fresh Cream', 
      icon: '🥛', 
      description: 'Thick, fresh dairy cream whipped to silky smooth perfection.',
      benefit: 'Makes cakes creamy and moist'
    },
    { 
      id: 6, 
      name: 'Natural Vanilla', 
      icon: '🌿', 
      description: 'Pure Madagascar vanilla extract for that authentic, natural flavor.',
      benefit: 'Adds natural sweetness and aroma'
    },
    { 
      id: 7, 
      name: 'Fresh Fruits', 
      icon: '🍓', 
      description: 'Seasonal fresh fruits hand-picked for maximum ripeness and flavor.',
      benefit: 'Adds natural sweetness and color'
    },
    { 
      id: 8, 
      name: 'Organic Sugar', 
      icon: '🍬', 
      description: 'Fine organic cane sugar for the perfect balance of sweetness.',
      benefit: 'Balances flavors perfectly'
    },
    { 
      id: 9, 
      name: 'Pure Honey', 
      icon: '🍯', 
      description: '100% natural honey from local beekeepers for natural sweetness.',
      benefit: 'Adds natural sweetness and moisture'
    },
    { 
      id: 10, 
      name: 'Premium Nuts', 
      icon: '🥜', 
      description: 'Carefully selected premium nuts, roasted to perfection.',
      benefit: 'Adds crunch and texture'
    }
  ];

  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '30px 20px',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fdf6f0 0%, #f8e8d8 100%)'
    }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <div style={{ fontSize: '60px', marginBottom: '10px' }}>🌿</div>
        <h1 style={{
          fontSize: '42px',
          color: '#3E1F0B',
          marginBottom: '10px',
          fontWeight: 'bold'
        }}>
          Our Fresh Ingredients
        </h1>
        <p style={{
          color: '#8A6D5A',
          fontSize: '18px',
          maxWidth: '600px',
          margin: '0 auto'
        }}>
          We believe in using only the finest, freshest ingredients to create cakes that delight and inspire.
        </p>
      </div>

      {/* Stats Banner */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        backgroundColor: '#ffffff',
        padding: '30px',
        borderRadius: '16px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
        marginBottom: '40px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#6B2E2E' }}>100%</div>
          <div style={{ fontSize: '14px', color: '#8A6D5A' }}>Natural Ingredients</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#6B2E2E' }}>0%</div>
          <div style={{ fontSize: '14px', color: '#8A6D5A' }}>Artificial Flavors</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#6B2E2E' }}>🥇</div>
          <div style={{ fontSize: '14px', color: '#8A6D5A' }}>Premium Quality</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#6B2E2E' }}>🌱</div>
          <div style={{ fontSize: '14px', color: '#8A6D5A' }}>Sustainably Sourced</div>
        </div>
      </div>

      {/* Ingredients Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '25px'
      }}>
        {ingredients.map((item) => (
          <div
            key={item.id}
            style={{
              backgroundColor: '#ffffff',
              padding: '25px',
              borderRadius: '16px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
              transition: 'all 0.3s ease',
              border: '1px solid rgba(212, 163, 115, 0.15)',
              cursor: 'default'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-8px)';
              e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.05)';
            }}
          >
            <div style={{
              fontSize: '48px',
              marginBottom: '10px',
              display: 'block'
            }}>
              {item.icon}
            </div>
            <h3 style={{
              fontSize: '20px',
              color: '#3E1F0B',
              marginBottom: '8px',
              fontWeight: 'bold'
            }}>
              {item.name}
            </h3>
            <p style={{
              fontSize: '14px',
              color: '#8A6D5A',
              lineHeight: '1.6',
              marginBottom: '12px'
            }}>
              {item.description}
            </p>
            <div style={{
              display: 'inline-block',
              backgroundColor: '#fdf6f0',
              padding: '4px 14px',
              borderRadius: '20px',
              fontSize: '12px',
              color: '#6B2E2E',
              fontWeight: '600',
              border: '1px solid #d4a373'
            }}>
              ✅ {item.benefit}
            </div>
          </div>
        ))}
      </div>

      {/* CTA Section */}
      <div style={{
        marginTop: '40px',
        padding: '40px',
        backgroundColor: '#6B2E2E',
        borderRadius: '16px',
        textAlign: 'center',
        color: '#fff'
      }}>
        <h2 style={{
          fontSize: '28px',
          marginBottom: '10px'
        }}>
          🍰 Taste the Difference
        </h2>
        <p style={{
          fontSize: '16px',
          opacity: 0.9,
          maxWidth: '500px',
          margin: '0 auto 20px'
        }}>
          Our commitment to quality ingredients makes every cake extraordinary.
        </p>
        <button
          onClick={() => navigate('/customize')}
          style={{
            backgroundColor: '#f5cba7',
            color: '#5a2d1a',
            padding: '14px 40px',
            border: 'none',
            borderRadius: '30px',
            fontSize: '16px',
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
          Order Your Cake Now 🎂
        </button>
      </div>
    </div>
  );
}

export default Ingredients;