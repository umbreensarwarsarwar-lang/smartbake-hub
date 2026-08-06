import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function AdminDelivery() {
  const navigate = useNavigate();

  // ===== STATE =====
  const [loading, setLoading] = useState(true);
  const [deliveries, setDeliveries] = useState([]);
  const [filteredDeliveries, setFilteredDeliveries] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deliveryStaff, setDeliveryStaff] = useState([]);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [selectedStaff, setSelectedStaff] = useState('');
  const [notification, setNotification] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    assigned: 0,
    pickedUp: 0,
    outForDelivery: 0,
    delivered: 0,
    cancelled: 0
  });

  // ===== DELIVERY STATUSES =====
  const deliveryStatuses = [
    { value: 'pending', label: '⏳ Pending', color: '#FF9800' },
    { value: 'assigned', label: '👤 Assigned', color: '#2196F3' },
    { value: 'pickedUp', label: '📦 Picked Up', color: '#9C27B0' },
    { value: 'outForDelivery', label: '🚚 Out for Delivery', color: '#FF6F00' },
    { value: 'delivered', label: '✅ Delivered', color: '#4CAF50' },
    { value: 'cancelled', label: '❌ Cancelled', color: '#f44336' }
  ];

  // ===== CHECK ADMIN ACCESS =====
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
      alert('🔒 Admin access only!');
      navigate('/dashboard');
      return;
    }
    fetchDeliveries();
    fetchDeliveryStaff();
    fetchStats();
  }, []);

  // ===== FETCH DELIVERIES =====
  const fetchDeliveries = async () => {
    try {
      setLoading(true);
      const res = await API.get('/admin/deliveries');
      setDeliveries(res.data);
      setFilteredDeliveries(res.data);
    } catch (error) {
      console.error('❌ Error fetching deliveries:', error);
      setNotification({ type: 'error', message: '❌ Failed to load deliveries' });
      setTimeout(() => setNotification(null), 3000);
      setDeliveries([]);
      setFilteredDeliveries([]);
    } finally {
      setLoading(false);
    }
  };

  // ===== FETCH DELIVERY STAFF =====
  const fetchDeliveryStaff = async () => {
    try {
      const res = await API.get('/admin/deliveries/staff');
      setDeliveryStaff(res.data);
    } catch (error) {
      console.error('❌ Error fetching delivery staff:', error);
      // Use mock staff as fallback
      setDeliveryStaff([
        { id: 1, name: 'Ali Ahmed', phone: '+92-300-1111111', vehicle: 'Bike', status: 'available' },
        { id: 2, name: 'Usman Khan', phone: '+92-300-2222222', vehicle: 'Car', status: 'available' },
        { id: 3, name: 'Farhan Malik', phone: '+92-300-3333333', vehicle: 'Bike', status: 'busy' },
        { id: 4, name: 'Zain Ali', phone: '+92-300-4444444', vehicle: 'Car', status: 'available' }
      ]);
    }
  };

  // ===== FETCH STATS =====
  const fetchStats = async () => {
    try {
      const res = await API.get('/admin/deliveries/stats/summary');
      setStats(res.data);
    } catch (error) {
      console.error('❌ Error fetching stats:', error);
    }
  };

  // ===== ASSIGN DELIVERY PERSON =====
  const assignDeliveryPerson = async () => {
    if (!selectedStaff) {
      setNotification({ type: 'error', message: '⚠️ Please select a delivery person!' });
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    const staffMember = deliveryStaff.find(s => s.id === parseInt(selectedStaff) || s.id === selectedStaff);
    if (!staffMember) {
      setNotification({ type: 'error', message: '⚠️ Invalid delivery person selected!' });
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    try {
      await API.put(`/admin/deliveries/${selectedDelivery._id}/assign`, {
        deliveryPersonId: staffMember.id,
        deliveryPersonName: staffMember.name
      });
      
      setNotification({ type: 'success', message: `✅ Delivery assigned to ${staffMember.name}!` });
      setTimeout(() => setNotification(null), 3000);
      
      setShowAssignModal(false);
      setSelectedDelivery(null);
      setSelectedStaff('');
      
      await fetchDeliveries();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error assigning delivery:', error);
      setNotification({ type: 'error', message: '❌ Failed to assign delivery' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // ===== UPDATE DELIVERY STATUS =====
  const updateDeliveryStatus = async (deliveryId, newStatus) => {
    const statusLabels = {
      'pending': 'Pending',
      'assigned': 'Assigned',
      'pickedUp': 'Picked Up',
      'outForDelivery': 'Out for Delivery',
      'delivered': 'Delivered',
      'cancelled': 'Cancelled'
    };

    if (!window.confirm(`⚠️ Update delivery status to "${statusLabels[newStatus]}"?`)) return;

    try {
      await API.put(`/admin/deliveries/${deliveryId}/status`, { status: newStatus });
      
      setNotification({ type: 'success', message: `✅ Delivery status updated to "${statusLabels[newStatus]}"!` });
      setTimeout(() => setNotification(null), 3000);
      
      await fetchDeliveries();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error updating delivery status:', error);
      setNotification({ type: 'error', message: error.response?.data?.message || '❌ Failed to update status' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // ===== SEARCH & FILTER =====
  useEffect(() => {
    let filtered = deliveries;
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(delivery =>
        delivery.orderId?.toLowerCase().includes(term) ||
        delivery.customerName?.toLowerCase().includes(term) ||
        delivery.address?.toLowerCase().includes(term)
      );
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(delivery => delivery.status === statusFilter);
    }
    
    setFilteredDeliveries(filtered);
  }, [searchTerm, statusFilter, deliveries]);

  // ===== FORMAT DATE =====
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return months[date.getMonth()] + ' ' + date.getDate() + ', ' + date.getFullYear() + ' ' + hours + ':' + minutes;
  };

  // ===== GET STATUS LABEL =====
  const getStatusLabel = (status) => {
    const found = deliveryStatuses.find(s => s.value === status);
    return found ? found.label : status;
  };

  // ===== GET STATUS COLOR =====
  const getStatusColor = (status) => {
    const found = deliveryStatuses.find(s => s.value === status);
    return found ? found.color : '#9E9E9E';
  };

  // ===== GET STATUS BADGE =====
  const getStatusBadge = (status) => {
    const color = getStatusColor(status);
    return (
      <span style={{
        padding: '3px 12px',
        borderRadius: '12px',
        fontSize: '11px',
        fontWeight: '600',
        backgroundColor: color + '20',
        color: color,
        border: '1px solid ' + color
      }}>
        {getStatusLabel(status)}
      </span>
    );
  };

  // ===== OPEN ASSIGN MODAL =====
  const openAssignModal = (delivery) => {
    setSelectedDelivery(delivery);
    setSelectedStaff('');
    setShowAssignModal(true);
  };

  // ===== GET AVAILABLE STAFF =====
  const getAvailableStaff = () => {
    return deliveryStaff.filter(s => s.status === 'available');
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
          <h2 style={{ color: '#4a1a2a' }}>Loading deliveries...</h2>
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
            🚚 Delivery Management
          </h1>
          <p style={{
            color: '#5d3a4a',
            fontSize: '15px',
            marginTop: '2px'
          }}>
            {deliveries.length} deliveries in database
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => { fetchDeliveries(); fetchStats(); }}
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
        gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
        gap: '12px',
        marginBottom: '25px'
      }}>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '12px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>📦</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#4a1a2a' }}>{stats.total}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Total</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '12px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>⏳</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#FF9800' }}>{stats.pending}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Pending</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '12px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>👤</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#2196F3' }}>{stats.assigned}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Assigned</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '12px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>📦</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#9C27B0' }}>{stats.pickedUp}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Picked Up</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '12px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>🚚</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#FF6F00' }}>{stats.outForDelivery}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Out for Delivery</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '12px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>✅</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#4CAF50' }}>{stats.delivered}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Delivered</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '12px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>❌</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#f44336' }}>{stats.cancelled}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Cancelled</div>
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
              placeholder="🔍 Search by order ID, customer or address..."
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
              <option value="all">All Status</option>
              {deliveryStatuses.map((status) => (
                <option key={status.value} value={status.value}>{status.label}</option>
              ))}
            </select>
          </div>
        </div>
        <div style={{
          fontSize: '14px',
          color: '#5d3a4a'
        }}>
          {filteredDeliveries.length} delivery{filteredDeliveries.length !== 1 ? 's' : ''} found
        </div>
      </div>

      {/* ===== DELIVERIES TABLE ===== */}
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
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  color: '#4a1a2a',
                  fontWeight: '600'
                }}>Order ID</th>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  color: '#4a1a2a',
                  fontWeight: '600'
                }}>Customer</th>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  color: '#4a1a2a',
                  fontWeight: '600'
                }}>Address</th>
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
                }}>Delivery Person</th>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'center',
                  color: '#4a1a2a',
                  fontWeight: '600'
                }}>Total</th>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'center',
                  color: '#4a1a2a',
                  fontWeight: '600'
                }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDeliveries.map((delivery, index) => {
                const canAssign = delivery.status === 'pending';
                const isDelivered = delivery.status === 'delivered';
                const isCancelled = delivery.status === 'cancelled';
                const canUpdate = !isDelivered && !isCancelled;
                
                return (
                  <tr
                    key={delivery._id || index}
                    style={{
                      borderBottom: index < filteredDeliveries.length - 1 ? '1px solid #fce4ec' : 'none',
                      transition: 'all 0.3s ease',
                      opacity: isDelivered || isCancelled ? 0.7 : 1
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#fdf2f5';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <td style={{
                      padding: '12px 16px',
                      fontWeight: 'bold',
                      color: '#d81b60'
                    }}>
                      {delivery.orderId}
                    </td>
                    <td style={{
                      padding: '12px 16px'
                    }}>
                      <div style={{ fontWeight: '500', color: '#4a1a2a' }}>{delivery.customerName}</div>
                      <div style={{ fontSize: '12px', color: '#5d3a4a' }}>{delivery.customerPhone}</div>
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      color: '#5d3a4a',
                      fontSize: '13px'
                    }}>
                      {delivery.address}
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      textAlign: 'center'
                    }}>
                      {getStatusBadge(delivery.status)}
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      textAlign: 'center',
                      color: '#4a1a2a'
                    }}>
                      {delivery.deliveryPerson || '—'}
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      textAlign: 'center',
                      fontWeight: 'bold',
                      color: '#d81b60'
                    }}>
                      Rs. {delivery.total}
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
                        {canAssign && (
                          <button
                            onClick={() => openAssignModal(delivery)}
                            style={{
                              padding: '4px 12px',
                              backgroundColor: '#d81b60',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '12px',
                              fontSize: '11px',
                              cursor: 'pointer'
                            }}
                          >
                            👤 Assign
                          </button>
                        )}
                        
                        {canUpdate && (
                          <select
                            onChange={(e) => {
                              updateDeliveryStatus(delivery._id, e.target.value);
                            }}
                            style={{
                              padding: '4px 8px',
                              borderRadius: '12px',
                              border: '1px solid #fce4ec',
                              fontSize: '11px',
                              backgroundColor: '#fdf2f5',
                              color: '#4a1a2a',
                              cursor: 'pointer'
                            }}
                            defaultValue=""
                          >
                            <option value="">Update Status</option>
                            {deliveryStatuses.map((status) => {
                              if (status.value === 'pending' || status.value === 'cancelled') return null;
                              if (delivery.status === status.value) return null;
                              if (delivery.status === 'assigned' && status.value === 'pending') return null;
                              if (delivery.status === 'pickedUp' && (status.value === 'pending' || status.value === 'assigned')) return null;
                              if (delivery.status === 'outForDelivery' && (status.value === 'pending' || status.value === 'assigned' || status.value === 'pickedUp')) return null;
                              return <option key={status.value} value={status.value}>{status.label}</option>;
                            })}
                          </select>
                        )}
                        
                        <button
                          onClick={() => {
                            setSelectedDelivery(delivery);
                            setShowDetailsModal(true);
                          }}
                          style={{
                            padding: '4px 10px',
                            backgroundColor: 'transparent',
                            color: '#2196F3',
                            border: '1px solid #2196F3',
                            borderRadius: '12px',
                            fontSize: '11px',
                            cursor: 'pointer'
                          }}
                        >
                          👁️ View
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredDeliveries.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '40px 20px',
            color: '#5d3a4a'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '10px' }}>🔍</div>
            <p>No deliveries found matching your search.</p>
          </div>
        )}
      </div>

      {/* ===== ASSIGN MODAL ===== */}
      {showAssignModal && selectedDelivery && (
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
        onClick={() => setShowAssignModal(false)}>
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
              onClick={() => setShowAssignModal(false)}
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
              👤 Assign Delivery Person
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Assign a delivery person to order <strong>{selectedDelivery.orderId}</strong>
            </p>

            <div style={{
              backgroundColor: '#fdf2f5',
              borderRadius: '12px',
              padding: '15px',
              marginBottom: '20px',
              border: '1px solid #fce4ec'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                <span style={{ color: '#5d3a4a' }}>Customer</span>
                <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{selectedDelivery.customerName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                <span style={{ color: '#5d3a4a' }}>Address</span>
                <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{selectedDelivery.address}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                <span style={{ color: '#5d3a4a' }}>Total</span>
                <span style={{ fontWeight: 'bold', color: '#d81b60' }}>Rs. {selectedDelivery.total}</span>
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
                Select Delivery Person *
              </label>
              <select
                value={selectedStaff}
                onChange={(e) => setSelectedStaff(e.target.value)}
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
                <option value="">Select a delivery person...</option>
                {getAvailableStaff().map((staff) => (
                  <option key={staff.id} value={staff.id}>{staff.name} ({staff.vehicle})</option>
                ))}
              </select>
            </div>

            <div style={{
              display: 'flex',
              gap: '12px',
              marginTop: '20px'
            }}>
              <button
                onClick={() => setShowAssignModal(false)}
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
                onClick={assignDeliveryPerson}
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
                👤 Assign
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== DETAILS MODAL ===== */}
      {showDetailsModal && selectedDelivery && (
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
              📦 Delivery Details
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
                <span style={{ color: '#5d3a4a' }}>Order ID</span>
                <span style={{ fontWeight: 'bold', color: '#d81b60' }}>{selectedDelivery.orderId}</span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: '1px solid #fce4ec'
              }}>
                <span style={{ color: '#5d3a4a' }}>Customer</span>
                <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{selectedDelivery.customerName}</span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: '1px solid #fce4ec'
              }}>
                <span style={{ color: '#5d3a4a' }}>Phone</span>
                <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{selectedDelivery.customerPhone}</span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: '1px solid #fce4ec'
              }}>
                <span style={{ color: '#5d3a4a' }}>Address</span>
                <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{selectedDelivery.address}</span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: '1px solid #fce4ec'
              }}>
                <span style={{ color: '#5d3a4a' }}>Status</span>
                <span>{getStatusBadge(selectedDelivery.status)}</span>
              </div>
              {selectedDelivery.deliveryPerson && (
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderBottom: '1px solid #fce4ec'
                }}>
                  <span style={{ color: '#5d3a4a' }}>Delivery Person</span>
                  <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{selectedDelivery.deliveryPerson}</span>
                </div>
              )}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: '1px solid #fce4ec'
              }}>
                <span style={{ color: '#5d3a4a' }}>Order Time</span>
                <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{formatDate(selectedDelivery.orderTime)}</span>
              </div>
              {selectedDelivery.estimatedDelivery && (
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderBottom: '1px solid #fce4ec'
                }}>
                  <span style={{ color: '#5d3a4a' }}>Estimated Delivery</span>
                  <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{formatDate(selectedDelivery.estimatedDelivery)}</span>
                </div>
              )}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: '1px solid #fce4ec'
              }}>
                <span style={{ color: '#5d3a4a' }}>Items</span>
                <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{selectedDelivery.items?.join(', ') || 'N/A'}</span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0'
              }}>
                <span style={{ color: '#5d3a4a' }}>Total</span>
                <span style={{ fontWeight: 'bold', color: '#d81b60' }}>Rs. {selectedDelivery.total}</span>
              </div>
              {selectedDelivery.deliveryNotes && (
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderTop: '1px solid #fce4ec',
                  marginTop: '8px',
                  paddingTop: '12px'
                }}>
                  <span style={{ color: '#5d3a4a' }}>📝 Notes</span>
                  <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{selectedDelivery.deliveryNotes}</span>
                </div>
              )}
            </div>

            <div style={{
              display: 'flex',
              gap: '10px',
              marginTop: '20px',
              flexWrap: 'wrap'
            }}>
              {selectedDelivery.status !== 'delivered' && selectedDelivery.status !== 'cancelled' && (
                <>
                  <button
                    onClick={() => {
                      setShowDetailsModal(false);
                      openAssignModal(selectedDelivery);
                    }}
                    style={{
                      flex: 1,
                      padding: '10px',
                      backgroundColor: '#d81b60',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '12px',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: 'pointer'
                    }}
                  >
                    👤 Assign Delivery
                  </button>
                  <button
                    onClick={() => {
                      setShowDetailsModal(false);
                      updateDeliveryStatus(selectedDelivery._id, 'delivered');
                    }}
                    style={{
                      flex: 1,
                      padding: '10px',
                      backgroundColor: '#4CAF50',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '12px',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: 'pointer'
                    }}
                  >
                    ✅ Mark Delivered
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDelivery;