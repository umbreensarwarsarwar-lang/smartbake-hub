// frontend/src/pages/OrderFailed.jsx

import { Link } from 'react-router-dom';

function OrderFailed() {
  return (
    <div style={{
      maxWidth: '500px',
      margin: '80px auto',
      padding: '40px 20px',
      textAlign: 'center',
      backgroundColor: '#ffffff',
      borderRadius: '20px',
      boxShadow: '0 8px 40px rgba(0,0,0,0.08)',
      border: '1px solid #fce4ec'
    }}>
      <div style={{ fontSize: '80px', marginBottom: '15px' }}>😔</div>
      <h1 style={{ color: '#c62828', marginBottom: '8px' }}>Payment Failed</h1>
      <p style={{ color: '#5d3a4a', marginBottom: '5px' }}>
        Something went wrong with your payment.
      </p>
      <p style={{ color: '#5d3a4a', fontSize: '14px', marginBottom: '20px' }}>
        Please try again or use Cash on Delivery.
      </p>

      <div style={{
        display: 'flex',
        gap: '12px',
        justifyContent: 'center',
        flexWrap: 'wrap'
      }}>
        <Link
          to="/checkout"
          style={{
            padding: '12px 30px',
            backgroundColor: '#d81b60',
            color: '#fff',
            border: 'none',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer',
            textDecoration: 'none',
            boxShadow: '0 4px 20px rgba(216,27,96,0.25)',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#ad1457';
            e.target.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = '#d81b60';
            e.target.style.transform = 'translateY(0)';
          }}
        >
          🔄 Try Again
        </Link>
        <Link
          to="/products"
          style={{
            padding: '12px 30px',
            backgroundColor: 'transparent',
            color: '#d81b60',
            border: '2px solid #d81b60',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer',
            textDecoration: 'none',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#fdf2f5';
            e.target.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = 'transparent';
            e.target.style.transform = 'translateY(0)';
          }}
        >
          🛒 Continue Shopping
        </Link>
      </div>
    </div>
  );
}

export default OrderFailed;