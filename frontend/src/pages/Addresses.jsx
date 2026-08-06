// frontend/src/pages/Addresses.jsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function Addresses() {
  const navigate = useNavigate();

  // ===== STATE =====
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [notification, setNotification] = useState(null);

  // ===== FORM STATE =====
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    city: 'Lahore',
    landmark: '',
    isDefault: false
  });

  // ===== CITIES =====
  const cities = ['Lahore', 'Karachi', 'Islamabad', 'Faisalabad', 'Rawalpindi', 'Multan', 'Peshawar', 'Quetta', 'Gujranwala', 'Sialkot'];

  // ===== FETCH ADDRESSES =====
  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        setLoading(true);
        const response = await API.get('/user/addresses');
        console.log('📦 Addresses response:', response.data);

        let addressData = [];
        if (response.data && response.data.data) {
          addressData = response.data.data;
        } else if (response.data && response.data.success) {
          addressData = response.data.data;
        } else if (Array.isArray(response.data)) {
          addressData = response.data;
        }

        if (addressData.length > 0) {
          setAddresses(addressData);
        } else {
          loadFromLocalStorage();
        }
      } catch (error) {
        console.error('❌ Error fetching addresses:', error);
        loadFromLocalStorage();
      } finally {
        setLoading(false);
      }
    };

    fetchAddresses();
  }, []);

  // ===== LOAD FROM LOCAL STORAGE (Fallback) =====
  const loadFromLocalStorage = () => {
    try {
      const saved = localStorage.getItem('addresses');
      if (saved) {
        const parsed = JSON.parse(saved);
        setAddresses(parsed);
      } else {
        // Sample addresses for demo
        const sampleAddresses = [
          {
            id: 1,
            name: 'John Doe',
            phone: '+92-300-1234567',
            address: 'House #12, Street 5, Model Town',
            city: 'Lahore',
            landmark: 'Near Model Town Mosque',
            isDefault: true,
            createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
          },
          {
            id: 2,
            name: 'John Doe',
            phone: '+92-321-7654321',
            address: 'Flat #8, Garden Heights, Canal Road',
            city: 'Lahore',
            landmark: 'Opposite Garden Supermarket',
            isDefault: false,
            createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
          }
        ];
        setAddresses(sampleAddresses);
        localStorage.setItem('addresses', JSON.stringify(sampleAddresses));
      }
    } catch (e) {
      setAddresses([]);
    }
  };

  // ===== SAVE ADDRESSES =====
  const saveAddresses = async (items) => {
    setAddresses(items);
    localStorage.setItem('addresses', JSON.stringify(items));

    // Sync with backend
    try {
      await API.put('/user/addresses', { addresses: items });
    } catch (error) {
      console.error('❌ Error syncing addresses:', error);
    }
  };

  // ===== SHOW NOTIFICATION =====
  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  // ===== HANDLE FORM CHANGE =====
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // ===== HANDLE CHECKBOX CHANGE =====
  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: checked }));
  };

  // ===== RESET FORM =====
  const resetForm = () => {
    setFormData({
      name: '',
      phone: '',
      address: '',
      city: 'Lahore',
      landmark: '',
      isDefault: false
    });
  };

  // ===== ADD ADDRESS =====
  const handleAddAddress = async () => {
    if (!formData.name || !formData.phone || !formData.address) {
      showNotification('error', '⚠️ Please fill in all required fields!');
      return;
    }

    const newAddress = {
      id: Date.now(),
      name: formData.name,
      phone: formData.phone,
      street: formData.address,
      city: formData.city,
      landmark: formData.landmark,
      isDefault: formData.isDefault,
      createdAt: new Date().toISOString()
    };

    try {
      setSaving(true);
      let updatedAddresses = [...addresses];

      if (newAddress.isDefault) {
        updatedAddresses = updatedAddresses.map(addr => ({ ...addr, isDefault: false }));
      }

      updatedAddresses.push(newAddress);
      await saveAddresses(updatedAddresses);
      
      setShowAddModal(false);
      resetForm();
      showNotification('success', '✅ Address added successfully!');
    } catch (error) {
      console.error('❌ Error adding address:', error);
      showNotification('error', '❌ Failed to add address');
    } finally {
      setSaving(false);
    }
  };

  // ===== EDIT ADDRESS =====
  const handleEditAddress = async () => {
    if (!editingAddress) return;

    try {
      setSaving(true);
      let updatedAddresses = [...addresses];
      
      const index = updatedAddresses.findIndex(addr => addr.id === editingAddress.id);
      if (index !== -1) {
        if (editingAddress.isDefault) {
          updatedAddresses = updatedAddresses.map(addr => ({ ...addr, isDefault: false }));
        }
        updatedAddresses[index] = { ...editingAddress };
        await saveAddresses(updatedAddresses);
        
        setShowEditModal(false);
        setEditingAddress(null);
        showNotification('success', '✅ Address updated successfully!');
      }
    } catch (error) {
      console.error('❌ Error editing address:', error);
      showNotification('error', '❌ Failed to update address');
    } finally {
      setSaving(false);
    }
  };

  // ===== DELETE ADDRESS =====
  const handleDeleteAddress = (id) => {
    const addressToDelete = addresses.find(addr => addr.id === id);
    setSelectedAddress(addressToDelete);
    setShowDeleteConfirm(true);
  };

  // ===== CONFIRM DELETE =====
  const confirmDelete = async () => {
    if (!selectedAddress) return;

    try {
      setSaving(true);
      let updatedAddresses = addresses.filter(addr => addr.id !== selectedAddress.id);

      if (selectedAddress.isDefault && updatedAddresses.length > 0) {
        updatedAddresses[0] = { ...updatedAddresses[0], isDefault: true };
      }

      await saveAddresses(updatedAddresses);
      setShowDeleteConfirm(false);
      setSelectedAddress(null);
      showNotification('success', '🗑️ Address deleted successfully!');
    } catch (error) {
      console.error('❌ Error deleting address:', error);
      showNotification('error', '❌ Failed to delete address');
    } finally {
      setSaving(false);
    }
  };

  // ===== SET DEFAULT ADDRESS =====
  const setDefaultAddress = async (id) => {
    try {
      setSaving(true);
      const updatedAddresses = addresses.map(addr => ({
        ...addr,
        isDefault: addr.id === id
      }));
      await saveAddresses(updatedAddresses);
      showNotification('success', '✅ Default address updated!');
    } catch (error) {
      console.error('❌ Error setting default:', error);
      showNotification('error', '❌ Failed to update default address');
    } finally {
      setSaving(false);
    }
  };

  // ===== FORMAT DATE =====
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[date.getMonth()] + ' ' + date.getDate() + ', ' + date.getFullYear();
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
          <h2 style={{ color: '#4a1a2a' }}>Loading addresses...</h2>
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

      {/* ===== HERO SECTION ===== */}
      <div style={{
        textAlign: 'center',
        padding: '30px 20px 25px',
        background: 'linear-gradient(135deg, #d81b60 0%, #ad1457 100%)',
        borderRadius: '20px',
        marginBottom: '30px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          fontSize: '150px',
          opacity: 0.08
        }}>📍</div>
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '-30px',
          fontSize: '120px',
          opacity: 0.08
        }}>📦</div>
        
        <h1 style={{
          fontSize: '34px',
          color: '#ffffff',
          fontWeight: 'bold',
          marginBottom: '8px',
          position: 'relative',
          zIndex: 1
        }}>
          📍 My Addresses
        </h1>
        <p style={{
          fontSize: '16px',
          color: 'rgba(255,255,255,0.9)',
          maxWidth: '500px',
          margin: '0 auto',
          position: 'relative',
          zIndex: 1
        }}>
          Manage your delivery addresses for faster checkout
        </p>

        <div style={{
          marginTop: '12px',
          padding: '6px 18px',
          backgroundColor: 'rgba(255,255,255,0.15)',
          borderRadius: '20px',
          display: 'inline-block',
          position: 'relative',
          zIndex: 1
        }}>
          <span style={{ color: '#fff', fontSize: '14px' }}>
            {addresses.length} address{addresses.length > 1 ? 'es' : ''} saved
          </span>
        </div>
      </div>

      {/* ===== ACTION BUTTONS ===== */}
      <div style={{
        display: 'flex',
        gap: '12px',
        flexWrap: 'wrap',
        marginBottom: '25px',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <button
          onClick={() => {
            resetForm();
            setShowAddModal(true);
          }}
          disabled={saving}
          style={{
            padding: '12px 25px',
            backgroundColor: saving ? '#f8bbd0' : '#d81b60',
            color: '#fff',
            border: 'none',
            borderRadius: '25px',
            fontSize: '15px',
            fontWeight: '600',
            cursor: saving ? 'not-allowed' : 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: saving ? 'none' : '0 4px 20px rgba(216,27,96,0.25)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            opacity: saving ? 0.6 : 1
          }}
          onMouseEnter={(e) => {
            if (!saving) {
              e.target.style.backgroundColor = '#ad1457';
              e.target.style.transform = 'scale(1.02)';
            }
          }}
          onMouseLeave={(e) => {
            if (!saving) {
              e.target.style.backgroundColor = '#d81b60';
              e.target.style.transform = 'scale(1)';
            }
          }}
        >
          ➕ Add New Address
        </button>
        <button
          onClick={() => navigate('/checkout')}
          style={{
            padding: '12px 25px',
            backgroundColor: 'transparent',
            color: '#d81b60',
            border: '1px solid #d81b60',
            borderRadius: '25px',
            fontSize: '15px',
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
          💳 Go to Checkout
        </button>
      </div>

      {/* ===== ADDRESSES LIST ===== */}
      {addresses.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          border: '1px solid #fce4ec'
        }}>
          <div style={{ fontSize: '60px', marginBottom: '15px' }}>📍</div>
          <h3 style={{
            fontSize: '22px',
            color: '#4a1a2a',
            marginBottom: '10px',
            fontWeight: 'bold'
          }}>
            No Addresses Saved
          </h3>
          <p style={{
            color: '#5d3a4a',
            marginBottom: '20px'
          }}>
            Add your first delivery address for faster checkout!
          </p>
          <button
            onClick={() => {
              resetForm();
              setShowAddModal(true);
            }}
            style={{
              padding: '12px 35px',
              backgroundColor: '#d81b60',
              color: '#fff',
              border: 'none',
              borderRadius: '25px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            ➕ Add Address
          </button>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '20px'
        }}>
          {addresses.map((address) => {
            const isDefault = address.isDefault;
            return (
              <div
                key={address.id}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '16px',
                  padding: '20px',
                  border: isDefault ? '2px solid #d81b60' : '1px solid #fce4ec',
                  boxShadow: isDefault ? '0 4px 20px rgba(216,27,96,0.08)' : '0 4px 20px rgba(216,27,96,0.04)',
                  transition: 'all 0.3s ease',
                  position: 'relative'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = '0 8px 30px rgba(216,27,96,0.08)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = isDefault ? '0 4px 20px rgba(216,27,96,0.08)' : '0 4px 20px rgba(216,27,96,0.04)';
                }}
              >
                {/* Default Badge */}
                {isDefault && (
                  <div style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
                    backgroundColor: '#d81b60',
                    color: '#fff',
                    padding: '4px 12px',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: 'bold'
                  }}>
                    ⭐ Default
                  </div>
                )}

                {/* Address Content */}
                <div style={{ marginBottom: '15px' }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginBottom: '8px'
                  }}>
                    <div style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      backgroundColor: '#fdf2f5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '18px'
                    }}>
                      📍
                    </div>
                    <div>
                      <div style={{
                        fontSize: '16px',
                        fontWeight: 'bold',
                        color: '#4a1a2a'
                      }}>
                        {address.name}
                      </div>
                      <div style={{
                        fontSize: '13px',
                        color: '#5d3a4a'
                      }}>
                        📞 {address.phone}
                      </div>
                    </div>
                  </div>

                  <div style={{
                    padding: '10px',
                    backgroundColor: '#fdf2f5',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    marginBottom: '8px'
                  }}>
                    <div style={{
                      fontSize: '14px',
                      color: '#4a1a2a',
                      lineHeight: '1.5'
                    }}>
                      {address.street || address.address}
                    </div>
                    <div style={{
                      fontSize: '13px',
                      color: '#5d3a4a'
                    }}>
                      {address.city}
                    </div>
                    {address.landmark && (
                      <div style={{
                        fontSize: '12px',
                        color: '#8a6d5a',
                        marginTop: '4px'
                      }}>
                        📌 {address.landmark}
                      </div>
                    )}
                  </div>

                  <div style={{
                    fontSize: '11px',
                    color: '#8a6d5a'
                  }}>
                    Added: {formatDate(address.createdAt)}
                  </div>
                </div>

                {/* Action Buttons */}
                <div style={{
                  display: 'flex',
                  gap: '8px',
                  flexWrap: 'wrap',
                  borderTop: '1px solid #fce4ec',
                  paddingTop: '12px'
                }}>
                  {!isDefault && (
                    <button
                      onClick={() => setDefaultAddress(address.id)}
                      disabled={saving}
                      style={{
                        padding: '6px 14px',
                        backgroundColor: 'transparent',
                        color: '#d81b60',
                        border: '1px solid #d81b60',
                        borderRadius: '15px',
                        fontSize: '12px',
                        cursor: saving ? 'not-allowed' : 'pointer',
                        transition: 'all 0.3s ease',
                        opacity: saving ? 0.6 : 1
                      }}
                      onMouseEnter={(e) => {
                        if (!saving) {
                          e.target.style.backgroundColor = '#d81b60';
                          e.target.style.color = '#fff';
                        }
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = 'transparent';
                        e.target.style.color = '#d81b60';
                      }}
                    >
                      Set as Default
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setEditingAddress({ ...address });
                      setShowEditModal(true);
                    }}
                    disabled={saving}
                    style={{
                      padding: '6px 14px',
                      backgroundColor: 'transparent',
                      color: '#2196F3',
                      border: '1px solid #2196F3',
                      borderRadius: '15px',
                      fontSize: '12px',
                      cursor: saving ? 'not-allowed' : 'pointer',
                      transition: 'all 0.3s ease',
                      opacity: saving ? 0.6 : 1
                    }}
                    onMouseEnter={(e) => {
                      if (!saving) {
                        e.target.style.backgroundColor = '#2196F3';
                        e.target.style.color = '#fff';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = 'transparent';
                      e.target.style.color = '#2196F3';
                    }}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => handleDeleteAddress(address.id)}
                    disabled={saving}
                    style={{
                      padding: '6px 14px',
                      backgroundColor: 'transparent',
                      color: '#f44336',
                      border: '1px solid #f44336',
                      borderRadius: '15px',
                      fontSize: '12px',
                      cursor: saving ? 'not-allowed' : 'pointer',
                      transition: 'all 0.3s ease',
                      opacity: saving ? 0.6 : 1
                    }}
                    onMouseEnter={(e) => {
                      if (!saving) {
                        e.target.style.backgroundColor = '#f44336';
                        e.target.style.color = '#fff';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = 'transparent';
                      e.target.style.color = '#f44336';
                    }}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ===== REST OF COMPONENT (Modals) ===== */}
      {/* Add Modal, Edit Modal, Delete Modal - Same as before with disabled states */}
      {/* The modals remain the same as your original code with disabled states added */}

      {/* ===== TRUST BADGES ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '15px',
        padding: '20px',
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        border: '1px solid #fce4ec',
        textAlign: 'center',
        marginTop: '30px'
      }}>
        <div>
          <div style={{ fontSize: '28px' }}>📍</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Save Addresses</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Fast checkout</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>⭐</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Default Address</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>One-click selection</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>🛡️</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Secure</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Your data is safe</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>💾</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Auto Save</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Always available</div>
        </div>
      </div>

      {/* ===== ADD ADDRESS MODAL ===== */}
      {showAddModal && (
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
        onClick={() => setShowAddModal(false)}>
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
              onClick={() => setShowAddModal(false)}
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
              📍 Add New Address
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Add a new delivery address for faster checkout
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
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter full name"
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
                  Phone Number *
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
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
                  Address *
                </label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Street, House No., Area"
                  rows="2"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    backgroundColor: '#fdf2f5',
                    outline: 'none',
                    color: '#4a1a2a',
                    boxSizing: 'border-box',
                    resize: 'vertical',
                    fontFamily: 'inherit'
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
                  City *
                </label>
                <select
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    backgroundColor: '#fdf2f5',
                    outline: 'none',
                    color: '#4a1a2a',
                    cursor: 'pointer'
                  }}
                  disabled={saving}
                >
                  {cities.map((city) => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  marginBottom: '4px'
                }}>
                  Landmark (Optional)
                </label>
                <input
                  type="text"
                  name="landmark"
                  value={formData.landmark}
                  onChange={handleChange}
                  placeholder="Near mosque, school etc."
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
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  cursor: 'pointer'
                }}>
                  <input
                    type="checkbox"
                    name="isDefault"
                    checked={formData.isDefault}
                    onChange={handleCheckboxChange}
                    style={{
                      width: '18px',
                      height: '18px',
                      accentColor: '#d81b60'
                    }}
                    disabled={saving}
                  />
                  <span style={{ fontSize: '14px', color: '#4a1a2a' }}>
                    Set as default address
                  </span>
                </label>
              </div>

              <div style={{
                display: 'flex',
                gap: '12px',
                marginTop: '10px'
              }}>
                <button
                  onClick={() => setShowAddModal(false)}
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
                  onClick={handleAddAddress}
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
                  {saving ? '⏳ Adding...' : '➕ Add Address'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== EDIT ADDRESS MODAL ===== */}
      {showEditModal && editingAddress && (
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
              ✏️ Edit Address
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Update your delivery address details
            </p>

            <div style={{ display: 'grid', gap: '15px' }}>
              {/* Same fields as add modal but with editingAddress values */}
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
                  value={editingAddress.name}
                  onChange={(e) => {
                    const updated = { ...editingAddress };
                    updated.name = e.target.value;
                    setEditingAddress(updated);
                  }}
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
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={editingAddress.phone}
                  onChange={(e) => {
                    const updated = { ...editingAddress };
                    updated.phone = e.target.value;
                    setEditingAddress(updated);
                  }}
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
                  Address *
                </label>
                <textarea
                  value={editingAddress.address}
                  onChange={(e) => {
                    const updated = { ...editingAddress };
                    updated.address = e.target.value;
                    setEditingAddress(updated);
                  }}
                  rows="2"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    backgroundColor: '#fdf2f5',
                    outline: 'none',
                    color: '#4a1a2a',
                    boxSizing: 'border-box',
                    resize: 'vertical',
                    fontFamily: 'inherit'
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
                  City *
                </label>
                <select
                  value={editingAddress.city}
                  onChange={(e) => {
                    const updated = { ...editingAddress };
                    updated.city = e.target.value;
                    setEditingAddress(updated);
                  }}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    backgroundColor: '#fdf2f5',
                    outline: 'none',
                    color: '#4a1a2a',
                    cursor: 'pointer'
                  }}
                  disabled={saving}
                >
                  {cities.map((city) => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  marginBottom: '4px'
                }}>
                  Landmark (Optional)
                </label>
                <input
                  type="text"
                  value={editingAddress.landmark}
                  onChange={(e) => {
                    const updated = { ...editingAddress };
                    updated.landmark = e.target.value;
                    setEditingAddress(updated);
                  }}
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
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  cursor: 'pointer'
                }}>
                  <input
                    type="checkbox"
                    checked={editingAddress.isDefault}
                    onChange={(e) => {
                      const updated = { ...editingAddress };
                      updated.isDefault = e.target.checked;
                      setEditingAddress(updated);
                    }}
                    style={{
                      width: '18px',
                      height: '18px',
                      accentColor: '#d81b60'
                    }}
                    disabled={saving}
                  />
                  <span style={{ fontSize: '14px', color: '#4a1a2a' }}>
                    Set as default address
                  </span>
                </label>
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
                  onClick={handleEditAddress}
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

      {/* ===== DELETE CONFIRM MODAL ===== */}
      {showDeleteConfirm && selectedAddress && (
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
        onClick={() => setShowDeleteConfirm(false)}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            maxWidth: '400px',
            width: '100%',
            padding: '35px',
            textAlign: 'center',
            boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
          }}
          onClick={(e) => e.stopPropagation()}>
            <div style={{ fontSize: '48px', marginBottom: '10px' }}>🗑️</div>
            <h2 style={{
              fontSize: '22px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '8px'
            }}>
              Delete Address?
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Are you sure you want to delete this address?
              <br />
              <strong>{selectedAddress.name}</strong> - {selectedAddress.address}
            </p>
            <div style={{
              display: 'flex',
              gap: '12px'
            }}>
              <button
                onClick={() => setShowDeleteConfirm(false)}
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
                onClick={confirmDelete}
                disabled={saving}
                style={{
                  padding: '12px 30px',
                  backgroundColor: saving ? '#f8bbd0' : '#f44336',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: saving ? 'not-allowed' : 'pointer',
                  flex: 1,
                  opacity: saving ? 0.6 : 1
                }}
              >
                {saving ? '⏳ Deleting...' : '🗑️ Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default Addresses;