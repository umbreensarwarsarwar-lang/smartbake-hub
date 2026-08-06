import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function AdminCoupons() {
  const navigate = useNavigate();

  // ===== STATE =====
  const [loading, setLoading] = useState(true);
  const [coupons, setCoupons] = useState([]);
  const [filteredCoupons, setFilteredCoupons] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState(null);
  const [notification, setNotification] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    expired: 0,
    totalSavings: 0
  });

  // ===== FORM STATE =====
  const [formData, setFormData] = useState({
    code: '',
    discountType: 'percentage',
    discountValue: 0,
    minOrder: 0,
    maxDiscount: 0,
    description: '',
    startDate: '',
    endDate: '',
    usageLimit: 0,
    usageCount: 0,
    status: 'active',
    applicableCategories: [],
    applicableProducts: []
  });

  // ===== COUPON TYPES =====
  const discountTypes = [
    { value: 'percentage', label: 'Percentage (%)', icon: '%' },
    { value: 'fixed', label: 'Fixed Amount (Rs.)', icon: '💰' },
    { value: 'freeShipping', label: 'Free Shipping', icon: '🚚' }
  ];

  // ===== STATUS OPTIONS =====
  const statusOptions = [
    { value: 'active', label: '✅ Active', color: '#4CAF50' },
    { value: 'inactive', label: '⏸️ Inactive', color: '#FF9800' },
    { value: 'expired', label: '⏰ Expired', color: '#f44336' }
  ];

  // ===== CHECK ADMIN ACCESS =====
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
      alert('🔒 Admin access only!');
      navigate('/dashboard');
      return;
    }
    fetchCoupons();
    fetchStats();
  }, []);

  // ===== FETCH COUPONS =====
  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const res = await API.get('/admin/coupons');
      setCoupons(res.data);
      setFilteredCoupons(res.data);
      calculateStats(res.data);
    } catch (error) {
      console.error('❌ Error fetching coupons:', error);
      setNotification({ type: 'error', message: '❌ Failed to load coupons' });
      setTimeout(() => setNotification(null), 3000);
      setCoupons([]);
      setFilteredCoupons([]);
    } finally {
      setLoading(false);
    }
  };

  // ===== FETCH STATS =====
  const fetchStats = async () => {
    try {
      const res = await API.get('/admin/coupons/stats/summary');
      setStats(res.data);
    } catch (error) {
      console.error('❌ Error fetching stats:', error);
    }
  };

  // ===== CALCULATE STATS =====
  const calculateStats = (couponData) => {
    let total = couponData.length;
    let active = 0;
    let inactive = 0;
    let expired = 0;
    let totalSavings = 0;

    couponData.forEach(c => {
      if (c.status === 'active') active++;
      else if (c.status === 'inactive') inactive++;
      else if (c.status === 'expired') expired++;
      totalSavings = totalSavings + (c.usageCount * (c.discountValue || 0));
    });

    setStats({
      total: total,
      active: active,
      inactive: inactive,
      expired: expired,
      totalSavings: totalSavings
    });
  };

  // ===== SEARCH & FILTER =====
  useEffect(() => {
    let filtered = coupons;
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(coupon =>
        coupon.code?.toLowerCase().includes(term) ||
        coupon.description?.toLowerCase().includes(term)
      );
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(coupon => coupon.status === statusFilter);
    }
    
    setFilteredCoupons(filtered);
  }, [searchTerm, statusFilter, coupons]);

  // ===== FORMAT DATE =====
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[date.getMonth()] + ' ' + date.getDate() + ', ' + date.getFullYear();
  };

  // ===== GET DISCOUNT TYPE LABEL =====
  const getDiscountTypeLabel = (type) => {
    const found = discountTypes.find(t => t.value === type);
    return found ? found.label : type;
  };

  // ===== GET DISPLAY VALUE =====
  const getDisplayValue = (coupon) => {
    if (coupon.discountType === 'percentage') {
      return coupon.discountValue + '%';
    } else if (coupon.discountType === 'fixed') {
      return 'Rs. ' + coupon.discountValue;
    } else if (coupon.discountType === 'freeShipping') {
      return 'Free Shipping';
    }
    return '';
  };

  // ===== GET STATUS COLOR =====
  const getStatusColor = (status) => {
    if (status === 'active') return '#4CAF50';
    if (status === 'inactive') return '#FF9800';
    if (status === 'expired') return '#f44336';
    return '#9E9E9E';
  };

  // ===== GET STATUS BADGE =====
  const getStatusBadge = (status) => {
    const colors = {
      'active': { bg: '#e8f5e9', color: '#4CAF50', label: 'Active' },
      'inactive': { bg: '#fff3e0', color: '#FF9800', label: 'Inactive' },
      'expired': { bg: '#ffebee', color: '#f44336', label: 'Expired' }
    };
    const info = colors[status] || colors.inactive;
    return (
      <span style={{
        padding: '2px 12px',
        borderRadius: '12px',
        fontSize: '11px',
        fontWeight: '600',
        backgroundColor: info.bg,
        color: info.color
      }}>
        {info.label}
      </span>
    );
  };

  // ===== HANDLE FORM CHANGE =====
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // ===== RESET FORM =====
  const resetForm = () => {
    setFormData({
      code: '',
      discountType: 'percentage',
      discountValue: 0,
      minOrder: 0,
      maxDiscount: 0,
      description: '',
      startDate: '',
      endDate: '',
      usageLimit: 0,
      usageCount: 0,
      status: 'active',
      applicableCategories: [],
      applicableProducts: []
    });
  };

  // ===== GENERATE COUPON CODE =====
  const generateCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData(prev => ({ ...prev, code: code }));
  };

  // ===== CREATE COUPON =====
  const handleAddCoupon = async () => {
    if (!formData.code || !formData.discountValue || !formData.startDate || !formData.endDate) {
      setNotification({ type: 'error', message: '⚠️ Please fill in all required fields!' });
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    try {
      const res = await API.post('/admin/coupons', {
        code: formData.code.toUpperCase(),
        discountType: formData.discountType,
        discountValue: parseFloat(formData.discountValue),
        minOrder: parseFloat(formData.minOrder) || 0,
        maxDiscount: parseFloat(formData.maxDiscount) || 0,
        description: formData.description || '',
        startDate: formData.startDate,
        endDate: formData.endDate,
        usageLimit: parseInt(formData.usageLimit) || 0,
        status: formData.status || 'active',
        applicableCategories: []
      });

      setNotification({ type: 'success', message: `✅ Coupon "${res.data.code}" created successfully!` });
      setTimeout(() => setNotification(null), 3000);
      
      setShowAddModal(false);
      resetForm();
      await fetchCoupons();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error creating coupon:', error);
      setNotification({ type: 'error', message: error.response?.data?.message || '❌ Failed to create coupon' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // ===== EDIT COUPON =====
  const editCoupon = (coupon) => {
    setEditingCoupon({ ...coupon });
    setShowEditModal(true);
  };

  // ===== UPDATE COUPON =====
  const saveCouponEdit = async () => {
    if (!editingCoupon.code || !editingCoupon.discountValue) {
      setNotification({ type: 'error', message: '⚠️ Please fill in all required fields!' });
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    try {
      const res = await API.put(`/admin/coupons/${editingCoupon._id}`, editingCoupon);
      setNotification({ type: 'success', message: `✅ Coupon "${res.data.code}" updated successfully!` });
      setTimeout(() => setNotification(null), 3000);
      
      setShowEditModal(false);
      setEditingCoupon(null);
      await fetchCoupons();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error updating coupon:', error);
      setNotification({ type: 'error', message: error.response?.data?.message || '❌ Failed to update coupon' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // ===== DELETE COUPON =====
  const deleteCoupon = async (couponId, code) => {
    if (!window.confirm(`⚠️ Are you sure you want to delete coupon "${code}"?`)) return;

    try {
      await API.delete(`/admin/coupons/${couponId}`);
      setNotification({ type: 'success', message: `🗑️ Coupon "${code}" deleted successfully!` });
      setTimeout(() => setNotification(null), 3000);
      
      setShowDeleteConfirm(false);
      setSelectedCoupon(null);
      await fetchCoupons();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error deleting coupon:', error);
      setNotification({ type: 'error', message: '❌ Failed to delete coupon' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // ===== TOGGLE COUPON STATUS =====
  const toggleCouponStatus = async (couponId, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    
    try {
      const res = await API.put(`/admin/coupons/${couponId}/toggle-status`);
      setNotification({ type: 'success', message: `✅ Coupon ${newStatus === 'active' ? 'activated' : 'deactivated'}!` });
      setTimeout(() => setNotification(null), 3000);
      
      await fetchCoupons();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error toggling coupon status:', error);
      setNotification({ type: 'error', message: '❌ Failed to update coupon status' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // ===== VIEW COUPON DETAILS =====
  const viewCouponDetails = (coupon) => {
    setSelectedCoupon(coupon);
    setShowDetailsModal(true);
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
          <h2 style={{ color: '#4a1a2a' }}>Loading coupons...</h2>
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
            🎫 Coupons & Offers
          </h1>
          <p style={{
            color: '#5d3a4a',
            fontSize: '15px',
            marginTop: '2px'
          }}>
            {coupons.length} coupons in database
          </p>
        </div>
        <div style={{
          display: 'flex',
          gap: '10px',
          flexWrap: 'wrap'
        }}>
          <button
            onClick={() => {
              resetForm();
              setShowAddModal(true);
            }}
            style={{
              padding: '10px 25px',
              backgroundColor: '#d81b60',
              color: '#fff',
              border: 'none',
              borderRadius: '25px',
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
            ➕ Create Coupon
          </button>
          <button
            onClick={() => { fetchCoupons(); fetchStats(); }}
            style={{
              padding: '10px 20px',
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
              padding: '10px 20px',
              backgroundColor: 'transparent',
              color: '#6B2E2E',
              border: '1px solid #6B2E2E',
              borderRadius: '25px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            ← Back to Admin
          </button>
        </div>
      </div>

      {/* ===== STATS CARDS ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '15px',
        marginBottom: '25px'
      }}>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>🎫</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4a1a2a' }}>{stats.total}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Total Coupons</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>✅</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4CAF50' }}>{stats.active}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Active</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>⏸️</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#FF9800' }}>{stats.inactive}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Inactive</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>⏰</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#f44336' }}>{stats.expired}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Expired</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>💰</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#d81b60' }}>
            Rs. {stats.totalSavings.toLocaleString()}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Total Savings</div>
        </div>
      </div>

      {/* ===== SEARCH & FILTERS ===== */}
      <div style={{
        backgroundColor: '#ffffff',
        padding: '20px',
        borderRadius: '16px',
        border: '1px solid #fce4ec',
        marginBottom: '25px',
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
          <div style={{ flex: 1, minWidth: '200px' }}>
            <input
              type="text"
              placeholder="🔍 Search by code or description..."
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
                boxSizing: 'border-box',
                transition: 'all 0.3s ease'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#d81b60';
                e.target.style.boxShadow = '0 0 0 4px rgba(216,27,96,0.08)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#fce4ec';
                e.target.style.boxShadow = 'none';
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
              <option value="all">All Status</option>
              {statusOptions.map((status) => (
                <option key={status.value} value={status.value}>{status.label}</option>
              ))}
            </select>
          </div>
        </div>
        <div style={{
          fontSize: '14px',
          color: '#5d3a4a'
        }}>
          {filteredCoupons.length} coupon{filteredCoupons.length !== 1 ? 's' : ''} found
        </div>
      </div>

      {/* ===== COUPONS TABLE ===== */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        border: '1px solid #fce4ec',
        overflow: 'hidden',
        boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)'
      }}>
        <div style={{
          overflowX: 'auto'
        }}>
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
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  color: '#4a1a2a',
                  fontWeight: '600'
                }}>Code</th>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  color: '#4a1a2a',
                  fontWeight: '600'
                }}>Description</th>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'center',
                  color: '#4a1a2a',
                  fontWeight: '600'
                }}>Discount</th>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'center',
                  color: '#4a1a2a',
                  fontWeight: '600'
                }}>Min Order</th>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'center',
                  color: '#4a1a2a',
                  fontWeight: '600'
                }}>Status</th>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'center',
                  color: '#4a1a2a',
                  fontWeight: '600'
                }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCoupons.map((coupon, index) => {
                const isExpired = coupon.status === 'expired';
                
                return (
                  <tr
                    key={coupon._id || index}
                    style={{
                      borderBottom: index < filteredCoupons.length - 1 ? '1px solid #fce4ec' : 'none',
                      transition: 'all 0.3s ease',
                      opacity: isExpired ? 0.6 : 1
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#fdf2f5';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                    onClick={() => viewCouponDetails(coupon)}
                  >
                    <td style={{
                      padding: '12px 16px',
                      fontWeight: 'bold',
                      color: '#d81b60',
                      fontFamily: 'monospace',
                      fontSize: '16px'
                    }}>
                      {coupon.code}
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      color: '#4a1a2a'
                    }}>
                      {coupon.description}
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      textAlign: 'center',
                      fontWeight: 'bold',
                      color: '#4a1a2a'
                    }}>
                      {getDisplayValue(coupon)}
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      textAlign: 'center',
                      color: '#5d3a4a'
                    }}>
                      Rs. {coupon.minOrder?.toLocaleString() || 0}
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      textAlign: 'center'
                    }}>
                      {getStatusBadge(coupon.status)}
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      textAlign: 'center'
                    }}>
                      <div style={{
                        display: 'flex',
                        gap: '6px',
                        justifyContent: 'center',
                        flexWrap: 'wrap'
                      }}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            editCoupon(coupon);
                          }}
                          style={{
                            padding: '4px 10px',
                            backgroundColor: 'transparent',
                            color: '#FF9800',
                            border: '1px solid #FF9800',
                            borderRadius: '12px',
                            fontSize: '11px',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease'
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.backgroundColor = '#FF9800';
                            e.target.style.color = '#fff';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.backgroundColor = 'transparent';
                            e.target.style.color = '#FF9800';
                          }}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCouponStatus(coupon._id, coupon.status);
                          }}
                          style={{
                            padding: '4px 10px',
                            backgroundColor: 'transparent',
                            color: coupon.status === 'active' ? '#FF9800' : '#4CAF50',
                            border: '1px solid ' + (coupon.status === 'active' ? '#FF9800' : '#4CAF50'),
                            borderRadius: '12px',
                            fontSize: '11px',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease'
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.backgroundColor = coupon.status === 'active' ? '#FF9800' : '#4CAF50';
                            e.target.style.color = '#fff';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.backgroundColor = 'transparent';
                            e.target.style.color = coupon.status === 'active' ? '#FF9800' : '#4CAF50';
                          }}
                        >
                          {coupon.status === 'active' ? '⏸️' : '▶️'}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedCoupon(coupon);
                            setShowDeleteConfirm(true);
                          }}
                          style={{
                            padding: '4px 10px',
                            backgroundColor: 'transparent',
                            color: '#f44336',
                            border: '1px solid #f44336',
                            borderRadius: '12px',
                            fontSize: '11px',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease'
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.backgroundColor = '#f44336';
                            e.target.style.color = '#fff';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.backgroundColor = 'transparent';
                            e.target.style.color = '#f44336';
                          }}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredCoupons.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '40px 20px',
            color: '#5d3a4a'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '10px' }}>🔍</div>
            <p>No coupons found matching your search.</p>
          </div>
        )}
      </div>

      {/* ===== ADD COUPON MODAL ===== */}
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
              ➕ Create Coupon
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Create a new promotional coupon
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
                  Coupon Code *
                </label>
                <div style={{
                  display: 'flex',
                  gap: '10px'
                }}>
                  <input
                    type="text"
                    name="code"
                    value={formData.code}
                    onChange={handleFormChange}
                    placeholder="Enter coupon code"
                    style={{
                      flex: 1,
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      backgroundColor: '#fdf2f5',
                      outline: 'none',
                      color: '#4a1a2a',
                      textTransform: 'uppercase',
                      boxSizing: 'border-box'
                    }}
                  />
                  <button
                    onClick={generateCode}
                    style={{
                      padding: '10px 16px',
                      backgroundColor: '#2196F3',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      fontSize: '13px',
                      fontWeight: '600'
                    }}
                  >
                    🔀
                  </button>
                </div>
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  marginBottom: '4px'
                }}>
                  Description *
                </label>
                <input
                  type="text"
                  name="description"
                  value={formData.description}
                  onChange={handleFormChange}
                  placeholder="e.g., 10% off on all cakes"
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
                  Discount Type *
                </label>
                <select
                  name="discountType"
                  value={formData.discountType}
                  onChange={handleFormChange}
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
                >
                  {discountTypes.map((type) => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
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
                    Discount Value *
                  </label>
                  <input
                    type="number"
                    name="discountValue"
                    value={formData.discountValue}
                    onChange={handleFormChange}
                    placeholder="10"
                    min="0"
                    step="1"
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
                    Max Discount
                  </label>
                  <input
                    type="number"
                    name="maxDiscount"
                    value={formData.maxDiscount}
                    onChange={handleFormChange}
                    placeholder="500"
                    min="0"
                    step="1"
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
                  />
                </div>
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  marginBottom: '4px'
                }}>
                  Minimum Order Amount
                </label>
                <input
                  type="number"
                  name="minOrder"
                  value={formData.minOrder}
                  onChange={handleFormChange}
                  placeholder="500"
                  min="0"
                  step="1"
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
                    Start Date *
                  </label>
                  <input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleFormChange}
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
                    End Date *
                  </label>
                  <input
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleFormChange}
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
                  />
                </div>
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  marginBottom: '4px'
                }}>
                  Usage Limit
                </label>
                <input
                  type="number"
                  name="usageLimit"
                  value={formData.usageLimit}
                  onChange={handleFormChange}
                  placeholder="100"
                  min="0"
                  step="1"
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
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleFormChange}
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
                >
                  {statusOptions.map((status) => (
                    <option key={status.value} value={status.value}>{status.label}</option>
                  ))}
                </select>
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
                  onClick={handleAddCoupon}
                  style={{
                    padding: '12px 30px',
                    backgroundColor: '#d81b60',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    flex: 2,
                    boxShadow: '0 4px 20px rgba(216,27,96,0.25)'
                  }}
                >
                  ➕ Create Coupon
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== EDIT COUPON MODAL ===== */}
      {showEditModal && editingCoupon && (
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
              ✏️ Edit Coupon
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Update coupon details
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
                  Coupon Code
                </label>
                <input
                  type="text"
                  value={editingCoupon.code || ''}
                  onChange={(e) => {
                    setEditingCoupon({ ...editingCoupon, code: e.target.value.toUpperCase() });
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
                    textTransform: 'uppercase',
                    boxSizing: 'border-box'
                  }}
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
                  Description
                </label>
                <input
                  type="text"
                  value={editingCoupon.description || ''}
                  onChange={(e) => {
                    setEditingCoupon({ ...editingCoupon, description: e.target.value });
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
                    Discount Value
                  </label>
                  <input
                    type="number"
                    value={editingCoupon.discountValue || 0}
                    onChange={(e) => {
                      setEditingCoupon({ ...editingCoupon, discountValue: parseFloat(e.target.value) || 0 });
                    }}
                    min="0"
                    step="1"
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
                    Min Order Amount
                  </label>
                  <input
                    type="number"
                    value={editingCoupon.minOrder || 0}
                    onChange={(e) => {
                      setEditingCoupon({ ...editingCoupon, minOrder: parseFloat(e.target.value) || 0 });
                    }}
                    min="0"
                    step="1"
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
                  />
                </div>
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  marginBottom: '4px'
                }}>
                  Status
                </label>
                <select
                  value={editingCoupon.status || 'active'}
                  onChange={(e) => {
                    setEditingCoupon({ ...editingCoupon, status: e.target.value });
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
                >
                  {statusOptions.map((status) => (
                    <option key={status.value} value={status.value}>{status.label}</option>
                  ))}
                </select>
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
                  onClick={saveCouponEdit}
                  style={{
                    padding: '12px 30px',
                    backgroundColor: '#d81b60',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    flex: 2,
                    boxShadow: '0 4px 20px rgba(216,27,96,0.25)'
                  }}
                >
                  💾 Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== DETAILS MODAL ===== */}
      {showDetailsModal && selectedCoupon && (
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
        onClick={() => setShowDetailsModal(false)}>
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
              onClick={() => setShowDetailsModal(false)}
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
              marginBottom: '15px'
            }}>
              🎫 Coupon Details
            </h2>

            <div style={{
              display: 'grid',
              gap: '12px'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: '1px solid #fce4ec'
              }}>
                <span style={{ color: '#5d3a4a' }}>Code</span>
                <span style={{ fontWeight: 'bold', color: '#d81b60', fontFamily: 'monospace', fontSize: '16px' }}>
                  {selectedCoupon.code}
                </span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: '1px solid #fce4ec'
              }}>
                <span style={{ color: '#5d3a4a' }}>Description</span>
                <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{selectedCoupon.description}</span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: '1px solid #fce4ec'
              }}>
                <span style={{ color: '#5d3a4a' }}>Discount</span>
                <span style={{ fontWeight: 'bold', color: '#4a1a2a' }}>{getDisplayValue(selectedCoupon)}</span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: '1px solid #fce4ec'
              }}>
                <span style={{ color: '#5d3a4a' }}>Min Order</span>
                <span style={{ fontWeight: '500', color: '#4a1a2a' }}>Rs. {selectedCoupon.minOrder?.toLocaleString() || 0}</span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: '1px solid #fce4ec'
              }}>
                <span style={{ color: '#5d3a4a' }}>Status</span>
                <span>{getStatusBadge(selectedCoupon.status)}</span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: '1px solid #fce4ec'
              }}>
                <span style={{ color: '#5d3a4a' }}>Start Date</span>
                <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{formatDate(selectedCoupon.startDate)}</span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0'
              }}>
                <span style={{ color: '#5d3a4a' }}>End Date</span>
                <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{formatDate(selectedCoupon.endDate)}</span>
              </div>
            </div>

            <div style={{
              display: 'flex',
              gap: '10px',
              marginTop: '20px',
              flexWrap: 'wrap'
            }}>
              <button
                onClick={() => {
                  setShowDetailsModal(false);
                  editCoupon(selectedCoupon);
                }}
                style={{
                  flex: 1,
                  padding: '10px',
                  backgroundColor: '#FF9800',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                ✏️ Edit Coupon
              </button>
              <button
                onClick={() => {
                  setShowDetailsModal(false);
                  toggleCouponStatus(selectedCoupon._id, selectedCoupon.status);
                }}
                style={{
                  flex: 1,
                  padding: '10px',
                  backgroundColor: selectedCoupon.status === 'active' ? '#FF9800' : '#4CAF50',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                {selectedCoupon.status === 'active' ? '⏸️ Deactivate' : '▶️ Activate'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== DELETE CONFIRM MODAL ===== */}
      {showDeleteConfirm && selectedCoupon && (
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
              Delete Coupon?
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Are you sure you want to delete <strong>{selectedCoupon.code}</strong>?
              <br />
              This action cannot be undone!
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
                onClick={() => deleteCoupon(selectedCoupon._id, selectedCoupon.code)}
                style={{
                  padding: '12px 30px',
                  backgroundColor: '#f44336',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  flex: 1
                }}
              >
                🗑️ Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminCoupons;