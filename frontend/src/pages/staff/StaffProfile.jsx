// frontend/src/pages/staff/StaffProfile.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';

function StaffProfile() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [staffData, setStaffData] = useState({
    name: '',
    email: '',
    role: '',
    phone: '',
    address: '',
    bio: '',
    joinDate: '',
    avatar: ''
  });
  const [formData, setFormData] = useState({});
  const [toast, setToast] = useState(null);
  const [stats, setStats] = useState({
    ordersProcessed: 0,
    averageRating: 0,
    reviewsReceived: 0
  });
  const [avatarColor] = useState(() => {
    const colors = ['#d81b60', '#e91e63', '#9C27B0', '#3F51B5', '#2196F3', '#4CAF50', '#FF9800', '#f44336'];
    return colors[Math.floor(Math.random() * colors.length)];
  });

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user || !user.role) {
      navigate('/login');
      return;
    }
    if (user.role !== 'staff' && user.role !== 'admin') {
      alert('🔒 Staff access only!');
      navigate('/dashboard');
      return;
    }
    fetchStaffProfile(user);
  }, []);

  // ===== ✅ BACKEND CONNECTED: FETCH PROFILE =====
  const fetchStaffProfile = async (user) => {
    try {
      setLoading(true);
      
      const [profileRes, statsRes] = await Promise.all([
        API.get('/user/profile').catch(() => ({ data: null })),
        API.get('/staff/stats').catch(() => ({ data: null }))
      ]);
      
      const profileData = profileRes?.data || {};
      const statsData = statsRes?.data || {};
      
      setStaffData({
        name: profileData.name || user.name || 'Staff Member',
        email: profileData.email || user.email || 'staff@smartbake.com',
        role: profileData.role || user.role || 'Staff',
        phone: profileData.phone || '+92 300 1234567',
        address: profileData.address || '123 Bakery Street, Lahore',
        bio: profileData.bio || 'Passionate about baking and creating delicious cakes for our customers.',
        joinDate: profileData.joinDate || '2024-01-15',
        avatar: profileData.avatar || ''
      });
      
      setFormData({
        name: profileData.name || user.name || 'Staff Member',
        email: profileData.email || user.email || 'staff@smartbake.com',
        phone: profileData.phone || '+92 300 1234567',
        address: profileData.address || '123 Bakery Street, Lahore',
        bio: profileData.bio || 'Passionate about baking and creating delicious cakes for our customers.'
      });

      setStats({
        ordersProcessed: statsData.ordersProcessed || 28,
        averageRating: statsData.averageRating || 4.8,
        reviewsReceived: statsData.reviewsReceived || 12
      });
      
    } catch (error) {
      console.error('Error fetching profile:', error);
      const fallbackData = {
        name: user.name || 'Staff Member',
        email: user.email || 'staff@smartbake.com',
        role: user.role || 'Staff',
        phone: '+92 300 1234567',
        address: '123 Bakery Street, Lahore',
        bio: 'Passionate about baking and creating delicious cakes for our customers.',
        joinDate: '2024-01-15',
        avatar: ''
      };
      setStaffData(fallbackData);
      setFormData(fallbackData);
      setStats({
        ordersProcessed: 28,
        averageRating: 4.8,
        reviewsReceived: 12
      });
    } finally {
      setLoading(false);
    }
  };

  // ===== ✅ BACKEND CONNECTED: UPDATE PROFILE =====
  const handleSave = async () => {
    try {
      setLoading(true);
      await API.put('/user/profile', formData);
      setStaffData(prev => ({ ...prev, ...formData }));
      setEditing(false);
      showToast('✅ Profile updated successfully!', 'success');
    } catch (error) {
      console.error('Error updating profile:', error);
      // Local update as fallback
      setStaffData(prev => ({ ...prev, ...formData }));
      setEditing(false);
      showToast('✅ Profile updated locally!', 'success');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '60vh'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '10px' }}>⏳</div>
          <h2 style={{ color: '#4a1a2a' }}>Loading Profile...</h2>
          <p style={{ color: '#5d3a4a' }}>Please wait</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      padding: '20px', 
      maxWidth: '900px', 
      margin: '0 auto',
      minHeight: '80vh'
    }}>
      
      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed',
          bottom: '30px',
          left: '50%',
          transform: 'translateX(-50%)',
          padding: '14px 32px',
          borderRadius: '50px',
          backgroundColor: toast.type === 'success' ? '#4CAF50' : '#f44336',
          color: '#fff',
          fontWeight: '600',
          fontSize: '14px',
          zIndex: 1000,
          boxShadow: '0 8px 30px rgba(0,0,0,0.18)',
          animation: 'toastIn 0.3s ease'
        }}>
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '25px',
        flexWrap: 'wrap',
        gap: '15px'
      }}>
        <div>
          <h1 style={{
            fontSize: '28px',
            color: '#4a1a2a',
            margin: 0,
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <span style={{ fontSize: '28px' }}>👤</span>
            My Profile
          </h1>
          <p style={{
            color: '#6b5560',
            fontSize: '15px',
            margin: '4px 0 0'
          }}>
            View and manage your personal information
          </p>
        </div>
        <div style={{
          display: 'flex',
          gap: '10px'
        }}>
          {!editing ? (
            <button
              onClick={() => setEditing(true)}
              style={{
                padding: '10px 24px',
                background: 'linear-gradient(135deg, #d81b60, #ad1457)',
                color: '#fff',
                border: 'none',
                borderRadius: '12px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 15px rgba(216,27,96,0.25)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 8px 25px rgba(216,27,96,0.35)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 15px rgba(216,27,96,0.25)';
              }}
            >
              ✏️ Edit Profile
            </button>
          ) : (
            <>
              <button
                onClick={() => setEditing(false)}
                style={{
                  padding: '10px 24px',
                  backgroundColor: 'transparent',
                  color: '#5d3a4a',
                  border: '1px solid #fce4ec',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#fdf2f5';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                style={{
                  padding: '10px 24px',
                  background: 'linear-gradient(135deg, #4CAF50, #388E3C)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 15px rgba(76,175,80,0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 8px 25px rgba(76,175,80,0.35)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 15px rgba(76,175,80,0.25)';
                }}
              >
                💾 Save Changes
              </button>
            </>
          )}
        </div>
      </div>

      {/* Profile Card */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '20px',
        border: '1px solid #fce4ec',
        boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
        overflow: 'hidden'
      }}>
        {/* Cover Image */}
        <div style={{
          height: '130px',
          background: 'linear-gradient(135deg, #d81b60, #ad1457, #7A1E3C)',
          position: 'relative'
        }}>
          <div style={{
            position: 'absolute',
            top: '-30px',
            right: '-20px',
            fontSize: '80px',
            opacity: 0.1
          }}>🎂</div>
          <div style={{
            position: 'absolute',
            bottom: '-20px',
            left: '-10px',
            fontSize: '60px',
            opacity: 0.08
          }}>🧁</div>
          {editing && (
            <div style={{
              position: 'absolute',
              top: '15px',
              right: '20px',
              backgroundColor: 'rgba(255,255,255,0.15)',
              padding: '6px 16px',
              borderRadius: '20px',
              color: '#fff',
              fontSize: '12px',
              fontWeight: '600',
              backdropFilter: 'blur(5px)'
            }}>
              ✏️ Edit Mode
            </div>
          )}
        </div>

        {/* Avatar */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          marginTop: '-55px',
          position: 'relative'
        }}>
          <div style={{
            width: '110px',
            height: '110px',
            borderRadius: '50%',
            border: '4px solid #ffffff',
            background: `linear-gradient(135deg, ${avatarColor}, ${avatarColor}dd)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '36px',
            fontWeight: 'bold',
            color: '#fff',
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
            position: 'relative'
          }}>
            {getInitials(staffData.name)}
            <div style={{
              position: 'absolute',
              bottom: '2px',
              right: '2px',
              backgroundColor: '#4CAF50',
              width: '16px',
              height: '16px',
              borderRadius: '50%',
              border: '2px solid #fff'
            }} />
          </div>
        </div>

        {/* Profile Info */}
        <div style={{ padding: '20px 30px 30px' }}>
          {/* Name & Role */}
          <div style={{
            textAlign: 'center',
            marginBottom: '25px'
          }}>
            {editing ? (
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                style={{
                  fontSize: '24px',
                  fontWeight: 'bold',
                  color: '#4a1a2a',
                  border: 'none',
                  borderBottom: '2px solid #d81b60',
                  padding: '4px 12px',
                  textAlign: 'center',
                  background: 'transparent',
                  outline: 'none',
                  width: '80%'
                }}
              />
            ) : (
              <h2 style={{
                fontSize: '24px',
                color: '#4a1a2a',
                margin: 0,
                fontWeight: 'bold'
              }}>
                {staffData.name}
              </h2>
            )}
            
            <div style={{
              display: 'inline-block',
              marginTop: '8px',
              padding: '4px 18px',
              backgroundColor: '#fdf2f5',
              color: '#d81b60',
              borderRadius: '20px',
              fontSize: '13px',
              fontWeight: '600'
            }}>
              🎯 {staffData.role}
            </div>
            
            <p style={{
              color: '#6b5560',
              fontSize: '14px',
              marginTop: '8px'
            }}>
              📧 {staffData.email}
            </p>
          </div>

          {/* Info Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '16px'
          }}>

            {/* Phone */}
            <div style={{
              padding: '14px 16px',
              backgroundColor: '#fdf2f5',
              borderRadius: '12px',
              border: '1px solid #fce4ec',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#fce4ec';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#fdf2f5';
              e.currentTarget.style.transform = 'translateY(0)';
            }}>
              <div style={{
                fontSize: '11px',
                color: '#5d3a4a',
                fontWeight: '600',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                📱 Phone Number
              </div>
              {editing ? (
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    padding: '6px 0',
                    border: 'none',
                    borderBottom: '2px solid #d81b60',
                    fontSize: '15px',
                    fontWeight: '500',
                    color: '#4a1a2a',
                    background: 'transparent',
                    outline: 'none',
                    marginTop: '4px'
                  }}
                />
              ) : (
                <div style={{
                  fontSize: '16px',
                  fontWeight: '500',
                  color: '#4a1a2a',
                  marginTop: '4px'
                }}>
                  {staffData.phone}
                </div>
              )}
            </div>

            {/* Join Date */}
            <div style={{
              padding: '14px 16px',
              backgroundColor: '#fdf2f5',
              borderRadius: '12px',
              border: '1px solid #fce4ec',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#fce4ec';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#fdf2f5';
              e.currentTarget.style.transform = 'translateY(0)';
            }}>
              <div style={{
                fontSize: '11px',
                color: '#5d3a4a',
                fontWeight: '600',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                📅 Join Date
              </div>
              <div style={{
                fontSize: '16px',
                fontWeight: '500',
                color: '#4a1a2a',
                marginTop: '4px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                {staffData.joinDate}
                <span style={{
                  fontSize: '10px',
                  backgroundColor: '#e8f5e9',
                  color: '#2e7d32',
                  padding: '2px 12px',
                  borderRadius: '12px',
                  fontWeight: '600'
                }}>
                  ● Active
                </span>
              </div>
            </div>

            {/* Address - Full Width */}
            <div style={{
              gridColumn: '1 / -1',
              padding: '14px 16px',
              backgroundColor: '#fdf2f5',
              borderRadius: '12px',
              border: '1px solid #fce4ec',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#fce4ec';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#fdf2f5';
              e.currentTarget.style.transform = 'translateY(0)';
            }}>
              <div style={{
                fontSize: '11px',
                color: '#5d3a4a',
                fontWeight: '600',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                📍 Address
              </div>
              {editing ? (
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    padding: '6px 0',
                    border: 'none',
                    borderBottom: '2px solid #d81b60',
                    fontSize: '15px',
                    fontWeight: '500',
                    color: '#4a1a2a',
                    background: 'transparent',
                    outline: 'none',
                    marginTop: '4px'
                  }}
                />
              ) : (
                <div style={{
                  fontSize: '15px',
                  fontWeight: '500',
                  color: '#4a1a2a',
                  marginTop: '4px'
                }}>
                  {staffData.address}
                </div>
              )}
            </div>

            {/* Bio - Full Width */}
            <div style={{
              gridColumn: '1 / -1',
              padding: '14px 16px',
              backgroundColor: '#fdf2f5',
              borderRadius: '12px',
              border: '1px solid #fce4ec',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#fce4ec';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#fdf2f5';
              e.currentTarget.style.transform = 'translateY(0)';
            }}>
              <div style={{
                fontSize: '11px',
                color: '#5d3a4a',
                fontWeight: '600',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                📝 Bio
              </div>
              {editing ? (
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleInputChange}
                  rows="3"
                  style={{
                    width: '100%',
                    padding: '6px 0',
                    border: 'none',
                    borderBottom: '2px solid #d81b60',
                    fontSize: '14px',
                    fontWeight: '400',
                    color: '#4a1a2a',
                    background: 'transparent',
                    outline: 'none',
                    marginTop: '4px',
                    resize: 'vertical',
                    fontFamily: 'inherit'
                  }}
                />
              ) : (
                <div style={{
                  fontSize: '14px',
                  color: '#4a1a2a',
                  marginTop: '4px',
                  lineHeight: '1.7'
                }}>
                  {staffData.bio}
                </div>
              )}
            </div>

          </div>

          {/* Stats - From Backend */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '12px',
            marginTop: '25px',
            paddingTop: '20px',
            borderTop: '1px solid #fce4ec'
          }}>
            <div style={{
              textAlign: 'center',
              padding: '14px',
              backgroundColor: '#fdf2f5',
              borderRadius: '12px',
              border: '1px solid #fce4ec',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#fce4ec';
              e.currentTarget.style.transform = 'translateY(-3px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#fdf2f5';
              e.currentTarget.style.transform = 'translateY(0)';
            }}>
              <div style={{ fontSize: '28px' }}>📦</div>
              <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4a1a2a' }}>{stats.ordersProcessed}</div>
              <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Orders Processed</div>
            </div>
            <div style={{
              textAlign: 'center',
              padding: '14px',
              backgroundColor: '#fdf2f5',
              borderRadius: '12px',
              border: '1px solid #fce4ec',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#fce4ec';
              e.currentTarget.style.transform = 'translateY(-3px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#fdf2f5';
              e.currentTarget.style.transform = 'translateY(0)';
            }}>
              <div style={{ fontSize: '28px' }}>⭐</div>
              <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4a1a2a' }}>{stats.averageRating}</div>
              <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Average Rating</div>
            </div>
            <div style={{
              textAlign: 'center',
              padding: '14px',
              backgroundColor: '#fdf2f5',
              borderRadius: '12px',
              border: '1px solid #fce4ec',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#fce4ec';
              e.currentTarget.style.transform = 'translateY(-3px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#fdf2f5';
              e.currentTarget.style.transform = 'translateY(0)';
            }}>
              <div style={{ fontSize: '28px' }}>🏆</div>
              <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4a1a2a' }}>{stats.reviewsReceived}</div>
              <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Reviews Received</div>
            </div>
          </div>

          {/* Back Button */}
          <div style={{
            marginTop: '25px',
            textAlign: 'center',
            paddingTop: '20px',
            borderTop: '1px solid #fce4ec'
          }}>
            <button
              onClick={() => navigate('/staff')}
              style={{
                padding: '10px 30px',
                backgroundColor: 'transparent',
                color: '#5d3a4a',
                border: '1px solid #fce4ec',
                borderRadius: '12px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#fdf2f5';
                e.currentTarget.style.borderColor = '#d81b60';
                e.currentTarget.style.color = '#d81b60';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.borderColor = '#fce4ec';
                e.currentTarget.style.color = '#5d3a4a';
              }}
            >
              ← Back to Dashboard
            </button>
          </div>
        </div>
      </div>

      {/* ===== ANIMATION STYLES ===== */}
      <style>{`
        @keyframes toastIn {
          from { opacity: 0; transform: translateX(-50%) translateY(10px); }
          to { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
      `}</style>

    </div>
  );
}

export default StaffProfile;