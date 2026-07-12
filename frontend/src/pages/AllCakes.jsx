import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function AllCakes() {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Complete Cake Database
  const allCakes = [
    // Birthday Cakes
    { id: 1, name: 'Chocolate Dream', category: 'birthday', price: 1500, rating: 4.8, image: '/images/cakes/birthday-chocolate.jpg', description: 'Rich chocolate cake with ganache', flavor: 'Chocolate' },
    { id: 2, name: 'Vanilla Bliss', category: 'birthday', price: 1200, rating: 4.5, image: '/images/cakes/birthday-vanilla.jpg', description: 'Classic vanilla with buttercream', flavor: 'Vanilla' },
    { id: 3, name: 'Strawberry Heaven', category: 'birthday', price: 1800, rating: 4.9, image: '/images/cakes/birthday-strawberry.jpg', description: 'Fresh strawberry with cream cheese', flavor: 'Strawberry' },
    { id: 4, name: 'Rainbow Magic', category: 'birthday', price: 2000, rating: 4.7, image: '/images/cakes/birthday-rainbow.jpg', description: 'Colorful rainbow layers', flavor: 'Vanilla' },
    { id: 5, name: 'Caramel Crunch', category: 'birthday', price: 1900, rating: 4.6, image: '/images/cakes/birthday-caramel.jpg', description: 'Caramel with crunch', flavor: 'Vanilla' },
    { id: 6, name: 'Mango Tango', category: 'birthday', price: 2100, rating: 4.5, image: '/images/cakes/birthday-mango.jpg', description: 'Mango infused with cream', flavor: 'Vanilla' },
    { id: 7, name: 'Cookies & Cream', category: 'birthday', price: 1700, rating: 4.8, image: '/images/cakes/birthday-cookies.jpg', description: 'Oreo cookies & cream', flavor: 'Vanilla' },
    { id: 8, name: 'Fruit Garden', category: 'birthday', price: 2200, rating: 4.4, image: '/images/cakes/birthday-fruit.jpg', description: 'Fresh fruit with berries', flavor: 'Vanilla' },

    // Wedding Cakes
    { id: 9, name: 'Chocolate Romance', category: 'wedding', price: 2400, rating: 4.8, image: '/images/cakes/wedding-chocolate.jpg', description: 'Decadent chocolate fudge', flavor: 'Chocolate' },
    { id: 10, name: 'Golden Dream', category: 'wedding', price: 3000, rating: 4.9, image: '/images/cakes/wedding-gold.jpg', description: 'Luxurious gold leaf', flavor: 'Vanilla' },
    { id: 11, name: 'Pearl Elegance', category: 'wedding', price: 2800, rating: 4.8, image: '/images/cakes/wedding-pearl.jpg', description: 'Elegant pearl-themed', flavor: 'Red Velvet' },
    { id: 12, name: 'Red Velvet Royal', category: 'wedding', price: 2200, rating: 4.9, image: '/images/cakes/wedding-red-velvet.jpg', description: 'Royal red velvet', flavor: 'Red Velvet' },
    { id: 13, name: 'Rose Garden', category: 'wedding', price: 2600, rating: 4.7, image: '/images/cakes/wedding-rose.jpg', description: 'Rose-themed with strawberry', flavor: 'Strawberry' },

    // Anniversary Cakes
    { id: 14, name: 'Fruit Symphony', category: 'anniversary', price: 2700, rating: 4.6, image: '/images/cakes/anniversary-fruit.jpg', description: 'Mixed berries & flowers', flavor: 'Vanilla' },
    { id: 15, name: 'Passionate Red', category: 'anniversary', price: 2400, rating: 4.8, image: '/images/cakes/anniversary-red.png', description: 'Bold red velvet', flavor: 'Red Velvet' },
    { id: 16, name: 'Strawberry Romance', category: 'anniversary', price: 2500, rating: 4.9, image: '/images/cakes/anniversary-strawberry.jpg', description: 'Champagne & strawberries', flavor: 'Strawberry' },
    { id: 17, name: 'Velvet Affair', category: 'anniversary', price: 2600, rating: 4.7, image: '/images/cakes/anniversary-velvet.jpg', description: 'Elegant mascarpone', flavor: 'Red Velvet' },
    { id: 18, name: 'Anniversary Special', category: 'anniversary', price: 2300, rating: 4.6, image: '/images/cakes/anniversary-cake.png', description: 'Chocolate ganache special', flavor: 'Chocolate' },
  ];

  const categories = [
    { id: 'all', label: 'All Cakes', icon: '🎂' },
    { id: 'birthday', label: 'Birthday', icon: '🎈' },
    { id: 'wedding', label: 'Wedding', icon: '💍' },
    { id: 'anniversary', label: 'Anniversary', icon: '💕' },
  ];

  const filteredCakes = selectedCategory === 'all' 
    ? allCakes 
    : allCakes.filter(cake => cake.category === selectedCategory);

  const getCategoryCount = (catId) => {
    if (catId === 'all') return allCakes.length;
    return allCakes.filter(cake => cake.category === catId).length;
  };

  // ===== HANDLE ADD TO CART =====
  const handleAddToCart = (cake) => {
    const customization = {
      size: '2lb',
      flavor: cake.flavor || 'Chocolate',
      message: '',
      toppings: []
    };
    addToCart(cake, customization);
    alert(`🎉 "${cake.name}" added to cart!`);
  };

  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '30px 20px',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fdf6f0 0%, #f8e8d8 100%)'
    }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1 style={{
          fontSize: '42px',
          color: '#3E1F0B',
          marginBottom: '5px',
          fontWeight: 'bold'
        }}>
          🍰 Our Cake Collection
        </h1>
        <p style={{
          color: '#8A6D5A',
          fontSize: '18px'
        }}>
          Explore our wide range of delicious cakes for every occasion
        </p>
      </div>

      {/* Category Filters */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: '12px',
        flexWrap: 'wrap',
        marginBottom: '30px'
      }}>
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            style={{
              padding: '12px 28px',
              backgroundColor: selectedCategory === cat.id ? '#6B2E2E' : '#ffffff',
              color: selectedCategory === cat.id ? '#ffffff' : '#3E1F0B',
              border: selectedCategory === cat.id ? 'none' : '2px solid #e0d6ce',
              borderRadius: '30px',
              fontSize: '16px',
              fontWeight: selectedCategory === cat.id ? '700' : '500',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: selectedCategory === cat.id ? '0 4px 15px rgba(107,46,46,0.3)' : 'none'
            }}
          >
            {cat.icon} {cat.label} ({getCategoryCount(cat.id)})
          </button>
        ))}
      </div>

      {/* Cake Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '25px'
      }}>
        {filteredCakes.map((cake) => (
          <div
            key={cake.id}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              overflow: 'hidden',
              boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
              transition: 'all 0.4s ease',
              cursor: 'pointer',
              border: '1px solid rgba(212, 163, 115, 0.15)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-8px)';
              e.currentTarget.style.boxShadow = '0 16px 50px rgba(0,0,0,0.12)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.06)';
            }}
          >
            <div
              style={{
                height: '200px',
                overflow: 'hidden',
                backgroundColor: '#fdf6f0'
              }}
              onClick={() => navigate('/customize')}
            >
              <img
                src={cake.image}
                alt={cake.name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transition: 'transform 0.4s ease'
                }}
                onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://via.placeholder.com/300x200/ffd4d4/5a2d1a?text=' + cake.name;
                }}
              />
            </div>

            <div style={{ padding: '18px' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '5px'
              }}>
                <h3 style={{
                  fontSize: '18px',
                  color: '#3E1F0B',
                  margin: 0,
                  fontWeight: 'bold'
                }}>
                  {cake.name}
                </h3>
                <span style={{
                  fontSize: '14px',
                  color: '#8A6D5A'
                }}>
                  ⭐ {cake.rating}
                </span>
              </div>
              <p style={{
                fontSize: '13px',
                color: '#8A6D5A',
                marginBottom: '10px'
              }}>
                {cake.description}
              </p>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '12px'
              }}>
                <span style={{
                  fontSize: '20px',
                  fontWeight: 'bold',
                  color: '#6B2E2E'
                }}>
                  Rs. {cake.price}
                </span>
                <span style={{
                  fontSize: '12px',
                  backgroundColor: '#fdf6f0',
                  padding: '3px 12px',
                  borderRadius: '12px',
                  color: '#8A6D5A',
                  border: '1px solid #e0d6ce'
                }}>
                  {cake.category}
                </span>
              </div>

              {/* Add to Cart Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleAddToCart(cake);
                }}
                style={{
                  width: '100%',
                  padding: '10px',
                  backgroundColor: '#6B2E2E',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  marginTop: '5px'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = '#4a2018';
                  e.target.style.transform = 'scale(1.02)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = '#6B2E2E';
                  e.target.style.transform = 'scale(1)';
                }}
              >
                🛒 Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredCakes.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '60px',
          backgroundColor: '#ffffff',
          borderRadius: '16px'
        }}>
          <div style={{ fontSize: '60px' }}>🔍</div>
          <h3 style={{ color: '#3E1F0B' }}>No Cakes Found</h3>
          <p style={{ color: '#8A6D5A' }}>Try selecting a different category</p>
        </div>
      )}
    </div>
  );
}

export default AllCakes;