import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function AdminStaff() {
  const navigate = useNavigate();

  // ===== STATE =====
  const [loading, setLoading] = useState(true);
  const [staff, setStaff] = useState([]);
  const [filteredStaff, setFilteredStaff] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [notification, setNotification] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    admins: 0,
    managers: 0,
    bakers: 0,
    delivery: 0,
    support: 0
  });

  // ===== FORM STATE =====
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'staff',
    status: 'active',
    password: '',
    confirmPassword: ''
  });

  // ===== ROLE OPTIONS =====
  const roleOptions = [
    { value: 'admin', label: '👑 Admin', color: '#d81b60' },
    { value: 'manager', label: '📊 Manager', color: '#FF9800' },
    { value: 'baker', label: '👨‍🍳 Baker', color: '#4CAF50' },
    { value: 'delivery', label: '🚚 Delivery', color: '#2196F3' },
    { value: 'support', label: '💬 Support', color: '#9C27B0' },
    { value: 'staff', label: '👤 Staff', color: '#607D8B' }
  ];

  // ===== CHECK ADMIN ACCESS =====
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
      alert('🔒 Admin access only!');
      navigate('/dashboard');
      return;
    }
    fetchStaff();
    fetchStats();
  }, []);

  // ===== FETCH STAFF =====
  const fetchStaff = async () => {
    try {
      setLoading(true);
      const res = await API.get('/admin/staff');
      console.log('✅ Staff data received:', res.data);
      setStaff(res.data);
      setFilteredStaff(res.data);
    } catch (error) {
      console.error('❌ Error fetching staff:', error);
      setNotification({ type: 'error', message: '❌ Failed to load staff' });
      setTimeout(() => setNotification(null), 3000);
      setStaff([]);
      setFilteredStaff([]);
    } finally {
      setLoading(false);
    }
  };

  // ===== FETCH STATS =====
  const fetchStats = async () => {
    try {
      const res = await API.get('/admin/staff/stats/summary');
      setStats(res.data);
    } catch (error) {
      console.error('❌ Error fetching stats:', error);
    }
  };

  // ===== CREATE STAFF =====
  const createStaff = async (data) => {
    try {
      console.log('📤 Sending staff data:', data);
      const res = await API.post('/admin/staff', data);
      console.log('✅ Staff created:', res.data);
      setNotification({ type: 'success', message: `✅ "${res.data.name}" added successfully!` });
      setTimeout(() => setNotification(null), 3000);
      await fetchStaff();
      await fetchStats();
      return true;
    } catch (error) {
      console.error('❌ Error creating staff:', error);
      console.error('❌ Response:', error.response?.data);
      setNotification({ 
        type: 'error', 
        message: error.response?.data?.message || '❌ Failed to add staff' 
      });
      setTimeout(() => setNotification(null), 3000);
      return false;
    }
  };

  // ===== UPDATE STAFF =====
  const updateStaff = async (id, data) => {
    try {
      console.log('📤 Updating staff:', data);
      const res = await API.put(`/admin/staff/${id}`, data);
      console.log('✅ Staff updated:', res.data);
      setNotification({ type: 'success', message: `✅ "${res.data.name}" updated successfully!` });
      setTimeout(() => setNotification(null), 3000);
      await fetchStaff();
      await fetchStats();
      return true;
    } catch (error) {
      console.error('❌ Error updating staff:', error);
      setNotification({ type: 'error', message: '❌ Failed to update staff' });
      setTimeout(() => setNotification(null), 3000);
      return false;
    }
  };

  // ===== TOGGLE STAFF STATUS =====
  const toggleStaffStatus = async (id, name, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    const action = newStatus === 'active' ? 'activated' : 'deactivated';
    
    if (!window.confirm(`⚠️ Are you sure you want to ${newStatus === 'active' ? 'activate' : 'deactivate'} "${name}"?`)) return;
    
    try {
      const res = await API.put(`/admin/staff/${id}/toggle-status`);
      setNotification({ type: 'success', message: `✅ "${name}" ${action} successfully!` });
      setTimeout(() => setNotification(null), 3000);
      await fetchStaff();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error toggling status:', error);
      setNotification({ type: 'error', message: '❌ Failed to update status' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // ===== DELETE STAFF =====
  const deleteStaff = async (id, name) => {
    if (!window.confirm(`⚠️ Are you sure you want to delete "${name}"? This cannot be undone!`)) return;
    
    try {
      await API.delete(`/admin/staff/${id}`);
      setNotification({ type: 'success', message: `🗑️ "${name}" deleted successfully!` });
      setTimeout(() => setNotification(null), 3000);
      await fetchStaff();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error deleting staff:', error);
      setNotification({ type: 'error', message: error.response?.data?.message || '❌ Failed to delete staff' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // ===== SEARCH & FILTER =====
  useEffect(() => {
    let filtered = staff;
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(member =>
        member.name?.toLowerCase().includes(term) ||
        member.email?.toLowerCase().includes(term) ||
        member.phone?.includes(term)
      );
    }
    
    if (roleFilter !== 'all') {
      filtered = filtered.filter(member => member.role === roleFilter);
    }
    
    setFilteredStaff(filtered);
  }, [searchTerm, roleFilter, staff]);

  // ===== HANDLE FORM CHANGE =====
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // ===== RESET FORM =====
  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      role: 'staff',
      status: 'active',
      password: '',
      confirmPassword: ''
    });
  };

  // ===== ADD STAFF - FIXED VERSION =====
  const handleAddStaff = async () => {
    console.log('📝 Form Data being submitted:', formData);
    
    // Validation
    if (!formData.name || !formData.email || !formData.role || !formData.password) {
      setNotification({ type: 'error', message: '⚠️ Please fill in all required fields!' });
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setNotification({ type: 'error', message: '⚠️ Passwords do not match!' });
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    if (formData.password.length < 6) {
      setNotification({ type: 'error', message: '⚠️ Password must be at least 6 characters!' });
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    try {
      setLoading(true);
      const response = await API.post('/admin/staff', {
        name: formData.name,
        email: formData.email.toLowerCase().trim(),
        phone: formData.phone || '',
        role: formData.role,
        password: formData.password,
        status: formData.status || 'active'
      });

      console.log('✅ Staff created successfully:', response.data);
      
      setNotification({ type: 'success', message: `✅ "${response.data.name}" added successfully!` });
      setTimeout(() => setNotification(null), 3000);
      
      setShowAddModal(false);
      resetForm();
      await fetchStaff();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error creating staff:', error);
      console.error('❌ Error response:', error.response?.data);
      setNotification({ 
        type: 'error', 
        message: error.response?.data?.message || '❌ Failed to add staff. Please try again.' 
      });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // ===== EDIT STAFF =====
  const editStaff = (member) => {
    setEditingStaff({ ...member });
    setShowEditModal(true);
  };

  // ===== SAVE EDIT - FIXED VERSION =====
  const saveStaffEdit = async () => {
    try {
      setLoading(true);
      const response = await API.put(`/admin/staff/${editingStaff._id}`, {
        name: editingStaff.name,
        email: editingStaff.email,
        phone: editingStaff.phone || '',
        role: editingStaff.role,
        status: editingStaff.status || 'active'
      });

      console.log('✅ Staff updated:', response.data);
      
      setNotification({ type: 'success', message: `✅ "${response.data.name}" updated successfully!` });
      setTimeout(() => setNotification(null), 3000);
      
      setShowEditModal(false);
      setEditingStaff(null);
      await fetchStaff();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error updating staff:', error);
      setNotification({ type: 'error', message: '❌ Failed to update staff' });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // ===== GET ROLE LABEL =====
  const getRoleLabel = (role) => {
    const found = roleOptions.find(r => r.value === role);
    return found ? found.label : role;
  };

  // ===== GET ROLE COLOR =====
  const getRoleColor = (role) => {
    const found = roleOptions.find(r => r.value === role);
    return found ? found.color : '#607D8B';
  };

  // ===== GET STATUS BADGE =====
  const getStatusBadge = (status) => {
    const colors = {
      'active': { bg: '#e8f5e9', color: '#4CAF50', label: 'Active' },
      'inactive': { bg: '#fff3e0', color: '#FF9800', label: 'Inactive' }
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
          <h2 style={{ color: '#4a1a2a' }}>Loading staff members...</h2>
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
            👔 Staff Management
          </h1>
          <p style={{
            color: '#5d3a4a',
            fontSize: '15px',
            marginTop: '2px'
          }}>
            {staff.length} staff members in database
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => { resetForm(); setShowAddModal(true); }}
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
            ➕ Add Staff
          </button>
          <button
            onClick={() => { fetchStaff(); fetchStats(); }}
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
          <div style={{ fontSize: '24px' }}>👥</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#4a1a2a' }}>{stats.total}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Total Staff</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '12px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>✅</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#4CAF50' }}>{stats.active}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Active</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '12px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>⏸️</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#FF9800' }}>{stats.inactive}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Inactive</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '12px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>👑</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#d81b60' }}>{stats.admins}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Admins</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '12px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>📊</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#FF9800' }}>{stats.managers}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Managers</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '12px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>👨‍🍳</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#4CAF50' }}>{stats.bakers}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Bakers</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '12px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>🚚</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#2196F3' }}>{stats.delivery}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Delivery</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '12px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>💬</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#9C27B0' }}>{stats.support}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Support</div>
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
                boxSizing: 'border-box',
                transition: 'all 0.3s ease'
              }}
            />
          </div>
          <div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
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
              <option value="all">All Roles</option>
              {roleOptions.map((role) => (
                <option key={role.value} value={role.value}>{role.label}</option>
              ))}
            </select>
          </div>
        </div>
        <div style={{
          fontSize: '14px',
          color: '#5d3a4a'
        }}>
          {filteredStaff.length} staff member{filteredStaff.length !== 1 ? 's' : ''} found
        </div>
      </div>

      {/* ===== STAFF TABLE ===== */}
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
                }}>Staff Member</th>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  color: '#4a1a2a',
                  fontWeight: '600'
                }}>Email</th>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  color: '#4a1a2a',
                  fontWeight: '600'
                }}>Phone</th>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'center',
                  color: '#4a1a2a',
                  fontWeight: '600'
                }}>Role</th>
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
              {filteredStaff.map((member, index) => {
                if (!member || !member._id) return null;
                
                return (
                  <tr
                    key={member._id || index}
                    style={{
                      borderBottom: index < filteredStaff.length - 1 ? '1px solid #fce4ec' : 'none',
                      transition: 'all 0.3s ease'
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
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}>
                      <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: getRoleColor(member.role),
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '14px',
                        fontWeight: 'bold'
                      }}>
                        {member.name ? member.name.charAt(0).toUpperCase() : 'S'}
                      </div>
                      <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{member.name}</span>
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      color: '#5d3a4a'
                    }}>
                      {member.email}
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      color: '#5d3a4a'
                    }}>
                      {member.phone || 'N/A'}
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      textAlign: 'center'
                    }}>
                      <span style={{
                        padding: '2px 12px',
                        borderRadius: '12px',
                        fontSize: '11px',
                        fontWeight: '600',
                        backgroundColor: getRoleColor(member.role) + '20',
                        color: getRoleColor(member.role)
                      }}>
                        {getRoleLabel(member.role)}
                      </span>
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      textAlign: 'center'
                    }}>
                      {getStatusBadge(member.status)}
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
                          onClick={() => editStaff(member)}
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
                          onClick={() => toggleStaffStatus(member._id, member.name, member.status)}
                          style={{
                            padding: '4px 10px',
                            backgroundColor: 'transparent',
                            color: member.status === 'active' ? '#FF9800' : '#4CAF50',
                            border: '1px solid ' + (member.status === 'active' ? '#FF9800' : '#4CAF50'),
                            borderRadius: '12px',
                            fontSize: '11px',
                            cursor: 'pointer'
                          }}
                        >
                          {member.status === 'active' ? '⏸️ Deactivate' : '▶️ Activate'}
                        </button>
                        {member.role !== 'admin' && (
                          <button
                            onClick={() => {
                              setSelectedStaff(member);
                              setShowDeleteConfirm(true);
                            }}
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
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredStaff.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '40px 20px',
            color: '#5d3a4a'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '10px' }}>🔍</div>
            <p>No staff members found matching your search.</p>
          </div>
        )}
      </div>

      {/* ===== ADD STAFF MODAL ===== */}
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
              ➕ Add Staff Member
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Add a new staff member to your bakery team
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
                  onChange={handleFormChange}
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
                  value={formData.email}
                  onChange={handleFormChange}
                  placeholder="staff@smartbakehub.com"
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
                  name="phone"
                  value={formData.phone}
                  onChange={handleFormChange}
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
                  Role *
                </label>
                <select
                  name="role"
                  value={formData.role}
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
                  {roleOptions.map((role) => (
                    <option key={role.value} value={role.value}>{role.label}</option>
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
                  Password *
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleFormChange}
                  placeholder="Enter password (min 6 chars)"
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
                  Confirm Password *
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleFormChange}
                  placeholder="Confirm password"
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
                  onClick={handleAddStaff}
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
                  ➕ Add Staff
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== EDIT STAFF MODAL ===== */}
      {showEditModal && editingStaff && (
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
              ✏️ Edit Staff Member
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Update staff member information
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
                  value={editingStaff.name || ''}
                  onChange={(e) => setEditingStaff({ ...editingStaff, name: e.target.value })}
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
                  value={editingStaff.email || ''}
                  onChange={(e) => setEditingStaff({ ...editingStaff, email: e.target.value })}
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
                  value={editingStaff.phone || ''}
                  onChange={(e) => setEditingStaff({ ...editingStaff, phone: e.target.value })}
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
                  Role
                </label>
                <select
                  value={editingStaff.role || 'staff'}
                  onChange={(e) => setEditingStaff({ ...editingStaff, role: e.target.value })}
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
                  {roleOptions.map((role) => (
                    <option key={role.value} value={role.value}>{role.label}</option>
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
                  Status
                </label>
                <select
                  value={editingStaff.status || 'active'}
                  onChange={(e) => setEditingStaff({ ...editingStaff, status: e.target.value })}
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
                  onClick={saveStaffEdit}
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

      {/* ===== DELETE CONFIRM MODAL ===== */}
      {showDeleteConfirm && selectedStaff && (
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
              Delete Staff Member?
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Are you sure you want to delete <strong>{selectedStaff.name}</strong>?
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
                onClick={() => deleteStaff(selectedStaff._id, selectedStaff.name)}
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

      {/* ===== ANIMATIONS ===== */}
      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>

    </div>
  );
}

export default AdminStaff;