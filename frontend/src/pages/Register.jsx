import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';

function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await API.post('/auth/register', {
        name,
        email,
        password
      });

      alert(response.data.message || '✅ Registration successful! Please login.');
      navigate('/login');
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.';
      setError(msg);
      alert('❌ ' + msg);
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
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.50)'
      }}></div>

      <div style={{
        position: 'relative',
        zIndex: 1,
        backgroundColor: '#ffffff',
        padding: '35px 40px 30px',
        borderRadius: '16px',
        maxWidth: '370px',
        width: '100%',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
      }}>
        <h1 style={{
          color: '#3E1F0B',
          fontSize: '32px',
          fontWeight: '700',
          textAlign: 'center',
          letterSpacing: '3px',
          marginBottom: '2px'
        }}>
          Bake<span style={{ color: '#D4A373' }}>Hub</span>
        </h1>
        <p style={{
          color: '#8A6D5A',
          fontSize: '13px',
          textAlign: 'center',
          letterSpacing: '2px',
          marginBottom: '20px'
        }}>
          SIGN UP
        </p>

        {error && (
          <div style={{
            backgroundColor: '#ffebee',
            color: '#c62828',
            padding: '10px',
            borderRadius: '8px',
            marginBottom: '15px',
            fontSize: '14px'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '12px' }}>
            <label style={{
              display: 'block',
              marginBottom: '5px',
              fontSize: '11px',
              fontWeight: '600',
              color: '#8A6D5A',
              letterSpacing: '1px'
            }}>
              FULL NAME
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="John Doe"
              style={{
                width: '100%',
                padding: '11px 14px',
                border: '1.5px solid #e8ddd4',
                borderRadius: '10px',
                fontSize: '14px',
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

          <div style={{ marginBottom: '12px' }}>
            <label style={{
              display: 'block',
              marginBottom: '5px',
              fontSize: '11px',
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
                padding: '11px 14px',
                border: '1.5px solid #e8ddd4',
                borderRadius: '10px',
                fontSize: '14px',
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

          <div style={{ marginBottom: '18px' }}>
            <label style={{
              display: 'block',
              marginBottom: '5px',
              fontSize: '11px',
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
              placeholder="Create a strong password"
              style={{
                width: '100%',
                padding: '11px 14px',
                border: '1.5px solid #e8ddd4',
                borderRadius: '10px',
                fontSize: '14px',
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
              padding: '12px',
              backgroundColor: loading ? '#aaaaaa' : '#6B2E2E',
              color: '#ffffff',
              border: 'none',
              borderRadius: '10px',
              fontSize: '15px',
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
            {loading ? 'Creating account...' : 'SIGN UP 🚀'}
          </button>
        </form>

        <p style={{
          textAlign: 'center',
          marginTop: '14px',
          color: '#8A6D5A',
          fontSize: '13px'
        }}>
          Already have an account?{' '}
          <Link to="/login" style={{
            color: '#6B2E2E',
            fontWeight: '600',
            textDecoration: 'none',
            borderBottom: '1.5px solid #d4a373',
            paddingBottom: '2px',
            transition: 'color 0.3s'
          }}
          onMouseEnter={(e) => e.target.style.color = '#4a2018'}
          onMouseLeave={(e) => e.target.style.color = '#6B2E2E'}
          >
            Login
          </Link>
        </p>

        <div style={{
          textAlign: 'center',
          marginTop: '16px',
          paddingTop: '14px',
          borderTop: '1.5px solid #f0ebe6'
        }}>
          <span style={{
            color: '#3E1F0B',
            fontSize: '18px',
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

export default Register;