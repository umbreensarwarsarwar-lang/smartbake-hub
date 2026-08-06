// frontend/src/components/FloatingCart.jsx

import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

function FloatingCart() {
  const navigate = useNavigate();
  const { getCartCount, cart } = useCart();
  
  // ✅ Use getCartCount() instead of getTotalItems()
  const totalItems = getCartCount ? getCartCount() : 0;
  
  // Calculate total amount
  const totalAmount = cart?.reduce((sum, item) => {
    return sum + (item.price || 0) * (item.quantity || 0);
  }, 0) || 0;

  // Don't show if cart is empty
  if (totalItems === 0) {
    return null;
  }

  return (
    <div
      onClick={() => navigate('/cart')}
      style={{
        position: 'fixed',
        bottom: '30px',
        right: '30px',
        backgroundColor: '#d81b60',
        color: '#ffffff',
        padding: '16px 24px',
        borderRadius: '50px',
        boxShadow: '0 8px 30px rgba(216, 27, 96, 0.3)',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        zIndex: 1000,
        transition: 'all 0.3s ease',
        border: 'none'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'scale(1.05)';
        e.currentTarget.style.boxShadow = '0 12px 40px rgba(216, 27, 96, 0.4)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.boxShadow = '0 8px 30px rgba(216, 27, 96, 0.3)';
      }}
    >
      <span style={{ fontSize: '24px' }}>🛒</span>
      <div>
        <div style={{ fontSize: '14px', fontWeight: '600' }}>
          {totalItems} item{totalItems > 1 ? 's' : ''}
        </div>
        <div style={{ fontSize: '16px', fontWeight: 'bold' }}>
          Rs. {totalAmount.toLocaleString()}
        </div>
      </div>
    </div>
  );
}

export default FloatingCart;