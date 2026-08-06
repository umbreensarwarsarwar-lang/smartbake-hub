import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function AdminCustomers() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [notification, setNotification] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    blocked: 0
  });

  // ===== CHECK ADMIN ACCESS =====
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
      alert('🔒 Admin access only!');
      navigate('/dashboard');
      return;
    }
    fetchCustomers();
    fetchStats();
  }, []);

  // ===== FETCH CUSTOMERS =====
  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const res = await API.get('/admin/customers');
      setCustomers(res.data);
      setFilteredCustomers(res.data);
    } catch (error) {
      console.error('❌ Error fetching customers:', error);
      setNotification({ type: 'error', message: '❌ Failed to load customers' });
      setTimeout(() => setNotification(null), 3000);
      setCustomers([]);
      setFilteredCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  // ===== FETCH STATS =====
  const fetchStats = async () => {
    try {
      const res = await API.get('/admin/customers/stats/summary');
      setStats(res.data);
    } catch (error) {
      console.error('❌ Error fetching stats:', error);
    }
  };

  // ===== UPDATE CUSTOMER =====
  const updateCustomer = async (id, data) => {
    try {
      const res = await API.put(`/admin/customers/${id}`, data);
      setNotification({ type: 'success', message: `✅ Customer updated successfully!` });
      setTimeout(() => setNotification(null), 3000);
      await fetchCustomers();
      await fetchStats();
      return true;
    } catch (error) {
      console.error('❌ Error updating customer:', error);
      setNotification({ type: 'error', message: '❌ Failed to update customer' });
      setTimeout(() => setNotification(null), 3000);
      return false;
    }
  };

  // ===== TOGGLE STATUS =====
  const toggleCustomerStatus = async (id) => {
    try {
      const res = await API.put(`/admin/customers/${id}/toggle-status`);
      const action = res.data.message.includes('unblocked') ? 'unblocked' : 'blocked';
      setNotification({ type: 'success', message: `✅ Customer ${action} successfully!` });
      setTimeout(() => setNotification(null), 3000);
      await fetchCustomers();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error toggling status:', error);
      setNotification({ type: 'error', message: '❌ Failed to update status' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // ===== DELETE CUSTOMER =====
  const deleteCustomer = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete customer "${name}"?`)) return;
    
    try {
      await API.delete(`/admin/customers/${id}`);
      setNotification({ type: 'success', message: `🗑️ "${name}" deleted successfully!` });
      setTimeout(() => setNotification(null), 3000);
      await fetchCustomers();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error deleting customer:', error);
      setNotification({ type: 'error', message: '❌ Failed to delete customer' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // ===== SEARCH & FILTER =====
  useEffect(() => {
    let filtered = customers;
    
    // Filter by search
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(customer =>
        customer.name?.toLowerCase().includes(term) ||
        customer.email?.toLowerCase().includes(term) ||
        customer.phone?.includes(term)
      );
    }
    
    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(customer => customer.status === statusFilter);
    }
    
    setFilteredCustomers(filtered);
  }, [searchTerm, statusFilter, customers]);

  // ===== FORMAT DATE =====
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[date.getMonth()] + ' ' + date.getDate() + ', ' + date.getFullYear();
  };

  // ===== GET STATUS BADGE =====
  const getStatusBadge = (status) => {
    const colors = {
      'active': { bg: '#e8f5e9', color: '#4CAF50', label: 'Active' },
      'inactive': { bg: '#fff3e0', color: '#FF9800', label: 'Inactive' },
      'blocked': { bg: '#ffebee', color: '#f44336', label: 'Blocked' }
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

  // ===== VIEW CUSTOMER DETAILS =====
  const viewCustomerDetails = (customer) => {
    setSelectedCustomer(customer);
    setShowDetailsModal(true);
  };

  // ===== EDIT CUSTOMER =====
  const editCustomer = (customer) => {
    setEditingCustomer({ ...customer });
    setShowEditModal(true);
  };

  // ===== SAVE EDIT =====
  const saveCustomerEdit = async () => {
    const success = await updateCustomer(editingCustomer._id, editingCustomer);
    if (success) {
      setShowEditModal(false);
      setEditingCustomer(null);
    }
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
          <h2 style={{ color: '#4a1a2a' }}>Loading customers...</h2>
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
            👥 Customers
          </h1>
          <p style={{
            color: '#5d3a4a',
            fontSize: '15px',
            marginTop: '2px'
          }}>
            {customers.length} customers in database
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => { fetchCustomers(); fetchStats(); }}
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
          <div style={{ fontSize: '28px' }}>👥</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4a1a2a' }}>{stats.total}</div>
          <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Total Customers</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '28px' }}>✅</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4CAF50' }}>{stats.active}</div>
          <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Active</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '28px' }}>⏸️</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#FF9800' }}>{stats.inactive}</div>
          <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Inactive</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '28px' }}>🚫</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#f44336' }}>{stats.blocked}</div>
          <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Blocked</div>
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
              placeholder="🔍 Search by name, email or phone..."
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
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="blocked">Blocked</option>
            </select>
          </div>
        </div>
        <div style={{
          fontSize: '14px',
          color: '#5d3a4a'
        }}>
          {filteredCustomers.length} customer{filteredCustomers.length !== 1 ? 's' : ''} found
        </div>
      </div>

      {/* ===== CUSTOMERS TABLE ===== */}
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
                <th style={{ padding: '12px 16px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Customer</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Email</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Phone</th>
                <th style={{ padding: '12px 16px', textAlign: 'center', color: '#4a1a2a', fontWeight: '600' }}>Status</th>
                <th style={{ padding: '12px 16px', textAlign: 'center', color: '#4a1a2a', fontWeight: '600' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map((customer, index) => (
                <tr
                  key={customer._id}
                  style={{
                    borderBottom: index < filteredCustomers.length - 1 ? '1px solid #fce4ec' : 'none',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#fdf2f5'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                >
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: '#d81b60',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '14px',
                        fontWeight: 'bold'
                      }}>
                        {customer.name ? customer.name.charAt(0).toUpperCase() : 'U'}
                      </div>
                      <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{customer.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', color: '#5d3a4a' }}>{customer.email}</td>
                  <td style={{ padding: '12px 16px', color: '#5d3a4a' }}>{customer.phone || 'N/A'}</td>
                  <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                    {getStatusBadge(customer.status || 'inactive')}
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                    <div style={{
                      display: 'flex',
                      gap: '6px',
                      justifyContent: 'center',
                      flexWrap: 'wrap'
                    }}>
                      <button
                        onClick={() => viewCustomerDetails(customer)}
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
                      <button
                        onClick={() => editCustomer(customer)}
                        style={{
                          padding: '4px 10px',
                          backgroundColor: 'transparent',
                          color: '#FF9800',
                          border: '1px solid #FF9800',
                          borderRadius: '12px',
                          fontSize: '11px',
                          cursor: 'pointer'
                        }}
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => toggleCustomerStatus(customer._id)}
                        style={{
                          padding: '4px 10px',
                          backgroundColor: 'transparent',
                          color: customer.status === 'blocked' ? '#4CAF50' : '#f44336',
                          border: '1px solid ' + (customer.status === 'blocked' ? '#4CAF50' : '#f44336'),
                          borderRadius: '12px',
                          fontSize: '11px',
                          cursor: 'pointer'
                        }}
                      >
                        {customer.status === 'blocked' ? '🔓 Unblock' : '🔒 Block'}
                      </button>
                      <button
                        onClick={() => deleteCustomer(customer._id, customer.name)}
                        style={{
                          padding: '4px 10px',
                          backgroundColor: 'transparent',
                          color: '#f44336',
                          border: '1px solid #f44336',
                          borderRadius: '12px',
                          fontSize: '11px',
                          cursor: 'pointer'
                        }}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredCustomers.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '40px 20px',
            color: '#5d3a4a'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '10px' }}>🔍</div>
            <p>No customers found matching your search.</p>
          </div>
        )}
      </div>

      {/* ===== CUSTOMER DETAILS MODAL ===== */}
      {showDetailsModal && selectedCustomer && (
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

            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div style={{
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                backgroundColor: '#d81b60',
                color: '#fff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '32px',
                fontWeight: 'bold',
                marginBottom: '10px'
              }}>
                {selectedCustomer.name ? selectedCustomer.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <h2 style={{
                fontSize: '24px',
                color: '#4a1a2a',
                fontWeight: 'bold'
              }}>
                {selectedCustomer.name}
              </h2>
              <div style={{
                display: 'inline-block',
                padding: '4px 14px',
                borderRadius: '12px',
                backgroundColor: selectedCustomer.status === 'active' ? '#e8f5e9' : 
                               selectedCustomer.status === 'blocked' ? '#ffebee' : '#fff3e0',
                color: selectedCustomer.status === 'active' ? '#4CAF50' : 
                       selectedCustomer.status === 'blocked' ? '#f44336' : '#FF9800',
                fontSize: '13px',
                fontWeight: '600'
              }}>
                {selectedCustomer.status || 'Inactive'}
              </div>
            </div>

            <div style={{ display: 'grid', gap: '12px' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: '1px solid #fce4ec'
              }}>
                <span style={{ color: '#5d3a4a' }}>📧 Email</span>
                <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{selectedCustomer.email}</span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: '1px solid #fce4ec'
              }}>
                <span style={{ color: '#5d3a4a' }}>📞 Phone</span>
                <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{selectedCustomer.phone || 'N/A'}</span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: '1px solid #fce4ec'
              }}>
                <span style={{ color: '#5d3a4a' }}>📅 Joined</span>
                <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{formatDate(selectedCustomer.createdAt)}</span>
              </div>
              {selectedCustomer.address && (
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderTop: '1px solid #fce4ec',
                  marginTop: '8px',
                  paddingTop: '12px'
                }}>
                  <span style={{ color: '#5d3a4a' }}>📍 Address</span>
                  <span style={{ fontWeight: '500', color: '#4a1a2a', textAlign: 'right' }}>{selectedCustomer.address}</span>
                </div>
              )}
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
                  editCustomer(selectedCustomer);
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
                ✏️ Edit Customer
              </button>
              <button
                onClick={() => {
                  setShowDetailsModal(false);
                  navigate('/admin/orders');
                }}
                style={{
                  flex: 1,
                  padding: '10px',
                  backgroundColor: '#2196F3',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                📦 View Orders
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== EDIT CUSTOMER MODAL ===== */}
      {showEditModal && editingCustomer && (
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
              ✏️ Edit Customer
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Update customer information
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
                  value={editingCustomer.name || ''}
                  onChange={(e) => setEditingCustomer({ ...editingCustomer, name: e.target.value })}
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
                  Email Address *
                </label>
                <input
                  type="email"
                  value={editingCustomer.email || ''}
                  onChange={(e) => setEditingCustomer({ ...editingCustomer, email: e.target.value })}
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
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={editingCustomer.phone || ''}
                  onChange={(e) => setEditingCustomer({ ...editingCustomer, phone: e.target.value })}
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
                  value={editingCustomer.status || 'active'}
                  onChange={(e) => setEditingCustomer({ ...editingCustomer, status: e.target.value })}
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
                  <option value="active">✅ Active</option>
                  <option value="inactive">⏸️ Inactive</option>
                  <option value="blocked">🚫 Blocked</option>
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
                  Address
                </label>
                <input
                  type="text"
                  value={editingCustomer.address || ''}
                  onChange={(e) => setEditingCustomer({ ...editingCustomer, address: e.target.value })}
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
                  onClick={saveCustomerEdit}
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
    </div>
  );
}

export default AdminCustomers;