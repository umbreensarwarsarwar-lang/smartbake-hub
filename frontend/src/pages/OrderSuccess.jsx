// frontend/src/pages/OrderSuccess.jsx

import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import API from '../services/api';

function OrderSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const sessionId = searchParams.get('session_id');
  
  const [loading, setLoading] = useState(true);
  const [paymentStatus, setPaymentStatus] = useState('');
  const [orderDetails, setOrderDetails] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const verifyPayment = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      if (!sessionId) {
        setLoading(false);
        setPaymentStatus('No payment session found');
        return;
      }

      try {
        const response = await API.get(`/payments/verify/${sessionId}`);
        console.log('✅ Payment verified:', response.data);
        
        setPaymentStatus(response.data.paymentStatus || 'success');
        setOrderDetails({
          amount: response.data.amountTotal ? response.data.amountTotal / 100 : 0,
          customerEmail: response.data.customerEmail || 'N/A',
          status: response.data.paymentStatus || 'success'
        });
        setLoading(false);

      } catch (error) {
        console.error('❌ Payment verification failed:', error);
        setError(error.response?.data?.message || 'Payment verification failed');
        setPaymentStatus('failed');
        setLoading(false);
      }
    };

    verifyPayment();
  }, [sessionId, navigate]);

  if (loading) {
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
        <div style={{
          width: '60px',
          height: '60px',
          margin: '0 auto 20px',
          border: '4px solid #fce4ec',
          borderTop: '4px solid #d81b60',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
        <h2 style={{ color: '#4a1a2a' }}>Verifying Payment...</h2>
        <p style={{ color: '#5d3a4a' }}>Please wait while we confirm your payment.</p>
      </div>
    );
  }

  if (paymentStatus === 'failed' || error) {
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
          {error || 'Please try again or use Cash on Delivery.'}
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
              boxShadow: '0 4px 20px rgba(216,27,96,0.25)'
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
              border: '1px solid #d81b60',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: 'pointer',
              textDecoration: 'none'
            }}
          >
            🛒 Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      maxWidth: '600px',
      margin: '60px auto',
      padding: '40px 30px',
      textAlign: 'center',
      backgroundColor: '#ffffff',
      borderRadius: '20px',
      boxShadow: '0 8px 40px rgba(0,0,0,0.08)',
      border: '1px solid #fce4ec'
    }}>
      <div style={{
        width: '100px',
        height: '100px',
        margin: '0 auto 20px',
        background: 'linear-gradient(135deg, #4CAF50, #66BB6A)',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '50px',
        boxShadow: '0 8px 30px rgba(76, 175, 80, 0.3)'
      }}>
        ✅
      </div>

      <h1 style={{
        fontSize: '32px',
        color: '#4a1a2a',
        fontWeight: 'bold',
        marginBottom: '8px'
      }}>
        🎉 Payment Successful!
      </h1>
      
      <p style={{
        fontSize: '16px',
        color: '#5d3a4a',
        marginBottom: '8px'
      }}>
        Your payment has been confirmed successfully.
      </p>
      
      <p style={{
        fontSize: '14px',
        color: '#9A8A84',
        marginBottom: '25px'
      }}>
        We'll send you a confirmation email shortly.
      </p>

      <div style={{
        backgroundColor: '#fdf2f5',
        borderRadius: '12px',
        padding: '20px',
        marginBottom: '25px',
        border: '1px solid #fce4ec',
        textAlign: 'left'
      }}>
        <h4 style={{
          fontSize: '14px',
          color: '#4a1a2a',
          marginBottom: '12px',
          fontWeight: '600'
        }}>
          📋 Order Details
        </h4>
        
        {orderDetails && (
          <>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '6px 0',
              borderBottom: '1px solid #fce4ec'
            }}>
              <span style={{ color: '#5d3a4a' }}>Payment Status</span>
              <span style={{
                fontWeight: '600',
                color: '#4CAF50'
              }}>
                ✅ {orderDetails.status || 'Paid'}
              </span>
            </div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '6px 0',
              borderBottom: '1px solid #fce4ec'
            }}>
              <span style={{ color: '#5d3a4a' }}>Amount Paid</span>
              <span style={{
                fontWeight: 'bold',
                color: '#d81b60'
              }}>
                Rs. {orderDetails.amount ? orderDetails.amount.toLocaleString() : '0'}
              </span>
            </div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '6px 0'
            }}>
              <span style={{ color: '#5d3a4a' }}>Customer Email</span>
              <span style={{
                fontWeight: '500',
                color: '#4a1a2a'
              }}>
                {orderDetails.customerEmail}
              </span>
            </div>
          </>
        )}

        {sessionId && (
          <div style={{
            marginTop: '10px',
            padding: '8px',
            backgroundColor: '#fff',
            borderRadius: '8px',
            fontSize: '11px',
            color: '#9A8A84',
            wordBreak: 'break-all'
          }}>
            Session ID: {sessionId}
          </div>
        )}
      </div>

      <div style={{
        display: 'flex',
        gap: '12px',
        justifyContent: 'center',
        flexWrap: 'wrap'
      }}>
        <Link
          to="/my-orders"
          style={{
            padding: '14px 35px',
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
          📦 View My Orders
        </Link>
        
        <Link
          to="/products"
          style={{
            padding: '14px 35px',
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

      <div style={{
        marginTop: '25px',
        display: 'flex',
        justifyContent: 'center',
        gap: '30px',
        flexWrap: 'wrap'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '12px',
          color: '#9A8A84'
        }}>
          <span style={{ fontSize: '18px' }}>🔒</span>
          Secure Payment
        </div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '12px',
          color: '#9A8A84'
        }}>
          <span style={{ fontSize: '18px' }}>📧</span>
          Email Confirmation
        </div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '12px',
          color: '#9A8A84'
        }}>
          <span style={{ fontSize: '18px' }}>🛡️</span>
          Money Back Guarantee
        </div>
      </div>
    </div>
  );
}

export default OrderSuccess;