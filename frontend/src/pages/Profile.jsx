// frontend/src/pages/Profile.jsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function Profile() {
  const navigate = useNavigate();

  // ===== STATE =====
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: ''
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [notification, setNotification] = useState(null);

  // ===== FETCH USER DATA =====
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const response = await API.get('/user/profile');
        console.log('📦 Profile response:', response.data);

        let userData = {};
        if (response.data && response.data.data) {
          userData = response.data.data;
        } else if (response.data && response.data.success) {
          userData = response.data.data;
        } else {
          userData = response.data;
        }

        setUser(userData);
        setEditForm({
          name: userData.name || '',
          email: userData.email || '',
          phone: userData.phone || '',
          address: userData.address || '',
          city: userData.city || '',
          state: userData.state || '',
          zipCode: userData.zipCode || ''
        });

      } catch (error) {
        console.error('❌ Error fetching profile:', error);
        // Fallback to localStorage
        loadFromLocalStorage();
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // ===== LOAD FROM LOCAL STORAGE (Fallback) =====
  const loadFromLocalStorage = () => {
    try {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        setEditForm({
          name: parsed.name || '',
          email: parsed.email || '',
          phone: parsed.phone || '',
          address: parsed.address || '',
          city: parsed.city || '',
          state: parsed.state || '',
          zipCode: parsed.zipCode || ''
        });
      } else {
        // Sample user data
        const sampleUser = {
          id: 1,
          name: 'John Doe',
          email: 'john.doe@email.com',
          phone: '+92-300-1234567',
          address: 'House #12, Street 5',
          city: 'Faisalabad',
          state: 'Punjab',
          zipCode: '38000',
          joinDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
          role: 'Customer',
          orderCount: 12,
          totalSpent: 28500
        };
        setUser(sampleUser);
        setEditForm({
          name: sampleUser.name,
          email: sampleUser.email,
          phone: sampleUser.phone,
          address: sampleUser.address,
          city: sampleUser.city,
          state: sampleUser.state,
          zipCode: sampleUser.zipCode
        });
        localStorage.setItem('user', JSON.stringify(sampleUser));
      }
    } catch (e) {
      setUser(null);
    }
  };

  // ===== UPDATE PROFILE =====
  const handleUpdateProfile = async () => {
    if (!editForm.name || !editForm.email) {
      setNotification({
        type: 'error',
        message: '⚠️ Please fill in all required fields!'
      });
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    try {
      setSaving(true);
      const response = await API.put('/user/profile', editForm);
      console.log('✅ Profile updated:', response.data);

      // Update user state
      const updatedUser = { ...user, ...editForm };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));

      setShowEditModal(false);
      setNotification({
        type: 'success',
        message: '✅ Profile updated successfully!'
      });
      setTimeout(() => setNotification(null), 3000);

    } catch (error) {
      console.error('❌ Error updating profile:', error);
      setNotification({
        type: 'error',
        message: error.response?.data?.message || '❌ Failed to update profile'
      });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setSaving(false);
    }
  };

  // ===== CHANGE PASSWORD =====
  const handleChangePassword = async () => {
    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      setNotification({
        type: 'error',
        message: '⚠️ Please fill in all password fields!'
      });
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setNotification({
        type: 'error',
        message: '⚠️ New passwords do not match!'
      });
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setNotification({
        type: 'error',
        message: '⚠️ Password must be at least 6 characters long!'
      });
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    try {
      setSaving(true);
      const response = await API.put('/user/password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });

      console.log('✅ Password changed:', response.data);

      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      setShowPasswordModal(false);

      setNotification({
        type: 'success',
        message: '🔒 Password changed successfully!'
      });
      setTimeout(() => setNotification(null), 3000);

    } catch (error) {
      console.error('❌ Error changing password:', error);
      setNotification({
        type: 'error',
        message: error.response?.data?.message || '❌ Failed to change password'
      });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setSaving(false);
    }
  };

  // ===== HANDLE EDIT FORM CHANGE =====
  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({ ...prev, [name]: value }));
  };

  // ===== HANDLE PASSWORD FORM CHANGE =====
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm(prev => ({ ...prev, [name]: value }));
  };

  // ===== FORMAT DATE =====
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[date.getMonth()] + ' ' + date.getDate() + ', ' + date.getFullYear();
  };

  // ===== GET INITIALS =====
  const getInitials = (name) => {
    if (!name) return 'U';
    const parts = name.split(' ');
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  };

  // ===== GET AVATAR COLOR =====
  const getAvatarColor = (name) => {
    if (!name) return '#d81b60';
    const colors = ['#d81b60', '#e91e63', '#9C27B0', '#2196F3', '#4CAF50', '#FF9800', '#f44336', '#3F51B5'];
    let index = 0;
    for (let i = 0; i < name.length; i++) {
      index += name.charCodeAt(i);
    }
    return colors[index % colors.length];
  };

  // ===== LOADING STATE =====
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '70vh',
        background: 'linear-gradient(135deg, #fff5f7 0%, #ffffff 50%, #fce4ec 100%)'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '10px' }}>⏳</div>
          <h2 style={{ color: '#4a1a2a' }}>Loading profile...</h2>
        </div>
      </div>
    );
  }

  // ===== MAIN RENDER =====
  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '30px 20px',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fff5f7 0%, #ffffff 50%, #fce4ec 100%)'
    }}>

      {/* ===== NOTIFICATION ===== */}
      {notification && (
        <div style={{
          padding: '12px 20px',
          backgroundColor: notification.type === 'success' ? '#e8f5e9' : '#ffebee',
          color: notification.type === 'success' ? '#2e7d32' : '#c62828',
          borderRadius: '12px',
          marginBottom: '20px',
          border: `1px solid ${notification.type === 'success' ? '#4CAF50' : '#f44336'}`
        }}>
          {notification.message}
        </div>
      )}

      {/* ===== HEADER ===== */}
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
            fontSize: '32px',
            color: '#4a1a2a',
            fontWeight: 'bold'
          }}>
            👤 My Profile
          </h1>
          <p style={{
            color: '#5d3a4a',
            fontSize: '15px',
            marginTop: '2px'
          }}>
            Manage your personal information and account settings
          </p>
        </div>
        <button
          onClick={() => navigate('/dashboard')}
          style={{
            padding: '8px 20px',
            backgroundColor: 'transparent',
            color: '#d81b60',
            border: '1px solid #d81b60',
            borderRadius: '25px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '600',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#d81b60';
            e.target.style.color = '#fff';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = 'transparent';
            e.target.style.color = '#d81b60';
          }}
        >
          ← Back to Dashboard
        </button>
      </div>

      {/* ===== PROFILE CARD ===== */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '20px',
        padding: '30px',
        border: '1px solid #fce4ec',
        boxShadow: '0 4px 30px rgba(216, 27, 96, 0.06)',
        marginBottom: '25px'
      }}>
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '30px',
          alignItems: 'center'
        }}>
          {/* Avatar */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '10px'
          }}>
            <div style={{
              width: '120px',
              height: '120px',
              borderRadius: '50%',
              backgroundColor: getAvatarColor(user?.name),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '48px',
              color: '#fff',
              fontWeight: 'bold',
              boxShadow: '0 4px 20px rgba(216,27,96,0.15)'
            }}>
              {getInitials(user?.name)}
            </div>
            <span style={{
              fontSize: '12px',
              color: '#5d3a4a',
              backgroundColor: '#fdf2f5',
              padding: '3px 12px',
              borderRadius: '12px',
              border: '1px solid #fce4ec'
            }}>
              {user?.role || 'Customer'}
            </span>
          </div>

          {/* Info */}
          <div style={{ flex: 1 }}>
            <h2 style={{
              fontSize: '28px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '4px'
            }}>
              {user?.name || 'User'}
            </h2>
            <div style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '12px'
            }}>
              📧 {user?.email || 'user@email.com'}
            </div>
            {user?.phone && (
              <div style={{
                fontSize: '14px',
                color: '#5d3a4a',
                marginBottom: '12px'
              }}>
                📞 {user?.phone}
              </div>
            )}
            {user?.address && (
              <div style={{
                fontSize: '14px',
                color: '#5d3a4a',
                marginBottom: '12px'
              }}>
                📍 {user?.address}, {user?.city}, {user?.state}
              </div>
            )}
            <div style={{
              display: 'flex',
              gap: '8px',
              flexWrap: 'wrap'
            }}>
              <button
                onClick={() => setShowEditModal(true)}
                style={{
                  padding: '8px 20px',
                  backgroundColor: '#d81b60',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 15px rgba(216,27,96,0.2)'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = '#ad1457';
                  e.target.style.transform = 'scale(1.02)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = '#d81b60';
                  e.target.style.transform = 'scale(1)';
                }}
              >
                ✏️ Edit Profile
              </button>
              <button
                onClick={() => setShowPasswordModal(true)}
                style={{
                  padding: '8px 20px',
                  backgroundColor: 'transparent',
                  color: '#d81b60',
                  border: '1px solid #d81b60',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = '#fdf2f5';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = 'transparent';
                }}
              >
                🔒 Change Password
              </button>
            </div>
          </div>

          {/* Stats */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: '15px',
            backgroundColor: '#fdf2f5',
            padding: '20px',
            borderRadius: '16px',
            border: '1px solid #fce4ec',
            minWidth: '200px'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                fontSize: '24px',
                fontWeight: 'bold',
                color: '#4a1a2a'
              }}>
                {user?.orderCount || 0}
              </div>
              <div style={{
                fontSize: '12px',
                color: '#5d3a4a'
              }}>
                Orders
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                fontSize: '24px',
                fontWeight: 'bold',
                color: '#d81b60'
              }}>
                Rs. {user?.totalSpent?.toLocaleString() || 0}
              </div>
              <div style={{
                fontSize: '12px',
                color: '#5d3a4a'
              }}>
                Total Spent
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                fontSize: '16px',
                fontWeight: 'bold',
                color: '#4a1a2a'
              }}>
                {formatDate(user?.joinDate)}
              </div>
              <div style={{
                fontSize: '12px',
                color: '#5d3a4a'
              }}>
                Member Since
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== QUICK ACTIONS ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: '15px',
        marginBottom: '25px'
      }}>
        <div
          onClick={() => navigate('/my-orders')}
          style={{
            backgroundColor: '#ffffff',
            padding: '20px',
            borderRadius: '16px',
            border: '1px solid #fce4ec',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 8px 30px rgba(216,27,96,0.08)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          <div style={{ fontSize: '32px' }}>📦</div>
          <div style={{
            fontSize: '14px',
            fontWeight: '600',
            color: '#4a1a2a'
          }}>
            My Orders
          </div>
          <div style={{
            fontSize: '12px',
            color: '#5d3a4a'
          }}>
            View all your orders
          </div>
        </div>

        <div
          onClick={() => navigate('/addresses')}
          style={{
            backgroundColor: '#ffffff',
            padding: '20px',
            borderRadius: '16px',
            border: '1px solid #fce4ec',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 8px 30px rgba(216,27,96,0.08)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          <div style={{ fontSize: '32px' }}>📍</div>
          <div style={{
            fontSize: '14px',
            fontWeight: '600',
            color: '#4a1a2a'
          }}>
            My Addresses
          </div>
          <div style={{
            fontSize: '12px',
            color: '#5d3a4a'
          }}>
            Manage delivery addresses
          </div>
        </div>

        <div
          onClick={() => navigate('/payments')}
          style={{
            backgroundColor: '#ffffff',
            padding: '20px',
            borderRadius: '16px',
            border: '1px solid #fce4ec',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 8px 30px rgba(216,27,96,0.08)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          <div style={{ fontSize: '32px' }}>💳</div>
          <div style={{
            fontSize: '14px',
            fontWeight: '600',
            color: '#4a1a2a'
          }}>
            Payment Methods
          </div>
          <div style={{
            fontSize: '12px',
            color: '#5d3a4a'
          }}>
            Manage payment options
          </div>
        </div>

        <div
          onClick={() => navigate('/wishlist')}
          style={{
            backgroundColor: '#ffffff',
            padding: '20px',
            borderRadius: '16px',
            border: '1px solid #fce4ec',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 8px 30px rgba(216,27,96,0.08)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          <div style={{ fontSize: '32px' }}>❤️</div>
          <div style={{
            fontSize: '14px',
            fontWeight: '600',
            color: '#4a1a2a'
          }}>
            Wishlist
          </div>
          <div style={{
            fontSize: '12px',
            color: '#5d3a4a'
          }}>
            View saved items
          </div>
        </div>
      </div>

      {/* ===== TRUST BADGES ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '15px',
        padding: '20px',
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        border: '1px solid #fce4ec',
        textAlign: 'center'
      }}>
        <div>
          <div style={{ fontSize: '28px' }}>🛡️</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Secure Account</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Your data is safe</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>🔒</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Privacy Protected</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>We value your privacy</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>⭐</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Verified Account</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Trusted member</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>💎</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Premium Member</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Exclusive benefits</div>
        </div>
      </div>

      {/* ===== EDIT PROFILE MODAL ===== */}
      {showEditModal && (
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
        onClick={() => setShowEditModal(false)}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            maxWidth: '500px',
            width: '100%',
            maxHeight: '90vh',
            overflow: 'auto',
            padding: '35px',
            position: 'relative',
            boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
          }}
          onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setShowEditModal(false)}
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

            <h2 style={{
              fontSize: '24px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '5px'
            }}>
              ✏️ Edit Profile
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Update your personal information
            </p>

            <div style={{ display: 'grid', gap: '15px' }}>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  marginBottom: '4px'
                }}>
                  Full Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={editForm.name}
                  onChange={handleEditChange}
                  placeholder="Enter your full name"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    backgroundColor: '#fdf2f5',
                    outline: 'none',
                    color: '#4a1a2a',
                    boxSizing: 'border-box'
                  }}
                  disabled={saving}
                />
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  marginBottom: '4px'
                }}>
                  Email Address *
                </label>
                <input
                  type="email"
                  name="email"
                  value={editForm.email}
                  onChange={handleEditChange}
                  placeholder="Enter your email"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    backgroundColor: '#fdf2f5',
                    outline: 'none',
                    color: '#4a1a2a',
                    boxSizing: 'border-box'
                  }}
                  disabled={saving}
                />
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  marginBottom: '4px'
                }}>
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={editForm.phone}
                  onChange={handleEditChange}
                  placeholder="03XX-XXXXXXX"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    backgroundColor: '#fdf2f5',
                    outline: 'none',
                    color: '#4a1a2a',
                    boxSizing: 'border-box'
                  }}
                  disabled={saving}
                />
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  marginBottom: '4px'
                }}>
                  Address
                </label>
                <input
                  type="text"
                  name="address"
                  value={editForm.address}
                  onChange={handleEditChange}
                  placeholder="Street address"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    backgroundColor: '#fdf2f5',
                    outline: 'none',
                    color: '#4a1a2a',
                    boxSizing: 'border-box'
                  }}
                  disabled={saving}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#4a1a2a',
                    marginBottom: '4px'
                  }}>
                    City
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={editForm.city}
                    onChange={handleEditChange}
                    placeholder="City"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      backgroundColor: '#fdf2f5',
                      outline: 'none',
                      color: '#4a1a2a',
                      boxSizing: 'border-box'
                    }}
                    disabled={saving}
                  />
                </div>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#4a1a2a',
                    marginBottom: '4px'
                  }}>
                    ZIP Code
                  </label>
                  <input
                    type="text"
                    name="zipCode"
                    value={editForm.zipCode}
                    onChange={handleEditChange}
                    placeholder="ZIP Code"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      backgroundColor: '#fdf2f5',
                      outline: 'none',
                      color: '#4a1a2a',
                      boxSizing: 'border-box'
                    }}
                    disabled={saving}
                  />
                </div>
              </div>

              <div style={{
                display: 'flex',
                gap: '12px',
                marginTop: '10px'
              }}>
                <button
                  onClick={() => setShowEditModal(false)}
                  style={{
                    padding: '12px 25px',
                    backgroundColor: 'transparent',
                    color: '#5d3a4a',
                    border: '1px solid #fce4ec',
                    borderRadius: '12px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    flex: 1
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateProfile}
                  disabled={saving}
                  style={{
                    padding: '12px 30px',
                    backgroundColor: saving ? '#f8bbd0' : '#d81b60',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    cursor: saving ? 'not-allowed' : 'pointer',
                    flex: 2,
                    boxShadow: saving ? 'none' : '0 4px 20px rgba(216,27,96,0.25)',
                    opacity: saving ? 0.6 : 1
                  }}
                >
                  {saving ? '⏳ Saving...' : '💾 Save Changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== CHANGE PASSWORD MODAL ===== */}
      {showPasswordModal && (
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
        onClick={() => setShowPasswordModal(false)}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            maxWidth: '500px',
            width: '100%',
            maxHeight: '90vh',
            overflow: 'auto',
            padding: '35px',
            position: 'relative',
            boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
          }}
          onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setShowPasswordModal(false)}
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

            <h2 style={{
              fontSize: '24px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '5px'
            }}>
              🔒 Change Password
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Update your account password
            </p>

            <div style={{ display: 'grid', gap: '15px' }}>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  marginBottom: '4px'
                }}>
                  Current Password *
                </label>
                <input
                  type="password"
                  name="currentPassword"
                  value={passwordForm.currentPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter current password"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    backgroundColor: '#fdf2f5',
                    outline: 'none',
                    color: '#4a1a2a',
                    boxSizing: 'border-box'
                  }}
                  disabled={saving}
                />
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  marginBottom: '4px'
                }}>
                  New Password *
                </label>
                <input
                  type="password"
                  name="newPassword"
                  value={passwordForm.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter new password (min 6 chars)"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    backgroundColor: '#fdf2f5',
                    outline: 'none',
                    color: '#4a1a2a',
                    boxSizing: 'border-box'
                  }}
                  disabled={saving}
                />
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  marginBottom: '4px'
                }}>
                  Confirm New Password *
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={passwordForm.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="Confirm new password"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    backgroundColor: '#fdf2f5',
                    outline: 'none',
                    color: '#4a1a2a',
                    boxSizing: 'border-box'
                  }}
                  disabled={saving}
                />
              </div>

              <div style={{
                display: 'flex',
                gap: '12px',
                marginTop: '10px'
              }}>
                <button
                  onClick={() => setShowPasswordModal(false)}
                  style={{
                    padding: '12px 25px',
                    backgroundColor: 'transparent',
                    color: '#5d3a4a',
                    border: '1px solid #fce4ec',
                    borderRadius: '12px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    flex: 1
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleChangePassword}
                  disabled={saving}
                  style={{
                    padding: '12px 30px',
                    backgroundColor: saving ? '#f8bbd0' : '#d81b60',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    cursor: saving ? 'not-allowed' : 'pointer',
                    flex: 2,
                    boxShadow: saving ? 'none' : '0 4px 20px rgba(216,27,96,0.25)',
                    opacity: saving ? 0.6 : 1
                  }}
                >
                  {saving ? '⏳ Updating...' : '🔒 Update Password'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;