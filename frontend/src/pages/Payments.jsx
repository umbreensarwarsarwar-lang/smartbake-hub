// frontend/src/pages/Payments.jsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function Payments() {
  const navigate = useNavigate();

  // ===== STATE =====
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showPaymentType, setShowPaymentType] = useState('card');
  const [notification, setNotification] = useState(null);

  // ===== FORM STATE =====
  const [formData, setFormData] = useState({
    type: 'card',
    cardNumber: '',
    cardHolder: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: '',
    easypaisaNumber: '',
    jazzcashNumber: '',
    bankName: '',
    accountNumber: '',
    isDefault: false
  });

  // ===== PAYMENT TYPES =====
  const paymentTypes = [
    { id: 'card', label: 'Credit/Debit Card', icon: '💳' },
    { id: 'easypaisa', label: 'EasyPaisa', icon: '📱' },
    { id: 'jazzcash', label: 'JazzCash', icon: '📱' },
    { id: 'bank', label: 'Bank Transfer', icon: '🏦' }
  ];

  // ===== MONTHS & YEARS =====
  const months = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];

  const getYears = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = 0; i < 10; i++) {
      years.push(String(currentYear + i));
    }
    return years;
  };
  const years = getYears();

  // ===== FETCH PAYMENTS =====
  useEffect(() => {
    const fetchPayments = async () => {
      try {
        setLoading(true);
        const response = await API.get('/user/payment-methods');
        console.log('📦 Payment methods response:', response.data);

        let paymentData = [];
        if (response.data && response.data.data) {
          paymentData = response.data.data;
        } else if (response.data && response.data.success) {
          paymentData = response.data.data;
        } else if (Array.isArray(response.data)) {
          paymentData = response.data;
        }

        if (paymentData.length > 0) {
          setPayments(paymentData);
        } else {
          loadFromLocalStorage();
        }
      } catch (error) {
        console.error('❌ Error fetching payments:', error);
        loadFromLocalStorage();
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, []);

  // ===== LOAD FROM LOCAL STORAGE (Fallback) =====
  const loadFromLocalStorage = () => {
    try {
      const saved = localStorage.getItem('payments');
      if (saved) {
        const parsed = JSON.parse(saved);
        setPayments(parsed);
      } else {
        // Sample payments for demo
        const samplePayments = [
          {
            id: 1,
            type: 'card',
            cardNumber: '4111111111111111',
            cardHolder: 'John Doe',
            expiryMonth: '12',
            expiryYear: '2026',
            isDefault: true,
            createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
          },
          {
            id: 2,
            type: 'easypaisa',
            easypaisaNumber: '03XX-XXXXXXX',
            isDefault: false,
            createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
          }
        ];
        setPayments(samplePayments);
        localStorage.setItem('payments', JSON.stringify(samplePayments));
      }
    } catch (e) {
      setPayments([]);
    }
  };

  // ===== SAVE PAYMENTS =====
  const savePayments = async (items) => {
    setPayments(items);
    localStorage.setItem('payments', JSON.stringify(items));

    // Sync with backend
    try {
      await API.put('/user/payment-methods', { paymentMethods: items });
    } catch (error) {
      console.error('❌ Error syncing payments:', error);
    }
  };

  // ===== HANDLE FORM CHANGE =====
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // ===== HANDLE PAYMENT TYPE CHANGE =====
  const handlePaymentTypeChange = (type) => {
    setShowPaymentType(type);
    setFormData(prev => ({ ...prev, type: type }));
  };

  // ===== HANDLE CHECKBOX CHANGE =====
  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: checked }));
  };

  // ===== RESET FORM =====
  const resetForm = () => {
    setFormData({
      type: 'card',
      cardNumber: '',
      cardHolder: '',
      expiryMonth: '',
      expiryYear: '',
      cvv: '',
      easypaisaNumber: '',
      jazzcashNumber: '',
      bankName: '',
      accountNumber: '',
      isDefault: false
    });
    setShowPaymentType('card');
  };

  // ===== MASK CARD NUMBER =====
  const maskCardNumber = (number) => {
    if (!number) return '';
    const last4 = number.slice(-4);
    return '•••• •••• •••• ' + last4;
  };

  // ===== GET PAYMENT TYPE LABEL =====
  const getPaymentTypeLabel = (type) => {
    const found = paymentTypes.find(p => p.id === type);
    return found ? found.label : type;
  };

  // ===== GET PAYMENT ICON =====
  const getPaymentIcon = (type) => {
    const found = paymentTypes.find(p => p.id === type);
    return found ? found.icon : '💳';
  };

  // ===== VALIDATE CARD NUMBER =====
  const validateCardNumber = (number) => {
    const cleaned = number.replace(/\s/g, '');
    return cleaned.length >= 13 && cleaned.length <= 19;
  };

  // ===== SHOW NOTIFICATION =====
  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  // ===== ADD PAYMENT =====
  const handleAddPayment = async () => {
    const newPayment = {
      id: Date.now(),
      type: formData.type,
      isDefault: formData.isDefault,
      createdAt: new Date().toISOString()
    };

    if (formData.type === 'card') {
      if (!formData.cardNumber || !formData.cardHolder || !formData.expiryMonth || !formData.expiryYear) {
        showNotification('error', '⚠️ Please fill in all card details!');
        return;
      }
      if (!validateCardNumber(formData.cardNumber)) {
        showNotification('error', '⚠️ Please enter a valid card number!');
        return;
      }
      newPayment.cardNumber = formData.cardNumber;
      newPayment.cardHolder = formData.cardHolder;
      newPayment.expiryMonth = formData.expiryMonth;
      newPayment.expiryYear = formData.expiryYear;
    } else if (formData.type === 'easypaisa') {
      if (!formData.easypaisaNumber) {
        showNotification('error', '⚠️ Please enter your EasyPaisa number!');
        return;
      }
      newPayment.easypaisaNumber = formData.easypaisaNumber;
    } else if (formData.type === 'jazzcash') {
      if (!formData.jazzcashNumber) {
        showNotification('error', '⚠️ Please enter your JazzCash number!');
        return;
      }
      newPayment.jazzcashNumber = formData.jazzcashNumber;
    } else if (formData.type === 'bank') {
      if (!formData.bankName || !formData.accountNumber) {
        showNotification('error', '⚠️ Please fill in all bank details!');
        return;
      }
      newPayment.bankName = formData.bankName;
      newPayment.accountNumber = formData.accountNumber;
    }

    try {
      setSaving(true);
      let updatedPayments = [...payments];

      if (newPayment.isDefault) {
        updatedPayments = updatedPayments.map(p => ({ ...p, isDefault: false }));
      }

      updatedPayments.push(newPayment);
      await savePayments(updatedPayments);
      
      setShowAddModal(false);
      resetForm();
      showNotification('success', '✅ Payment method added successfully!');
    } catch (error) {
      console.error('❌ Error adding payment:', error);
      showNotification('error', '❌ Failed to add payment method');
    } finally {
      setSaving(false);
    }
  };

  // ===== EDIT PAYMENT =====
  const handleEditPayment = async () => {
    if (!editingPayment) return;

    try {
      setSaving(true);
      let updatedPayments = [...payments];
      
      const index = updatedPayments.findIndex(p => p.id === editingPayment.id);
      if (index !== -1) {
        if (editingPayment.isDefault) {
          updatedPayments = updatedPayments.map(p => ({ ...p, isDefault: false }));
        }
        updatedPayments[index] = { ...editingPayment };
        await savePayments(updatedPayments);
        
        setShowEditModal(false);
        setEditingPayment(null);
        showNotification('success', '✅ Payment method updated successfully!');
      }
    } catch (error) {
      console.error('❌ Error editing payment:', error);
      showNotification('error', '❌ Failed to update payment method');
    } finally {
      setSaving(false);
    }
  };

  // ===== DELETE PAYMENT =====
  const handleDeletePayment = (id) => {
    const paymentToDelete = payments.find(p => p.id === id);
    setSelectedPayment(paymentToDelete);
    setShowDeleteConfirm(true);
  };

  // ===== CONFIRM DELETE =====
  const confirmDelete = async () => {
    if (!selectedPayment) return;

    try {
      setSaving(true);
      let updatedPayments = payments.filter(p => p.id !== selectedPayment.id);

      if (selectedPayment.isDefault && updatedPayments.length > 0) {
        updatedPayments[0] = { ...updatedPayments[0], isDefault: true };
      }

      await savePayments(updatedPayments);
      setShowDeleteConfirm(false);
      setSelectedPayment(null);
      showNotification('success', '🗑️ Payment method deleted successfully!');
    } catch (error) {
      console.error('❌ Error deleting payment:', error);
      showNotification('error', '❌ Failed to delete payment method');
    } finally {
      setSaving(false);
    }
  };

  // ===== SET DEFAULT PAYMENT =====
  const setDefaultPayment = async (id) => {
    try {
      setSaving(true);
      const updatedPayments = payments.map(p => ({
        ...p,
        isDefault: p.id === id
      }));
      await savePayments(updatedPayments);
      showNotification('success', '✅ Default payment method updated!');
    } catch (error) {
      console.error('❌ Error setting default:', error);
      showNotification('error', '❌ Failed to update default payment');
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
          <h2 style={{ color: '#4a1a2a' }}>Loading payment methods...</h2>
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
        }}>💳</div>
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '-30px',
          fontSize: '120px',
          opacity: 0.08
        }}>💰</div>
        
        <h1 style={{
          fontSize: '34px',
          color: '#ffffff',
          fontWeight: 'bold',
          marginBottom: '8px',
          position: 'relative',
          zIndex: 1
        }}>
          💳 Payment Methods
        </h1>
        <p style={{
          fontSize: '16px',
          color: 'rgba(255,255,255,0.9)',
          maxWidth: '500px',
          margin: '0 auto',
          position: 'relative',
          zIndex: 1
        }}>
          Manage your payment methods for faster checkout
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
            {payments.length} payment method{payments.length > 1 ? 's' : ''} saved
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
          style={{
            padding: '12px 25px',
            backgroundColor: '#d81b60',
            color: '#fff',
            border: 'none',
            borderRadius: '25px',
            fontSize: '15px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 20px rgba(216,27,96,0.25)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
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
          ➕ Add Payment Method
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

      {/* ===== PAYMENT METHODS LIST ===== */}
      {payments.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          border: '1px solid #fce4ec'
        }}>
          <div style={{ fontSize: '60px', marginBottom: '15px' }}>💳</div>
          <h3 style={{
            fontSize: '22px',
            color: '#4a1a2a',
            marginBottom: '10px',
            fontWeight: 'bold'
          }}>
            No Payment Methods Saved
          </h3>
          <p style={{
            color: '#5d3a4a',
            marginBottom: '20px'
          }}>
            Add your first payment method for faster checkout!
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
            ➕ Add Payment Method
          </button>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '20px'
        }}>
          {payments.map((payment) => {
            const isDefault = payment.isDefault;
            return (
              <div
                key={payment.id}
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

                {/* Payment Content */}
                <div style={{ marginBottom: '15px' }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginBottom: '8px'
                  }}>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '12px',
                      backgroundColor: '#fdf2f5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '24px',
                      border: '1px solid #fce4ec'
                    }}>
                      {getPaymentIcon(payment.type)}
                    </div>
                    <div>
                      <div style={{
                        fontSize: '16px',
                        fontWeight: 'bold',
                        color: '#4a1a2a'
                      }}>
                        {getPaymentTypeLabel(payment.type)}
                      </div>
                      {payment.type === 'card' && (
                        <div style={{
                          fontSize: '14px',
                          color: '#5d3a4a'
                        }}>
                          {maskCardNumber(payment.cardNumber)}
                          <br />
                          <span style={{ fontSize: '12px', color: '#8a6d5a' }}>
                            {payment.cardHolder} • {payment.expiryMonth}/{payment.expiryYear}
                          </span>
                        </div>
                      )}
                      {payment.type === 'easypaisa' && (
                        <div style={{
                          fontSize: '14px',
                          color: '#5d3a4a'
                        }}>
                          📱 {payment.easypaisaNumber}
                        </div>
                      )}
                      {payment.type === 'jazzcash' && (
                        <div style={{
                          fontSize: '14px',
                          color: '#5d3a4a'
                        }}>
                          📱 {payment.jazzcashNumber}
                        </div>
                      )}
                      {payment.type === 'bank' && (
                        <div style={{
                          fontSize: '14px',
                          color: '#5d3a4a'
                        }}>
                          🏦 {payment.bankName}
                          <br />
                          <span style={{ fontSize: '12px', color: '#8a6d5a' }}>
                            Account: {payment.accountNumber}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{
                    fontSize: '11px',
                    color: '#8a6d5a'
                  }}>
                    Added: {formatDate(payment.createdAt)}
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
                      onClick={() => setDefaultPayment(payment.id)}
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
                      setEditingPayment({ ...payment });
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
                    onClick={() => handleDeletePayment(payment.id)}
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

      {/* ===== REST OF THE COMPONENT (Modals remain same) ===== */}
      {/* Add Modal, Edit Modal, Delete Modal - Same as before with disabled states */}
      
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
          <div style={{ fontSize: '28px' }}>💳</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Save Cards</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Fast checkout</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>🔒</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Secure</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Encrypted data</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>⭐</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Default Method</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>One-click selection</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>📱</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Multiple Options</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Card, Easypaisa, JazzCash</div>
        </div>
      </div>

      {/* ===== ADD PAYMENT MODAL ===== */}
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
              ➕ Add Payment Method
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Save your payment method for faster checkout
            </p>

            {/* Payment Type Selection */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
              gap: '8px',
              marginBottom: '20px'
            }}>
              {paymentTypes.map((type) => {
                const isSelected = showPaymentType === type.id;
                return (
                  <button
                    key={type.id}
                    onClick={() => handlePaymentTypeChange(type.id)}
                    disabled={saving}
                    style={{
                      padding: '10px',
                      backgroundColor: isSelected ? '#d81b60' : '#fdf2f5',
                      color: isSelected ? '#ffffff' : '#4a1a2a',
                      border: isSelected ? 'none' : '1px solid #fce4ec',
                      borderRadius: '10px',
                      cursor: saving ? 'not-allowed' : 'pointer',
                      fontSize: '12px',
                      fontWeight: isSelected ? '600' : '500',
                      transition: 'all 0.3s ease',
                      opacity: saving ? 0.6 : 1
                    }}
                  >
                    <div style={{ fontSize: '24px' }}>{type.icon}</div>
                    {type.label}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'grid', gap: '15px' }}>
              {/* Card Details */}
              {showPaymentType === 'card' && (
                <>
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#4a1a2a',
                      marginBottom: '4px'
                    }}>
                      Card Number *
                    </label>
                    <input
                      type="text"
                      name="cardNumber"
                      value={formData.cardNumber}
                      onChange={handleChange}
                      placeholder="1234 5678 9012 3456"
                      maxLength="19"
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
                      Card Holder Name *
                    </label>
                    <input
                      type="text"
                      name="cardHolder"
                      value={formData.cardHolder}
                      onChange={handleChange}
                      placeholder="John Doe"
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
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '15px'
                  }}>
                    <div>
                      <label style={{
                        display: 'block',
                        fontSize: '14px',
                        fontWeight: '600',
                        color: '#4a1a2a',
                        marginBottom: '4px'
                      }}>
                        Expiry Month *
                      </label>
                      <select
                        name="expiryMonth"
                        value={formData.expiryMonth}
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
                        <option value="">MM</option>
                        {months.map((month) => (
                          <option key={month} value={month}>{month}</option>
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
                        Expiry Year *
                      </label>
                      <select
                        name="expiryYear"
                        value={formData.expiryYear}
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
                        <option value="">YYYY</option>
                        {years.map((year) => (
                          <option key={year} value={year}>{year}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}

              {/* EasyPaisa */}
              {showPaymentType === 'easypaisa' && (
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#4a1a2a',
                    marginBottom: '4px'
                  }}>
                    EasyPaisa Number *
                  </label>
                  <input
                    type="tel"
                    name="easypaisaNumber"
                    value={formData.easypaisaNumber}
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
              )}

              {/* JazzCash */}
              {showPaymentType === 'jazzcash' && (
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#4a1a2a',
                    marginBottom: '4px'
                  }}>
                    JazzCash Number *
                  </label>
                  <input
                    type="tel"
                    name="jazzcashNumber"
                    value={formData.jazzcashNumber}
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
              )}

              {/* Bank Transfer */}
              {showPaymentType === 'bank' && (
                <>
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#4a1a2a',
                      marginBottom: '4px'
                    }}>
                      Bank Name *
                    </label>
                    <input
                      type="text"
                      name="bankName"
                      value={formData.bankName}
                      onChange={handleChange}
                      placeholder="HBL, UBL, etc."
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
                      Account Number *
                    </label>
                    <input
                      type="text"
                      name="accountNumber"
                      value={formData.accountNumber}
                      onChange={handleChange}
                      placeholder="123456789"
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
                </>
              )}

              {/* Default Checkbox */}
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
                    Set as default payment method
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
                  onClick={handleAddPayment}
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
                  {saving ? '⏳ Adding...' : '➕ Add Payment'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== EDIT PAYMENT MODAL ===== */}
      {showEditModal && editingPayment && (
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
              ✏️ Edit Payment Method
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Update your payment method details
            </p>

            <div style={{ display: 'grid', gap: '15px' }}>
              {editingPayment.type === 'card' && (
                <>
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#4a1a2a',
                      marginBottom: '4px'
                    }}>
                      Card Holder Name *
                    </label>
                    <input
                      type="text"
                      value={editingPayment.cardHolder}
                      onChange={(e) => {
                        const updated = { ...editingPayment };
                        updated.cardHolder = e.target.value;
                        setEditingPayment(updated);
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
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '15px'
                  }}>
                    <div>
                      <label style={{
                        display: 'block',
                        fontSize: '14px',
                        fontWeight: '600',
                        color: '#4a1a2a',
                        marginBottom: '4px'
                      }}>
                        Expiry Month *
                      </label>
                      <select
                        value={editingPayment.expiryMonth}
                        onChange={(e) => {
                          const updated = { ...editingPayment };
                          updated.expiryMonth = e.target.value;
                          setEditingPayment(updated);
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
                        <option value="">MM</option>
                        {months.map((month) => (
                          <option key={month} value={month}>{month}</option>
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
                        Expiry Year *
                      </label>
                      <select
                        value={editingPayment.expiryYear}
                        onChange={(e) => {
                          const updated = { ...editingPayment };
                          updated.expiryYear = e.target.value;
                          setEditingPayment(updated);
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
                        <option value="">YYYY</option>
                        {years.map((year) => (
                          <option key={year} value={year}>{year}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}

              {editingPayment.type === 'easypaisa' && (
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#4a1a2a',
                    marginBottom: '4px'
                  }}>
                    EasyPaisa Number *
                  </label>
                  <input
                    type="tel"
                    value={editingPayment.easypaisaNumber}
                    onChange={(e) => {
                      const updated = { ...editingPayment };
                      updated.easypaisaNumber = e.target.value;
                      setEditingPayment(updated);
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
              )}

              {editingPayment.type === 'jazzcash' && (
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#4a1a2a',
                    marginBottom: '4px'
                  }}>
                    JazzCash Number *
                  </label>
                  <input
                    type="tel"
                    value={editingPayment.jazzcashNumber}
                    onChange={(e) => {
                      const updated = { ...editingPayment };
                      updated.jazzcashNumber = e.target.value;
                      setEditingPayment(updated);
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
              )}

              {editingPayment.type === 'bank' && (
                <>
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#4a1a2a',
                      marginBottom: '4px'
                    }}>
                      Bank Name *
                    </label>
                    <input
                      type="text"
                      value={editingPayment.bankName}
                      onChange={(e) => {
                        const updated = { ...editingPayment };
                        updated.bankName = e.target.value;
                        setEditingPayment(updated);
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
                      Account Number *
                    </label>
                    <input
                      type="text"
                      value={editingPayment.accountNumber}
                      onChange={(e) => {
                        const updated = { ...editingPayment };
                        updated.accountNumber = e.target.value;
                        setEditingPayment(updated);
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
                </>
              )}

              <div>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  cursor: 'pointer'
                }}>
                  <input
                    type="checkbox"
                    checked={editingPayment.isDefault}
                    onChange={(e) => {
                      const updated = { ...editingPayment };
                      updated.isDefault = e.target.checked;
                      setEditingPayment(updated);
                    }}
                    style={{
                      width: '18px',
                      height: '18px',
                      accentColor: '#d81b60'
                    }}
                    disabled={saving}
                  />
                  <span style={{ fontSize: '14px', color: '#4a1a2a' }}>
                    Set as default payment method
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
                  onClick={handleEditPayment}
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
      {showDeleteConfirm && selectedPayment && (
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
              Delete Payment Method?
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Are you sure you want to delete this payment method?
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

export default Payments;