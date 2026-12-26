// frontend/src/pages/Login.jsx
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // ✅ Check if already logged in - Includes staff redirect
  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    if (token && user.email) {
      if (user.role === 'admin') {
        navigate('/admin');
      } else if (user.role === 'staff') {
        navigate('/staff');
      } else {
        navigate('/dashboard');
      }
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await API.post('/auth/login', {
        email,
        password
      });

      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));

      const role = response.data.user.role;
      if (role === 'admin') {
        navigate('/admin');
      } else if (role === 'staff') {
        navigate('/staff');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      width: '100%',
      backgroundImage: 'url(/images/backgrounds/bakery-bg.jpg)',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative'
    }}>
      {/* Overlay */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.55)'
      }}></div>

      {/* Login Card - Compact height */}
      <div style={{
        position: 'relative',
        zIndex: 1,
        backgroundColor: '#ffffff',
        padding: '28px 35px 22px',  // ✅ Reduced padding
        borderRadius: '16px',
        maxWidth: '360px',
        width: '100%',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '14px' }}>
          <h1 style={{
            color: '#3E1F0B',
            fontSize: '30px',
            fontWeight: '700',
            textAlign: 'center',
            letterSpacing: '3px',
            marginBottom: '0px'
          }}>
            Bake<span style={{ color: '#D4A373' }}>Hub</span>
          </h1>
          <p style={{
            color: '#8A6D5A',
            fontSize: '12px',
            textAlign: 'center',
            letterSpacing: '2px',
            marginTop: '0px'
          }}>
            LOGIN
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div style={{
            backgroundColor: '#ffebee',
            color: '#c62828',
            padding: '8px 12px',
            borderRadius: '8px',
            marginBottom: '12px',
            fontSize: '13px',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '11px' }}>
            <label style={{
              display: 'block',
              marginBottom: '4px',
              fontSize: '10px',
              fontWeight: '600',
              color: '#8A6D5A',
              letterSpacing: '1px'
            }}>
              EMAIL ADDRESS
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="your@email.com"
              style={{
                width: '100%',
                padding: '9px 14px',
                border: '1.5px solid #e8ddd4',
                borderRadius: '10px',
                fontSize: '13px',
                backgroundColor: '#faf8f6',
                color: '#3E1F0B',
                boxSizing: 'border-box',
                outline: 'none',
                transition: 'all 0.3s ease'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#D4A373';
                e.target.style.boxShadow = '0 0 0 3px rgba(212, 163, 115, 0.15)';
                e.target.style.backgroundColor = '#ffffff';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e8ddd4';
                e.target.style.boxShadow = 'none';
                e.target.style.backgroundColor = '#faf8f6';
              }}
            />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{
              display: 'block',
              marginBottom: '4px',
              fontSize: '10px',
              fontWeight: '600',
              color: '#8A6D5A',
              letterSpacing: '1px'
            }}>
              PASSWORD
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter your password"
              style={{
                width: '100%',
                padding: '9px 14px',
                border: '1.5px solid #e8ddd4',
                borderRadius: '10px',
                fontSize: '13px',
                backgroundColor: '#faf8f6',
                color: '#3E1F0B',
                boxSizing: 'border-box',
                outline: 'none',
                transition: 'all 0.3s ease'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#D4A373';
                e.target.style.boxShadow = '0 0 0 3px rgba(212, 163, 115, 0.15)';
                e.target.style.backgroundColor = '#ffffff';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e8ddd4';
                e.target.style.boxShadow = 'none';
                e.target.style.backgroundColor = '#faf8f6';
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '10px',
              backgroundColor: loading ? '#aaaaaa' : '#6B2E2E',
              color: '#ffffff',
              border: 'none',
              borderRadius: '10px',
              fontSize: '14px',
              fontWeight: '700',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s ease',
              letterSpacing: '0.5px'
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                e.target.style.backgroundColor = '#4a2018';
                e.target.style.transform = 'translateY(-2px)';
              }
            }}
            onMouseLeave={(e) => {
              if (!loading) {
                e.target.style.backgroundColor = '#6B2E2E';
                e.target.style.transform = 'translateY(0)';
              }
            }}
          >
            {loading ? 'Logging in...' : 'LOGIN TO THE HUB'}
          </button>
        </form>

        {/* Links */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '12px'
        }}>
          <Link to="/forgot-password" style={{
            color: '#8A6D5A',
            fontSize: '12px',
            textDecoration: 'none',
            transition: 'color 0.3s ease'
          }}
          onMouseEnter={(e) => e.target.style.color = '#6B2E2E'}
          onMouseLeave={(e) => e.target.style.color = '#8A6D5A'}
          >
            Forgot Password?
          </Link>
          
          <Link to="/register" style={{
            color: '#6B2E2E',
            fontSize: '12px',
            fontWeight: '600',
            textDecoration: 'none',
            borderBottom: '1.5px solid #d4a373',
            paddingBottom: '1px',
            transition: 'color 0.3s'
          }}
          onMouseEnter={(e) => e.target.style.color = '#4a2018'}
          onMouseLeave={(e) => e.target.style.color = '#6B2E2E'}
          >
            Sign Up
          </Link>
        </div>

        {/* Footer */}
        <div style={{
          textAlign: 'center',
          marginTop: '12px',
          paddingTop: '10px',
          borderTop: '1.5px solid #f0ebe6'
        }}>
          <span style={{
            color: '#3E1F0B',
            fontSize: '16px',
            fontWeight: '700',
            letterSpacing: '3px'
          }}>
            Bake<span style={{ color: '#D4A373' }}>Hub</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default Login;