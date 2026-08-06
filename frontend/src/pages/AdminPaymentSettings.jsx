// frontend/src/pages/AdminPaymentSettings.jsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function AdminPaymentSettings() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('gateways');
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // ===== CHECK ADMIN ACCESS =====
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
      alert('🔒 Admin access only!');
      navigate('/dashboard');
      return;
    }
    fetchPaymentData();
  }, []);

  // ===== FETCH ALL PAYMENT DATA =====
  const fetchPaymentData = async () => {
    try {
      setLoading(true);
      
      // Fetch all data in parallel
      const [gatewaysRes, settingsRes, transactionsRes, statsRes] = await Promise.all([
        API.get('/admin/payments/gateways'),
        API.get('/admin/payments/settings'),
        API.get('/admin/payments/transactions'),
        API.get('/admin/payments/stats')
      ]);
      
      // Update gateways
      if (gatewaysRes.data?.data) {
        setGateways(gatewaysRes.data.data);
      }
      
      // Update settings
      if (settingsRes.data?.data) {
        setSettings(settingsRes.data.data);
      }
      
      // Update transactions
      if (transactionsRes.data?.data) {
        setTransactions(transactionsRes.data.data);
        setFilteredTransactions(transactionsRes.data.data);
      }
      
      // Update stats
      if (statsRes.data?.data) {
        setStats(statsRes.data.data);
      }
      
      setNotification({
        type: 'success',
        message: '✅ Payment settings loaded successfully!'
      });
      setTimeout(() => setNotification(null), 2000);
      
    } catch (error) {
      console.error('❌ Error fetching payment data:', error);
      setNotification({
        type: 'error',
        message: error.response?.data?.message || '❌ Failed to load payment settings'
      });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // ===== PAYMENT GATEWAYS =====
  const [gateways, setGateways] = useState({
    easypaisa: {
      enabled: true,
      accountNumber: '0333-1234567',
      accountTitle: 'SmartBake Hub'
    },
    jazzcash: {
      enabled: true,
      accountNumber: '0333-7654321',
      accountTitle: 'SmartBake Hub'
    },
    bankTransfer: {
      enabled: true,
      bankName: 'HBL',
      accountNumber: '1234-567890-01',
      accountTitle: 'SmartBake Hub',
      branchCode: '1234'
    },
    creditCard: {
      enabled: false,
      merchantId: 'MERCHANT_001',
      secretKey: 'sk_test_123456789',
      publicKey: 'pk_test_123456789'
    },
    cashOnDelivery: {
      enabled: true,
      additionalFee: 0,
      maxOrderAmount: 5000
    }
  });

  // ===== PAYMENT SETTINGS =====
  const [settings, setSettings] = useState({
    currency: 'PKR',
    taxRate: 0,
    deliveryFee: 150,
    freeDeliveryThreshold: 1000,
    minimumOrderAmount: 0,
    enableMultiCurrency: false,
    enablePartialPayment: false,
    enableWalletPayment: true,
    refundPolicy: 'Refunds will be processed within 5-7 business days.',
    paymentTimeout: 15
  });

  // ===== TRANSACTIONS =====
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // ===== PAYMENT STATS =====
  const [stats, setStats] = useState({
    totalTransactions: 0,
    totalRevenue: 0,
    completed: 0,
    pending: 0,
    failed: 0,
    refunded: 0,
    cancelled: 0
  });

  // ===== HANDLE SAVE GATEWAYS =====
  const handleSaveGateways = async () => {
    try {
      setSaving(true);
      await API.put('/admin/payments/gateways', gateways);
      
      setNotification({
        type: 'success',
        message: '✅ Gateway settings saved successfully!'
      });
      setTimeout(() => setNotification(null), 3000);
      
      await fetchPaymentData();
    } catch (error) {
      console.error('❌ Error saving gateways:', error);
      setNotification({
        type: 'error',
        message: error.response?.data?.message || '❌ Failed to save gateway settings'
      });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setSaving(false);
    }
  };

  // ===== HANDLE SAVE SETTINGS =====
  const handleSaveSettings = async () => {
    try {
      setSaving(true);
      await API.put('/admin/payments/settings', settings);
      
      setNotification({
        type: 'success',
        message: '✅ Payment settings saved successfully!'
      });
      setTimeout(() => setNotification(null), 3000);
      
      await fetchPaymentData();
    } catch (error) {
      console.error('❌ Error saving settings:', error);
      setNotification({
        type: 'error',
        message: error.response?.data?.message || '❌ Failed to save payment settings'
      });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setSaving(false);
    }
  };

  // ===== HANDLE GATEWAY TOGGLE =====
  const toggleGateway = (key) => {
    setGateways({
      ...gateways,
      [key]: {
        ...gateways[key],
        enabled: !gateways[key].enabled
      }
    });
  };

  // ===== GET STATUS BADGE =====
  const getStatusBadge = (status) => {
    const badges = {
      completed: { text: '✅ Completed', color: '#4CAF50', bg: '#e8f5e9' },
      pending: { text: '⏳ Pending', color: '#FF9800', bg: '#fff3e0' },
      failed: { text: '❌ Failed', color: '#f44336', bg: '#ffebee' },
      refunded: { text: '🔄 Refunded', color: '#9C27B0', bg: '#f3e5f5' },
      cancelled: { text: '🚫 Cancelled', color: '#9E9E9E', bg: '#f5f5f5' }
    };
    return badges[status] || badges.pending;
  };

  // ===== GET METHOD LABEL =====
  const getMethodLabel = (method) => {
    const labels = {
      easypaisa: '📱 Easypaisa',
      jazzcash: '📱 JazzCash',
      bankTransfer: '🏦 Bank Transfer',
      creditCard: '💳 Credit Card',
      cashOnDelivery: '🚚 Cash on Delivery',
      wallet: '👛 Wallet'
    };
    return labels[method] || method;
  };

  // ===== FILTER TRANSACTIONS =====
  useEffect(() => {
    let filtered = transactions;
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(t =>
        t.transactionId?.toLowerCase().includes(term) ||
        t.orderId?.toLowerCase().includes(term) ||
        t.customer?.toLowerCase().includes(term)
      );
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(t => t.status === statusFilter);
    }
    
    if (methodFilter !== 'all') {
      filtered = filtered.filter(t => t.method === methodFilter);
    }
    
    setFilteredTransactions(filtered);
  }, [searchTerm, statusFilter, methodFilter, transactions]);

  // ===== FORMAT DATE =====
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return months[date.getMonth()] + ' ' + date.getDate() + ', ' + date.getFullYear() + ' ' + hours + ':' + minutes;
  };

  // ===== TABS =====
  const tabs = [
    { id: 'gateways', icon: '💳', label: 'Gateways' },
    { id: 'settings', icon: '⚙️', label: 'Settings' },
    { id: 'transactions', icon: '📊', label: 'Transactions' }
  ];

  // ===== CURRENCY OPTIONS =====
  const currencyOptions = [
    { value: 'PKR', label: '🇵🇰 PKR' },
    { value: 'USD', label: '🇺🇸 USD' },
    { value: 'EUR', label: '🇪🇺 EUR' },
    { value: 'GBP', label: '🇬🇧 GBP' }
  ];

  // ===== LOADING STATE =====
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '400px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px' }}>⏳</div>
          <h3 style={{ color: '#4a1a2a' }}>Loading Payment Settings...</h3>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '30px 20px',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fff5f7 0%, #ffffff 50%, #fce4ec 100%)'
    }}>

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
            fontSize: '32px',
            color: '#4a1a2a',
            fontWeight: 'bold'
          }}>
            💳 Payment Settings
          </h1>
          <p style={{
            fontSize: '14px',
            color: '#5d3a4a',
            marginTop: '4px'
          }}>
            Manage payment gateways and transactions
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={fetchPaymentData}
            style={{
              padding: '8px 16px',
              backgroundColor: '#6B2E2E',
              color: '#fff',
              border: 'none',
              borderRadius: '25px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            🔄 Refresh
          </button>
          <button
            onClick={() => navigate('/admin')}
            style={{
              padding: '8px 16px',
              backgroundColor: 'transparent',
              color: '#6B2E2E',
              border: '1px solid #6B2E2E',
              borderRadius: '25px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            ← Back
          </button>
        </div>
      </div>

      {/* Notification */}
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

      {/* Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        gap: '12px',
        marginBottom: '25px'
      }}>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>💰</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#4a1a2a' }}>
            Rs. {stats.totalRevenue?.toLocaleString() || 0}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Total Revenue</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>📊</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#4a1a2a' }}>
            {stats.totalTransactions || 0}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Transactions</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>✅</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#4CAF50' }}>
            {stats.completed || 0}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Completed</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>⏳</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#FF9800' }}>
            {stats.pending || 0}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Pending</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>❌</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#f44336' }}>
            {stats.failed || 0}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Failed</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        gap: '8px',
        marginBottom: '25px',
        flexWrap: 'wrap',
        borderBottom: '2px solid #fce4ec'
      }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '10px 20px',
              backgroundColor: activeTab === tab.id ? '#d81b60' : 'transparent',
              color: activeTab === tab.id ? '#ffffff' : '#5d3a4a',
              border: 'none',
              borderBottom: activeTab === tab.id ? '3px solid #d81b60' : '3px solid transparent',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: activeTab === tab.id ? '600' : '400',
              borderRadius: '12px 12px 0 0',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.3s ease'
            }}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* ===== GATEWAYS TAB ===== */}
      {activeTab === 'gateways' && (
        <div style={{
          backgroundColor: '#ffffff',
          padding: '30px',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)'
        }}>
          <h2 style={{
            fontSize: '20px',
            color: '#4a1a2a',
            fontWeight: 'bold',
            marginBottom: '20px'
          }}>
            💳 Payment Gateways
          </h2>

          <div style={{ display: 'grid', gap: '15px' }}>
            {/* Easypaisa */}
            <div style={{
              padding: '15px',
              backgroundColor: '#fdf2f5',
              borderRadius: '12px',
              border: '1px solid #fce4ec'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '10px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '24px' }}>📱</span>
                  <h4 style={{ fontSize: '16px', color: '#4a1a2a', fontWeight: '600' }}>Easypaisa</h4>
                </div>
                <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '26px' }}>
                  <input
                    type="checkbox"
                    checked={gateways.easypaisa?.enabled || false}
                    onChange={() => toggleGateway('easypaisa')}
                    style={{ opacity: 0, width: 0, height: 0 }}
                    disabled={saving}
                  />
                  <span style={{
                    position: 'absolute',
                    cursor: saving ? 'not-allowed' : 'pointer',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: gateways.easypaisa?.enabled ? '#d81b60' : '#ccc',
                    transition: '0.4s',
                    borderRadius: '26px',
                    opacity: saving ? 0.6 : 1
                  }}>
                    <span style={{
                      position: 'absolute',
                      height: '20px',
                      width: '20px',
                      left: gateways.easypaisa?.enabled ? '26px' : '3px',
                      bottom: '3px',
                      backgroundColor: 'white',
                      transition: '0.4s',
                      borderRadius: '50%'
                    }} />
                  </span>
                </label>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: '#5d3a4a' }}>Account Number</label>
                  <input
                    type="text"
                    value={gateways.easypaisa?.accountNumber || ''}
                    onChange={(e) => setGateways({
                      ...gateways,
                      easypaisa: { ...gateways.easypaisa, accountNumber: e.target.value }
                    })}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      outline: 'none',
                      backgroundColor: '#ffffff',
                      color: '#4a1a2a'
                    }}
                    disabled={saving}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: '#5d3a4a' }}>Account Title</label>
                  <input
                    type="text"
                    value={gateways.easypaisa?.accountTitle || ''}
                    onChange={(e) => setGateways({
                      ...gateways,
                      easypaisa: { ...gateways.easypaisa, accountTitle: e.target.value }
                    })}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      outline: 'none',
                      backgroundColor: '#ffffff',
                      color: '#4a1a2a'
                    }}
                    disabled={saving}
                  />
                </div>
              </div>
            </div>

            {/* JazzCash */}
            <div style={{
              padding: '15px',
              backgroundColor: '#fdf2f5',
              borderRadius: '12px',
              border: '1px solid #fce4ec'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '10px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '24px' }}>📱</span>
                  <h4 style={{ fontSize: '16px', color: '#4a1a2a', fontWeight: '600' }}>JazzCash</h4>
                </div>
                <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '26px' }}>
                  <input
                    type="checkbox"
                    checked={gateways.jazzcash?.enabled || false}
                    onChange={() => toggleGateway('jazzcash')}
                    style={{ opacity: 0, width: 0, height: 0 }}
                    disabled={saving}
                  />
                  <span style={{
                    position: 'absolute',
                    cursor: saving ? 'not-allowed' : 'pointer',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: gateways.jazzcash?.enabled ? '#d81b60' : '#ccc',
                    transition: '0.4s',
                    borderRadius: '26px',
                    opacity: saving ? 0.6 : 1
                  }}>
                    <span style={{
                      position: 'absolute',
                      height: '20px',
                      width: '20px',
                      left: gateways.jazzcash?.enabled ? '26px' : '3px',
                      bottom: '3px',
                      backgroundColor: 'white',
                      transition: '0.4s',
                      borderRadius: '50%'
                    }} />
                  </span>
                </label>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: '#5d3a4a' }}>Account Number</label>
                  <input
                    type="text"
                    value={gateways.jazzcash?.accountNumber || ''}
                    onChange={(e) => setGateways({
                      ...gateways,
                      jazzcash: { ...gateways.jazzcash, accountNumber: e.target.value }
                    })}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      outline: 'none',
                      backgroundColor: '#ffffff',
                      color: '#4a1a2a'
                    }}
                    disabled={saving}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: '#5d3a4a' }}>Account Title</label>
                  <input
                    type="text"
                    value={gateways.jazzcash?.accountTitle || ''}
                    onChange={(e) => setGateways({
                      ...gateways,
                      jazzcash: { ...gateways.jazzcash, accountTitle: e.target.value }
                    })}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      outline: 'none',
                      backgroundColor: '#ffffff',
                      color: '#4a1a2a'
                    }}
                    disabled={saving}
                  />
                </div>
              </div>
            </div>

            {/* Bank Transfer */}
            <div style={{
              padding: '15px',
              backgroundColor: '#fdf2f5',
              borderRadius: '12px',
              border: '1px solid #fce4ec'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '10px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '24px' }}>🏦</span>
                  <h4 style={{ fontSize: '16px', color: '#4a1a2a', fontWeight: '600' }}>Bank Transfer</h4>
                </div>
                <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '26px' }}>
                  <input
                    type="checkbox"
                    checked={gateways.bankTransfer?.enabled || false}
                    onChange={() => toggleGateway('bankTransfer')}
                    style={{ opacity: 0, width: 0, height: 0 }}
                    disabled={saving}
                  />
                  <span style={{
                    position: 'absolute',
                    cursor: saving ? 'not-allowed' : 'pointer',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: gateways.bankTransfer?.enabled ? '#d81b60' : '#ccc',
                    transition: '0.4s',
                    borderRadius: '26px',
                    opacity: saving ? 0.6 : 1
                  }}>
                    <span style={{
                      position: 'absolute',
                      height: '20px',
                      width: '20px',
                      left: gateways.bankTransfer?.enabled ? '26px' : '3px',
                      bottom: '3px',
                      backgroundColor: 'white',
                      transition: '0.4s',
                      borderRadius: '50%'
                    }} />
                  </span>
                </label>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: '#5d3a4a' }}>Bank Name</label>
                  <input
                    type="text"
                    value={gateways.bankTransfer?.bankName || ''}
                    onChange={(e) => setGateways({
                      ...gateways,
                      bankTransfer: { ...gateways.bankTransfer, bankName: e.target.value }
                    })}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      outline: 'none',
                      backgroundColor: '#ffffff',
                      color: '#4a1a2a'
                    }}
                    disabled={saving}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: '#5d3a4a' }}>Account Number</label>
                  <input
                    type="text"
                    value={gateways.bankTransfer?.accountNumber || ''}
                    onChange={(e) => setGateways({
                      ...gateways,
                      bankTransfer: { ...gateways.bankTransfer, accountNumber: e.target.value }
                    })}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      outline: 'none',
                      backgroundColor: '#ffffff',
                      color: '#4a1a2a'
                    }}
                    disabled={saving}
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '10px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: '#5d3a4a' }}>Account Title</label>
                  <input
                    type="text"
                    value={gateways.bankTransfer?.accountTitle || ''}
                    onChange={(e) => setGateways({
                      ...gateways,
                      bankTransfer: { ...gateways.bankTransfer, accountTitle: e.target.value }
                    })}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      outline: 'none',
                      backgroundColor: '#ffffff',
                      color: '#4a1a2a'
                    }}
                    disabled={saving}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: '#5d3a4a' }}>Branch Code</label>
                  <input
                    type="text"
                    value={gateways.bankTransfer?.branchCode || ''}
                    onChange={(e) => setGateways({
                      ...gateways,
                      bankTransfer: { ...gateways.bankTransfer, branchCode: e.target.value }
                    })}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      outline: 'none',
                      backgroundColor: '#ffffff',
                      color: '#4a1a2a'
                    }}
                    disabled={saving}
                  />
                </div>
              </div>
            </div>

            {/* Cash on Delivery */}
            <div style={{
              padding: '15px',
              backgroundColor: '#fdf2f5',
              borderRadius: '12px',
              border: '1px solid #fce4ec'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '10px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '24px' }}>🚚</span>
                  <h4 style={{ fontSize: '16px', color: '#4a1a2a', fontWeight: '600' }}>Cash on Delivery</h4>
                </div>
                <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '26px' }}>
                  <input
                    type="checkbox"
                    checked={gateways.cashOnDelivery?.enabled || false}
                    onChange={() => toggleGateway('cashOnDelivery')}
                    style={{ opacity: 0, width: 0, height: 0 }}
                    disabled={saving}
                  />
                  <span style={{
                    position: 'absolute',
                    cursor: saving ? 'not-allowed' : 'pointer',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: gateways.cashOnDelivery?.enabled ? '#d81b60' : '#ccc',
                    transition: '0.4s',
                    borderRadius: '26px',
                    opacity: saving ? 0.6 : 1
                  }}>
                    <span style={{
                      position: 'absolute',
                      height: '20px',
                      width: '20px',
                      left: gateways.cashOnDelivery?.enabled ? '26px' : '3px',
                      bottom: '3px',
                      backgroundColor: 'white',
                      transition: '0.4s',
                      borderRadius: '50%'
                    }} />
                  </span>
                </label>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: '#5d3a4a' }}>Additional Fee (Rs.)</label>
                  <input
                    type="number"
                    value={gateways.cashOnDelivery?.additionalFee || 0}
                    onChange={(e) => setGateways({
                      ...gateways,
                      cashOnDelivery: { ...gateways.cashOnDelivery, additionalFee: parseInt(e.target.value) || 0 }
                    })}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      outline: 'none',
                      backgroundColor: '#ffffff',
                      color: '#4a1a2a'
                    }}
                    disabled={saving}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: '#5d3a4a' }}>Max Order Amount (Rs.)</label>
                  <input
                    type="number"
                    value={gateways.cashOnDelivery?.maxOrderAmount || 0}
                    onChange={(e) => setGateways({
                      ...gateways,
                      cashOnDelivery: { ...gateways.cashOnDelivery, maxOrderAmount: parseInt(e.target.value) || 0 }
                    })}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      outline: 'none',
                      backgroundColor: '#ffffff',
                      color: '#4a1a2a'
                    }}
                    disabled={saving}
                  />
                </div>
              </div>
            </div>

            <button
              onClick={handleSaveGateways}
              disabled={saving}
              style={{
                padding: '12px 30px',
                backgroundColor: saving ? '#f8bbd0' : '#d81b60',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: saving ? 'not-allowed' : 'pointer',
                marginTop: '10px',
                boxShadow: saving ? 'none' : '0 4px 20px rgba(216, 27, 96, 0.25)',
                transition: 'all 0.3s ease'
              }}
            >
              {saving ? '⏳ Saving...' : '💾 Save Gateway Settings'}
            </button>
          </div>
        </div>
      )}

      {/* ===== SETTINGS TAB ===== */}
      {activeTab === 'settings' && (
        <div style={{
          backgroundColor: '#ffffff',
          padding: '30px',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)'
        }}>
          <h2 style={{
            fontSize: '20px',
            color: '#4a1a2a',
            fontWeight: 'bold',
            marginBottom: '20px'
          }}>
            ⚙️ Payment Settings
          </h2>

          <div style={{ display: 'grid', gap: '15px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  Currency
                </label>
                <select
                  value={settings.currency || 'PKR'}
                  onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: '#ffffff',
                    color: '#4a1a2a'
                  }}
                  disabled={saving}
                >
                  {currencyOptions.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  Tax Rate (%)
                </label>
                <input
                  type="number"
                  value={settings.taxRate || 0}
                  onChange={(e) => setSettings({ ...settings, taxRate: parseFloat(e.target.value) || 0 })}
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: '#ffffff',
                    color: '#4a1a2a'
                  }}
                  disabled={saving}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  Delivery Fee (Rs.)
                </label>
                <input
                  type="number"
                  value={settings.deliveryFee || 0}
                  onChange={(e) => setSettings({ ...settings, deliveryFee: parseInt(e.target.value) || 0 })}
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: '#ffffff',
                    color: '#4a1a2a'
                  }}
                  disabled={saving}
                />
              </div>
              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  Free Delivery Threshold (Rs.)
                </label>
                <input
                  type="number"
                  value={settings.freeDeliveryThreshold || 0}
                  onChange={(e) => setSettings({ ...settings, freeDeliveryThreshold: parseInt(e.target.value) || 0 })}
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: '#ffffff',
                    color: '#4a1a2a'
                  }}
                  disabled={saving}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  Minimum Order Amount (Rs.)
                </label>
                <input
                  type="number"
                  value={settings.minimumOrderAmount || 0}
                  onChange={(e) => setSettings({ ...settings, minimumOrderAmount: parseInt(e.target.value) || 0 })}
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: '#ffffff',
                    color: '#4a1a2a'
                  }}
                  disabled={saving}
                />
              </div>
              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  Payment Timeout (minutes)
                </label>
                <input
                  type="number"
                  value={settings.paymentTimeout || 15}
                  onChange={(e) => setSettings({ ...settings, paymentTimeout: parseInt(e.target.value) || 15 })}
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: '#ffffff',
                    color: '#4a1a2a'
                  }}
                  disabled={saving}
                />
              </div>
            </div>

            <div>
              <label style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#4a1a2a',
                display: 'block',
                marginBottom: '5px'
              }}>
                Refund Policy
              </label>
              <textarea
                value={settings.refundPolicy || ''}
                onChange={(e) => setSettings({ ...settings, refundPolicy: e.target.value })}
                rows="3"
                style={{
                  width: '100%',
                  padding: '10px 15px',
                  borderRadius: '10px',
                  border: '1px solid #fce4ec',
                  fontSize: '14px',
                  outline: 'none',
                  resize: 'vertical',
                  backgroundColor: '#ffffff',
                  color: '#4a1a2a'
                }}
                disabled={saving}
              />
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '10px'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '12px',
                backgroundColor: '#fdf2f5',
                borderRadius: '10px'
              }}>
                <input
                  type="checkbox"
                  checked={settings.enableMultiCurrency || false}
                  onChange={(e) => setSettings({ ...settings, enableMultiCurrency: e.target.checked })}
                  style={{ width: '18px', height: '18px', accentColor: '#d81b60' }}
                  disabled={saving}
                />
                <label style={{ fontSize: '13px', color: '#4a1a2a' }}>Multi-Currency</label>
              </div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '12px',
                backgroundColor: '#fdf2f5',
                borderRadius: '10px'
              }}>
                <input
                  type="checkbox"
                  checked={settings.enableWalletPayment || false}
                  onChange={(e) => setSettings({ ...settings, enableWalletPayment: e.target.checked })}
                  style={{ width: '18px', height: '18px', accentColor: '#d81b60' }}
                  disabled={saving}
                />
                <label style={{ fontSize: '13px', color: '#4a1a2a' }}>Wallet Payment</label>
              </div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '12px',
                backgroundColor: '#fdf2f5',
                borderRadius: '10px'
              }}>
                <input
                  type="checkbox"
                  checked={settings.enablePartialPayment || false}
                  onChange={(e) => setSettings({ ...settings, enablePartialPayment: e.target.checked })}
                  style={{ width: '18px', height: '18px', accentColor: '#d81b60' }}
                  disabled={saving}
                />
                <label style={{ fontSize: '13px', color: '#4a1a2a' }}>Partial Payment</label>
              </div>
            </div>

            <button
              onClick={handleSaveSettings}
              disabled={saving}
              style={{
                padding: '12px 30px',
                backgroundColor: saving ? '#f8bbd0' : '#d81b60',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: saving ? 'not-allowed' : 'pointer',
                marginTop: '10px',
                boxShadow: saving ? 'none' : '0 4px 20px rgba(216, 27, 96, 0.25)',
                transition: 'all 0.3s ease'
              }}
            >
              {saving ? '⏳ Saving...' : '💾 Save Payment Settings'}
            </button>
          </div>
        </div>
      )}

      {/* ===== TRANSACTIONS TAB ===== */}
      {activeTab === 'transactions' && (
        <div>
          {/* Search & Filters */}
          <div style={{
            backgroundColor: '#ffffff',
            padding: '20px',
            borderRadius: '16px',
            border: '1px solid #fce4ec',
            marginBottom: '20px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '15px',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{
              display: 'flex',
              gap: '15px',
              flexWrap: 'wrap',
              flex: 1
            }}>
              <div style={{ flex: 1, minWidth: '180px' }}>
                <input
                  type="text"
                  placeholder="🔍 Search transactions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 16px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    backgroundColor: '#fdf2f5',
                    outline: 'none',
                    color: '#4a1a2a',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
              <div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  style={{
                    padding: '10px 16px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    backgroundColor: '#fdf2f5',
                    color: '#4a1a2a',
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <option value="all">📊 All Status</option>
                  <option value="completed">✅ Completed</option>
                  <option value="pending">⏳ Pending</option>
                  <option value="failed">❌ Failed</option>
                  <option value="refunded">🔄 Refunded</option>
                  <option value="cancelled">🚫 Cancelled</option>
                </select>
              </div>
              <div>
                <select
                  value={methodFilter}
                  onChange={(e) => setMethodFilter(e.target.value)}
                  style={{
                    padding: '10px 16px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    backgroundColor: '#fdf2f5',
                    color: '#4a1a2a',
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <option value="all">💳 All Methods</option>
                  <option value="easypaisa">📱 Easypaisa</option>
                  <option value="jazzcash">📱 JazzCash</option>
                  <option value="bankTransfer">🏦 Bank Transfer</option>
                  <option value="creditCard">💳 Credit Card</option>
                  <option value="cashOnDelivery">🚚 Cash on Delivery</option>
                  <option value="wallet">👛 Wallet</option>
                </select>
              </div>
            </div>
            <div style={{
              fontSize: '14px',
              color: '#5d3a4a'
            }}>
              {filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? 's' : ''} found
            </div>
          </div>

          {/* Transactions Table */}
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            border: '1px solid #fce4ec',
            overflow: 'hidden',
            boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)'
          }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '14px'
              }}>
                <thead>
                  <tr style={{
                    backgroundColor: '#fdf2f5',
                    borderBottom: '2px solid #fce4ec'
                  }}>
                    <th style={{ padding: '12px 15px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>ID</th>
                    <th style={{ padding: '12px 15px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Order</th>
                    <th style={{ padding: '12px 15px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Customer</th>
                    <th style={{ padding: '12px 15px', textAlign: 'right', color: '#4a1a2a', fontWeight: '600' }}>Amount</th>
                    <th style={{ padding: '12px 15px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Method</th>
                    <th style={{ padding: '12px 15px', textAlign: 'center', color: '#4a1a2a', fontWeight: '600' }}>Status</th>
                    <th style={{ padding: '12px 15px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map((transaction, index) => {
                    const status = getStatusBadge(transaction.status);
                    
                    return (
                      <tr
                        key={transaction.transactionId || index}
                        style={{
                          borderBottom: index < filteredTransactions.length - 1 ? '1px solid #fce4ec' : 'none',
                          transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#fdf2f5';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        <td style={{ padding: '12px 15px', fontWeight: '600', color: '#4a1a2a' }}>
                          {transaction.transactionId}
                        </td>
                        <td style={{ padding: '12px 15px', color: '#4a1a2a' }}>
                          {transaction.orderId}
                        </td>
                        <td style={{ padding: '12px 15px', color: '#4a1a2a' }}>
                          {transaction.customer}
                        </td>
                        <td style={{ padding: '12px 15px', textAlign: 'right', fontWeight: '600', color: '#d81b60' }}>
                          Rs. {transaction.amount?.toLocaleString() || 0}
                        </td>
                        <td style={{ padding: '12px 15px', color: '#4a1a2a' }}>
                          {getMethodLabel(transaction.method)}
                        </td>
                        <td style={{ padding: '12px 15px', textAlign: 'center' }}>
                          <span style={{
                            padding: '4px 12px',
                            borderRadius: '12px',
                            fontSize: '12px',
                            fontWeight: '600',
                            backgroundColor: status.bg,
                            color: status.color
                          }}>
                            {status.text}
                          </span>
                        </td>
                        <td style={{ padding: '12px 15px', color: '#5d3a4a', fontSize: '13px' }}>
                          {formatDate(transaction.date)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {filteredTransactions.length === 0 && (
              <div style={{
                padding: '40px 20px',
                textAlign: 'center',
                color: '#5d3a4a'
              }}>
                <div style={{ fontSize: '48px' }}>📭</div>
                <p>No transactions found</p>
                <p style={{ fontSize: '13px' }}>Try adjusting your filters</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPaymentSettings;