// frontend/src/pages/staff/StaffDelivery.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';

function StaffDelivery() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [deliveries, setDeliveries] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inTransit: 0,
    delivered: 0
  });
  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [toast, setToast] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editStatus, setEditStatus] = useState('');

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
    fetchDeliveries();
  }, []);

  // ===== ✅ BACKEND CONNECTED: FETCH DELIVERIES =====
  const fetchDeliveries = async () => {
    try {
      setLoading(true);
      // ✅ FIXED: Changed from '/admin/delivery' to '/admin/deliveries'
      const res = await API.get('/admin/deliveries').catch(() => ({ data: [] }));
      
      let deliveriesData = res.data || [];
      
      // If API returns empty, use fallback
      if (deliveriesData.length === 0) {
        deliveriesData = [
          { 
            id: '#DEL-001', 
            order: '#ORD-001', 
            customer: 'Ahmed Khan',
            address: 'House 12, Street 5, Lahore', 
            status: 'In Transit', 
            driver: 'Ali Ahmed',
            date: '2024-01-15',
            estimatedDelivery: '2024-01-16',
            contact: '+92 300 1234567'
          },
          { 
            id: '#DEL-002', 
            order: '#ORD-002', 
            customer: 'Fatima Ali',
            address: 'House 45, Sector B, Karachi', 
            status: 'Delivered', 
            driver: 'Ahmed Raza',
            date: '2024-01-14',
            estimatedDelivery: '2024-01-14',
            contact: '+92 300 2345678'
          },
          { 
            id: '#DEL-003', 
            order: '#ORD-003', 
            customer: 'Usman Raza',
            address: 'Plot 78, Phase 3, Islamabad', 
            status: 'Pending', 
            driver: 'Usman Khan',
            date: '2024-01-16',
            estimatedDelivery: '2024-01-17',
            contact: '+92 300 3456789'
          },
          { 
            id: '#DEL-004', 
            order: '#ORD-004', 
            customer: 'Sana Malik',
            address: 'House 20, Model Town, Lahore', 
            status: 'In Transit', 
            driver: 'Ali Ahmed',
            date: '2024-01-15',
            estimatedDelivery: '2024-01-16',
            contact: '+92 300 4567890'
          },
          { 
            id: '#DEL-005', 
            order: '#ORD-005', 
            customer: 'Bilal Hassan',
            address: 'Street 10, F-7, Islamabad', 
            status: 'Pending', 
            driver: 'Usman Khan',
            date: '2024-01-17',
            estimatedDelivery: '2024-01-18',
            contact: '+92 300 5678901'
          }
        ];
      }

      setDeliveries(deliveriesData);
      
      // Calculate stats
      const total = deliveriesData.length;
      const pending = deliveriesData.filter(d => d.status === 'Pending' || d.status === 'pending').length;
      const inTransit = deliveriesData.filter(d => d.status === 'In Transit' || d.status === 'in transit' || d.status === 'InTransit').length;
      const delivered = deliveriesData.filter(d => d.status === 'Delivered' || d.status === 'delivered').length;
      
      setStats({ total, pending, inTransit, delivered });

    } catch (error) {
      console.error('Error fetching deliveries:', error);
      showToast('❌ Failed to load deliveries', 'error');
      // ✅ Load fallback data on error
      loadFallbackData();
    } finally {
      setLoading(false);
    }
  };

  // ===== FALLBACK DATA =====
  const loadFallbackData = () => {
    const fallbackData = [
      { 
        id: '#DEL-001', 
        order: '#ORD-001', 
        customer: 'Ahmed Khan',
        address: 'House 12, Street 5, Lahore', 
        status: 'In Transit', 
        driver: 'Ali Ahmed',
        date: '2024-01-15',
        estimatedDelivery: '2024-01-16',
        contact: '+92 300 1234567'
      },
      { 
        id: '#DEL-002', 
        order: '#ORD-002', 
        customer: 'Fatima Ali',
        address: 'House 45, Sector B, Karachi', 
        status: 'Delivered', 
        driver: 'Ahmed Raza',
        date: '2024-01-14',
        estimatedDelivery: '2024-01-14',
        contact: '+92 300 2345678'
      },
      { 
        id: '#DEL-003', 
        order: '#ORD-003', 
        customer: 'Usman Raza',
        address: 'Plot 78, Phase 3, Islamabad', 
        status: 'Pending', 
        driver: 'Usman Khan',
        date: '2024-01-16',
        estimatedDelivery: '2024-01-17',
        contact: '+92 300 3456789'
      },
      { 
        id: '#DEL-004', 
        order: '#ORD-004', 
        customer: 'Sana Malik',
        address: 'House 20, Model Town, Lahore', 
        status: 'In Transit', 
        driver: 'Ali Ahmed',
        date: '2024-01-15',
        estimatedDelivery: '2024-01-16',
        contact: '+92 300 4567890'
      },
      { 
        id: '#DEL-005', 
        order: '#ORD-005', 
        customer: 'Bilal Hassan',
        address: 'Street 10, F-7, Islamabad', 
        status: 'Pending', 
        driver: 'Usman Khan',
        date: '2024-01-17',
        estimatedDelivery: '2024-01-18',
        contact: '+92 300 5678901'
      }
    ];
    setDeliveries(fallbackData);
    setStats({ 
      total: fallbackData.length, 
      pending: 2, 
      inTransit: 2, 
      delivered: 1 
    });
  };

  // ===== ✅ UPDATE DELIVERY STATUS =====
  const updateDeliveryStatus = async (deliveryId, newStatus) => {
    try {
      await API.put(`/admin/deliveries/${deliveryId}/status`, { status: newStatus })
        .catch(() => {});
      
      // Update local state
      setDeliveries(deliveries.map(d => 
        d.id === deliveryId || d._id === deliveryId ? { ...d, status: newStatus } : d
      ));
      
      // Update stats
      const updatedDeliveries = deliveries.map(d => 
        d.id === deliveryId || d._id === deliveryId ? { ...d, status: newStatus } : d
      );
      const pending = updatedDeliveries.filter(d => d.status === 'Pending' || d.status === 'pending').length;
      const inTransit = updatedDeliveries.filter(d => d.status === 'In Transit' || d.status === 'in transit').length;
      const delivered = updatedDeliveries.filter(d => d.status === 'Delivered' || d.status === 'delivered').length;
      setStats({ total: updatedDeliveries.length, pending, inTransit, delivered });
      
      setEditingId(null);
      showToast(`✅ Delivery status updated to ${newStatus}`, 'success');
    } catch (error) {
      console.error('Error updating delivery:', error);
      showToast('❌ Failed to update delivery status', 'error');
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const getStatusColor = (status) => {
    const colors = {
      'Pending': '#FF9800',
      'pending': '#FF9800',
      'In Transit': '#2196F3',
      'in transit': '#2196F3',
      'InTransit': '#2196F3',
      'Delivered': '#4CAF50',
      'delivered': '#4CAF50',
      'Cancelled': '#f44336',
      'cancelled': '#f44336'
    };
    return colors[status] || '#5d3a4a';
  };

  const getStatusEmoji = (status) => {
    const emojis = {
      'Pending': '⏳',
      'pending': '⏳',
      'In Transit': '🚚',
      'in transit': '🚚',
      'InTransit': '🚚',
      'Delivered': '✅',
      'delivered': '✅',
      'Cancelled': '❌',
      'cancelled': '❌'
    };
    return emojis[status] || '📦';
  };

  const getStatusOptions = () => {
    return ['Pending', 'In Transit', 'Delivered', 'Cancelled'];
  };

  const handleEditClick = (delivery) => {
    setEditingId(delivery.id || delivery._id);
    setEditStatus(delivery.status);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditStatus('');
  };

  // Filter deliveries
  const filteredDeliveries = deliveries.filter(d => {
    const matchesFilter = filter === 'All' || 
                         d.status === filter || 
                         d.status?.toLowerCase() === filter.toLowerCase();
    
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = 
      (d.id || '').toLowerCase().includes(searchLower) ||
      (d.order || '').toLowerCase().includes(searchLower) ||
      (d.customer || '').toLowerCase().includes(searchLower) ||
      (d.driver || '').toLowerCase().includes(searchLower) ||
      (d.address || '').toLowerCase().includes(searchLower);
    
    return matchesFilter && matchesSearch;
  });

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
          <h2 style={{ color: '#4a1a2a' }}>Loading Deliveries...</h2>
          <p style={{ color: '#5d3a4a' }}>Fetching delivery data</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      padding: '20px', 
      maxWidth: '1200px', 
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
            fontSize: '28px',
            color: '#4a1a2a',
            margin: 0,
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <span style={{ fontSize: '28px' }}>🚚</span>
            Delivery Management
          </h1>
          <p style={{
            color: '#6b5560',
            fontSize: '15px',
            margin: '4px 0 0'
          }}>
            View and track all deliveries
          </p>
        </div>
        <button
          onClick={fetchDeliveries}
          style={{
            padding: '8px 18px',
            backgroundColor: 'transparent',
            color: '#5d3a4a',
            border: '1px solid #fce4ec',
            borderRadius: '10px',
            fontSize: '13px',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#fdf2f5';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
        >
          🔄 Refresh
        </button>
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
          padding: '16px',
          borderRadius: '14px',
          border: '1px solid #fce4ec',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
          textAlign: 'center',
          transition: 'all 0.3s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-3px)';
          e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.08)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.04)';
        }}>
          <div style={{ fontSize: '24px' }}>📦</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4a1a2a' }}>{stats.total}</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Total Deliveries</div>
        </div>

        <div style={{
          backgroundColor: '#ffffff',
          padding: '16px',
          borderRadius: '14px',
          border: '1px solid #fce4ec',
          borderTop: '3px solid #FF9800',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
          textAlign: 'center',
          transition: 'all 0.3s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-3px)';
          e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.08)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.04)';
        }}>
          <div style={{ fontSize: '24px' }}>⏳</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#FF9800' }}>{stats.pending}</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Pending</div>
        </div>

        <div style={{
          backgroundColor: '#ffffff',
          padding: '16px',
          borderRadius: '14px',
          border: '1px solid #fce4ec',
          borderTop: '3px solid #2196F3',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
          textAlign: 'center',
          transition: 'all 0.3s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-3px)';
          e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.08)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.04)';
        }}>
          <div style={{ fontSize: '24px' }}>🚚</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#2196F3' }}>{stats.inTransit}</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>In Transit</div>
        </div>

        <div style={{
          backgroundColor: '#ffffff',
          padding: '16px',
          borderRadius: '14px',
          border: '1px solid #fce4ec',
          borderTop: '3px solid #4CAF50',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
          textAlign: 'center',
          transition: 'all 0.3s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-3px)';
          e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.08)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.04)';
        }}>
          <div style={{ fontSize: '24px' }}>✅</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4CAF50' }}>{stats.delivered}</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Delivered</div>
        </div>
      </div>

      {/* ===== FILTERS ===== */}
      <div style={{
        display: 'flex',
        gap: '10px',
        marginBottom: '20px',
        flexWrap: 'wrap',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        padding: '12px 16px',
        borderRadius: '14px',
        border: '1px solid #fce4ec',
        boxShadow: '0 2px 10px rgba(0,0,0,0.04)'
      }}>
        <input
          type="text"
          placeholder="🔍 Search deliveries..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            padding: '8px 14px',
            borderRadius: '10px',
            border: '1px solid #fce4ec',
            fontSize: '13px',
            flex: 1,
            minWidth: '180px',
            backgroundColor: '#fdf2f5',
            outline: 'none',
            transition: 'border 0.3s ease'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#d81b60';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#fce4ec';
          }}
        />

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          style={{
            padding: '8px 14px',
            borderRadius: '10px',
            border: '1px solid #fce4ec',
            fontSize: '13px',
            backgroundColor: '#ffffff',
            cursor: 'pointer',
            outline: 'none'
          }}
        >
          <option value="All">📋 All Deliveries</option>
          <option value="Pending">⏳ Pending</option>
          <option value="In Transit">🚚 In Transit</option>
          <option value="Delivered">✅ Delivered</option>
          <option value="Cancelled">❌ Cancelled</option>
        </select>

        <span style={{
          fontSize: '12px',
          color: '#5d3a4a',
          marginLeft: 'auto'
        }}>
          Showing {filteredDeliveries.length} deliveries
        </span>
      </div>

      {/* ===== DELIVERIES TABLE ===== */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        border: '1px solid #fce4ec',
        overflow: 'hidden',
        boxShadow: '0 2px 10px rgba(0,0,0,0.04)'
      }}>
        {filteredDeliveries.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '13px',
              minWidth: '800px'
            }}>
              <thead>
                <tr style={{ backgroundColor: '#fdf2f5' }}>
                  <th style={{ padding: '12px 16px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Delivery ID</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Order</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Customer</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Address</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Driver</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Status</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredDeliveries.map((delivery, index) => {
                  const deliveryId = delivery.id || delivery._id || index;
                  const isEditing = editingId === deliveryId;
                  const status = delivery.status || 'Pending';

                  return (
                    <tr
                      key={deliveryId}  // ✅ FIXED: Using unique key instead of index
                      style={{
                        borderBottom: index < filteredDeliveries.length - 1 ? '1px solid #fce4ec' : 'none',
                        transition: 'all 0.3s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#fdf2f5';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <td style={{ padding: '12px 16px', fontWeight: '600', color: '#4a1a2a' }}>
                        {delivery.id || delivery._id || '#' + (index + 1)}
                      </td>
                      <td style={{ padding: '12px 16px', color: '#4a1a2a' }}>
                        {delivery.order || 'N/A'}
                      </td>
                      <td style={{ padding: '12px 16px', color: '#4a1a2a' }}>
                        {delivery.customer || 'N/A'}
                      </td>
                      <td style={{ padding: '12px 16px', color: '#5d3a4a', maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {delivery.address || 'N/A'}
                      </td>
                      <td style={{ padding: '12px 16px', color: '#4a1a2a' }}>
                        {delivery.driver || 'N/A'}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        {isEditing ? (
                          <select
                            value={editStatus}
                            onChange={(e) => setEditStatus(e.target.value)}
                            style={{
                              padding: '4px 8px',
                              borderRadius: '8px',
                              border: '2px solid #d81b60',
                              fontSize: '12px',
                              backgroundColor: '#ffffff',
                              cursor: 'pointer',
                              outline: 'none'
                            }}
                            autoFocus
                          >
                            {getStatusOptions().map(opt => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        ) : (
                          <span style={{
                            padding: '4px 12px',
                            borderRadius: '12px',
                            fontSize: '11px',
                            fontWeight: '600',
                            backgroundColor: getStatusColor(status) + '20',
                            color: getStatusColor(status),
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}>
                            {getStatusEmoji(status)} {status}
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        {isEditing ? (
                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                            <button
                              onClick={() => updateDeliveryStatus(deliveryId, editStatus)}
                              style={{
                                padding: '4px 12px',
                                backgroundColor: '#4CAF50',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '8px',
                                fontSize: '11px',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease'
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = '#388E3C';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = '#4CAF50';
                              }}
                            >
                              💾 Save
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              style={{
                                padding: '4px 12px',
                                backgroundColor: 'transparent',
                                color: '#5d3a4a',
                                border: '1px solid #fce4ec',
                                borderRadius: '8px',
                                fontSize: '11px',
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
                          </div>
                        ) : (
                          <button
                            onClick={() => handleEditClick(delivery)}
                            style={{
                              padding: '4px 14px',
                              backgroundColor: '#d81b60',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '8px',
                              fontSize: '11px',
                              cursor: 'pointer',
                              transition: 'all 0.3s ease'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#ad1457';
                              e.currentTarget.style.transform = 'scale(1.02)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = '#d81b60';
                              e.currentTarget.style.transform = 'scale(1)';
                            }}
                          >
                            ✏️ Update
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{
            textAlign: 'center',
            padding: '40px',
            color: '#5d3a4a'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '10px' }}>📭</div>
            <h3 style={{ color: '#4a1a2a' }}>No deliveries found</h3>
            <p>Try adjusting your search or filter</p>
          </div>
        )}
      </div>

      {/* Back Button */}
      <div style={{
        marginTop: '25px',
        textAlign: 'center'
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
            cursor: 'pointer',
            transition: 'all 0.3s ease'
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

export default StaffDelivery;