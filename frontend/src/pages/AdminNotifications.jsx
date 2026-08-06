// frontend/src/pages/AdminNotifications.jsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function AdminNotifications() {
  const navigate = useNavigate();
  
  // ===== STATE =====
  const [activeTab, setActiveTab] = useState('send');
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [stats, setStats] = useState({
    totalSent: 0,
    totalOpened: 0,
    pending: 0,
    draft: 0,
    openRate: 0
  });

  // ===== FORM DATA =====
  const [formData, setFormData] = useState({
    type: 'announcement',
    title: '',
    message: '',
    recipients: 'all',
    priority: 'medium',
    scheduledFor: '',
    status: 'sent'
  });

  // ===== SEARCH & FILTER =====
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [filteredNotifications, setFilteredNotifications] = useState([]);

  // ===== PAGINATION =====
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [itemsPerPage] = useState(10);

  // ===== CHECK ADMIN ACCESS =====
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
      alert('🔒 Admin access only!');
      navigate('/dashboard');
      return;
    }
    fetchNotifications();
    fetchStats();
  }, []);

  // ===== FETCH NOTIFICATIONS =====
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      
      const params = {
        page: currentPage,
        limit: itemsPerPage,
        search: searchTerm || undefined,
        type: typeFilter !== 'all' ? typeFilter : undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined
      };
      
      console.log('📡 Fetching notifications with params:', params);
      
      const response = await API.get('/admin/notifications', { params });
      
      console.log('📦 Full API Response:', response);
      console.log('📦 Response Data:', response.data);
      console.log('📦 Is Array?', Array.isArray(response.data));
      
      // ✅ Handle different response formats
      let notificationsArray = [];
      let statsObject = {
        totalSent: 0,
        totalOpened: 0,
        pending: 0,
        draft: 0,
        openRate: 0
      };
      let paginationObject = { pages: 1 };
      
      if (Array.isArray(response.data)) {
        // Format 1: Direct array from your backend
        notificationsArray = response.data;
        console.log('✅ Format 1: Direct array with', notificationsArray.length, 'items');
      } else if (response.data && typeof response.data === 'object') {
        // Format 2: Object with data property
        if (response.data.data && Array.isArray(response.data.data)) {
          notificationsArray = response.data.data;
          statsObject = response.data.stats || statsObject;
          paginationObject = response.data.pagination || paginationObject;
          console.log('✅ Format 2: Object with data property,', notificationsArray.length, 'items');
        } 
        // Format 3: Object with notifications property
        else if (response.data.notifications && Array.isArray(response.data.notifications)) {
          notificationsArray = response.data.notifications;
          statsObject = response.data.stats || statsObject;
          console.log('✅ Format 3: Object with notifications property,', notificationsArray.length, 'items');
        }
        // Format 4: Try to find any array in the response
        else {
          for (let key in response.data) {
            if (Array.isArray(response.data[key])) {
              notificationsArray = response.data[key];
              console.log('✅ Format 4: Found array in property "' + key + '" with', notificationsArray.length, 'items');
              break;
            }
          }
        }
      }
      
      console.log('📊 Final notifications array:', notificationsArray);
      console.log('📊 Final stats:', statsObject);
      
      // Update state
      setNotifications(notificationsArray);
      setFilteredNotifications(notificationsArray);
      setStats({
        totalSent: statsObject.totalSent || 0,
        totalOpened: statsObject.totalOpened || 0,
        pending: statsObject.pending || statsObject.totalScheduled || 0,
        draft: statsObject.draft || statsObject.totalDrafts || 0,
        openRate: statsObject.openRate || 0
      });
      setTotalPages(paginationObject.pages || 1);
      
      if (notificationsArray.length === 0) {
        setNotification({
          type: 'info',
          message: '📭 No notifications found'
        });
        setTimeout(() => setNotification(null), 3000);
      }
      
    } catch (error) {
      console.error('❌ Error fetching notifications:', error);
      console.error('Error response:', error.response);
      console.error('Error data:', error.response?.data);
      
      setNotification({
        type: 'error',
        message: error.response?.data?.message || error.message || '❌ Failed to load notifications'
      });
      setTimeout(() => setNotification(null), 3000);
      setNotifications([]);
      setFilteredNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  // ===== FETCH STATS =====
  const fetchStats = async () => {
    try {
      const response = await API.get('/admin/notifications/stats/summary');
      console.log('📊 Stats response:', response.data);
      
      // Handle different response formats
      let statsData = {};
      if (response.data && typeof response.data === 'object') {
        if (response.data.data) {
          statsData = response.data.data;
        } else {
          statsData = response.data;
        }
      }
      
      setStats({
        totalSent: statsData.totalSent || 0,
        totalOpened: statsData.totalOpened || 0,
        pending: statsData.pending || statsData.totalScheduled || 0,
        draft: statsData.draft || statsData.totalDrafts || 0,
        openRate: statsData.openRate || 0
      });
    } catch (error) {
      console.error('❌ Error fetching stats:', error);
    }
  };

  // ===== HANDLE SEND =====
  const handleSend = async () => {
    if (!formData.title || !formData.message) {
      setNotification({
        type: 'error',
        message: '❌ Please fill in all fields'
      });
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    try {
      setLoading(true);
      
      const payload = {
        type: formData.type,
        title: formData.title,
        message: formData.message,
        recipients: formData.recipients,
        priority: formData.priority,
        scheduleDate: formData.scheduledFor || null
      };
      
      console.log('📤 Sending notification:', payload);
      
      const response = await API.post('/admin/notifications', payload);
      
      console.log('✅ Notification sent:', response.data);
      
      setNotification({
        type: 'success',
        message: `✅ Notification ${formData.scheduledFor ? 'scheduled' : 'sent'} successfully!`
      });
      
      // Refresh data
      await fetchNotifications();
      await fetchStats();
      
      // Reset form
      setFormData({
        type: 'announcement',
        title: '',
        message: '',
        recipients: 'all',
        priority: 'medium',
        scheduledFor: '',
        status: 'sent'
      });
      
      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      console.error('❌ Error sending notification:', error);
      setNotification({
        type: 'error',
        message: error.response?.data?.message || '❌ Failed to send notification'
      });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // ===== HANDLE DELETE =====
  const handleDelete = async (id) => {
    if (!window.confirm('⚠️ Delete this notification permanently?')) return;
    
    try {
      setLoading(true);
      await API.delete(`/admin/notifications/${id}`);
      
      setNotification({
        type: 'success',
        message: '🗑️ Deleted successfully!'
      });
      
      await fetchNotifications();
      await fetchStats();
      
      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      console.error('❌ Error deleting notification:', error);
      setNotification({
        type: 'error',
        message: error.response?.data?.message || '❌ Failed to delete notification'
      });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // ===== HANDLE BULK DELETE =====
  const handleBulkDelete = async () => {
    const selectedIds = notifications
      .filter(n => n.selected)
      .map(n => n._id);
    
    if (selectedIds.length === 0) {
      setNotification({
        type: 'error',
        message: '⚠️ Please select at least one notification to delete'
      });
      setTimeout(() => setNotification(null), 3000);
      return;
    }
    
    if (!window.confirm(`⚠️ Delete ${selectedIds.length} notification(s) permanently?`)) return;
    
    try {
      setLoading(true);
      
      // Delete one by one (since bulk delete might not be implemented)
      for (const id of selectedIds) {
        await API.delete(`/admin/notifications/${id}`);
      }
      
      setNotification({
        type: 'success',
        message: `✅ ${selectedIds.length} notification(s) deleted successfully!`
      });
      
      await fetchNotifications();
      await fetchStats();
      
      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      console.error('❌ Error bulk deleting:', error);
      setNotification({
        type: 'error',
        message: error.response?.data?.message || '❌ Failed to delete notifications'
      });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // ===== SEARCH & FILTER =====
  useEffect(() => {
    let filtered = notifications;
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(n =>
        n.title?.toLowerCase().includes(term) ||
        n.message?.toLowerCase().includes(term)
      );
    }
    
    if (typeFilter !== 'all') {
      filtered = filtered.filter(n => n.type === typeFilter);
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(n => n.status === statusFilter);
    }
    
    setFilteredNotifications(filtered);
  }, [searchTerm, typeFilter, statusFilter, notifications]);

  // ===== GET TYPE BADGE =====
  const getTypeBadge = (type) => {
    const badges = {
      announcement: { text: '📢 Announcement', color: '#d81b60', bg: '#fce4ec' },
      promotion: { text: '🎯 Promotion', color: '#FF9800', bg: '#fff3e0' },
      order: { text: '📦 Order', color: '#2196F3', bg: '#e3f2fd' },
      reminder: { text: '⏰ Reminder', color: '#9C27B0', bg: '#f3e5f5' },
      system: { text: '⚙️ System', color: '#4CAF50', bg: '#e8f5e9' },
      alert: { text: '🚨 Alert', color: '#f44336', bg: '#ffebee' }
    };
    return badges[type] || badges.announcement;
  };

  // ===== GET STATUS BADGE =====
  const getStatusBadge = (status) => {
    const badges = {
      sent: { text: '✅ Sent', color: '#4CAF50', bg: '#e8f5e9' },
      scheduled: { text: '📅 Scheduled', color: '#FF9800', bg: '#fff3e0' },
      pending: { text: '⏳ Pending', color: '#FF9800', bg: '#fff3e0' },
      draft: { text: '📝 Draft', color: '#9E9E9E', bg: '#f5f5f5' },
      failed: { text: '❌ Failed', color: '#f44336', bg: '#ffebee' }
    };
    return badges[status] || badges.draft;
  };

  // ===== GET PRIORITY BADGE =====
  const getPriorityBadge = (priority) => {
    const badges = {
      low: { text: '🟢 Low', color: '#4CAF50' },
      medium: { text: '🟡 Medium', color: '#FF9800' },
      high: { text: '🟠 High', color: '#FF5722' },
      urgent: { text: '🔴 Urgent', color: '#f44336' }
    };
    return badges[priority] || badges.medium;
  };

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
    { id: 'send', icon: '✉️', label: 'Send Notification' },
    { id: 'history', icon: '📋', label: 'History' },
    { id: 'scheduled', icon: '📅', label: 'Scheduled' }
  ];

  // ===== NOTIFICATION TYPES =====
  const notificationTypes = [
    { value: 'announcement', label: '📢 Announcement' },
    { value: 'promotion', label: '🎯 Promotion' },
    { value: 'order', label: '📦 Order Update' },
    { value: 'reminder', label: '⏰ Reminder' },
    { value: 'system', label: '⚙️ System' }
  ];

  // ===== RECIPIENT OPTIONS =====
  const recipientOptions = [
    { value: 'all', label: '👥 All Customers' },
    { value: 'new', label: '🆕 New Customers' },
    { value: 'returning', label: '🔄 Returning Customers' },
    { value: 'staff', label: '👤 Staff Members' }
  ];

  // ===== PRIORITY OPTIONS =====
  const priorityOptions = [
    { value: 'low', label: '🟢 Low' },
    { value: 'medium', label: '🟡 Medium' },
    { value: 'high', label: '🟠 High' },
    { value: 'urgent', label: '🔴 Urgent' }
  ];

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
          backgroundColor: notification.type === 'success' ? '#e8f5e9' : 
                          notification.type === 'info' ? '#e3f2fd' : '#ffebee',
          color: notification.type === 'success' ? '#2e7d32' : 
                 notification.type === 'info' ? '#0d47a1' : '#c62828',
          borderRadius: '12px',
          marginBottom: '20px',
          border: `1px solid ${notification.type === 'success' ? '#4CAF50' : 
                                 notification.type === 'info' ? '#2196F3' : '#f44336'}`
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
            🔔 Notifications
          </h1>
          <p style={{
            color: '#5d3a4a',
            fontSize: '15px',
            marginTop: '2px'
          }}>
            Send and manage notifications for your customers
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {/* Debug Button */}
          <button
            onClick={async () => {
              try {
                const res = await API.get('/admin/notifications');
                console.log('🔍 RAW RESPONSE:', res);
                console.log('🔍 DATA TYPE:', typeof res.data);
                console.log('🔍 IS ARRAY:', Array.isArray(res.data));
                console.log('🔍 DATA:', res.data);
                if (Array.isArray(res.data)) {
                  alert(`✅ Found ${res.data.length} notifications (direct array)`);
                } else if (res.data?.data && Array.isArray(res.data.data)) {
                  alert(`✅ Found ${res.data.data.length} notifications (data property)`);
                } else {
                  alert('⚠️ Unknown format. Check console.');
                }
              } catch (err) {
                console.error('Test error:', err);
                alert('Error: ' + err.message);
              }
            }}
            style={{
              padding: '8px 16px',
              backgroundColor: '#2196F3',
              color: 'white',
              border: 'none',
              borderRadius: '25px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            🔍 Debug
          </button>
          <button
            onClick={() => { fetchNotifications(); fetchStats(); }}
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

      {/* ===== STATS CARDS ===== */}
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
          <div style={{ fontSize: '24px' }}>📤</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#4a1a2a' }}>{stats.totalSent || 0}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Total Sent</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>👁️</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#4CAF50' }}>{stats.totalOpened || 0}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Opened</div>
          <div style={{ fontSize: '11px', color: '#8a6d5a' }}>{stats.openRate || 0}% rate</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>⏳</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#FF9800' }}>{stats.pending || 0}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Pending</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>📝</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#9E9E9E' }}>{stats.draft || 0}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Drafts</div>
        </div>
      </div>

      {/* ===== TABS ===== */}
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
              gap: '8px'
            }}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* ============================================================ */}
      {/* ===== SEND TAB ===== */}
      {/* ============================================================ */}
      {activeTab === 'send' && (
        <div style={{
          backgroundColor: '#ffffff',
          padding: '30px',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)'
        }}>
          <h2 style={{
            fontSize: '22px',
            color: '#4a1a2a',
            fontWeight: 'bold',
            marginBottom: '5px'
          }}>
            ✉️ Send New Notification
          </h2>
          <p style={{
            fontSize: '14px',
            color: '#5d3a4a',
            marginBottom: '25px'
          }}>
            Create and send notifications to your customers
          </p>

          <div style={{ display: 'grid', gap: '18px' }}>
            {/* Type */}
            <div>
              <label style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#4a1a2a',
                display: 'block',
                marginBottom: '5px'
              }}>
                Notification Type *
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                style={{
                  width: '100%',
                  padding: '10px 15px',
                  borderRadius: '10px',
                  border: '1px solid #fce4ec',
                  fontSize: '14px',
                  outline: 'none',
                  backgroundColor: '#fdf2f5',
                  color: '#4a1a2a'
                }}
                disabled={loading}
              >
                {notificationTypes.map(type => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
            </div>

            {/* Title */}
            <div>
              <label style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#4a1a2a',
                display: 'block',
                marginBottom: '5px'
              }}>
                Title *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter notification title..."
                style={{
                  width: '100%',
                  padding: '10px 15px',
                  borderRadius: '10px',
                  border: '1px solid #fce4ec',
                  fontSize: '14px',
                  outline: 'none',
                  backgroundColor: '#fdf2f5',
                  color: '#4a1a2a'
                }}
                disabled={loading}
                maxLength={200}
              />
              <div style={{
                fontSize: '12px',
                color: '#8a6d5a',
                marginTop: '4px',
                textAlign: 'right'
              }}>
                {formData.title.length}/200
              </div>
            </div>

            {/* Message */}
            <div>
              <label style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#4a1a2a',
                display: 'block',
                marginBottom: '5px'
              }}>
                Message *
              </label>
              <textarea
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Enter your message here..."
                rows="5"
                style={{
                  width: '100%',
                  padding: '10px 15px',
                  borderRadius: '10px',
                  border: '1px solid #fce4ec',
                  fontSize: '14px',
                  outline: 'none',
                  resize: 'vertical',
                  backgroundColor: '#fdf2f5',
                  color: '#4a1a2a',
                  fontFamily: 'inherit'
                }}
                disabled={loading}
                maxLength={1000}
              />
              <div style={{
                fontSize: '12px',
                color: '#8a6d5a',
                marginTop: '4px',
                textAlign: 'right'
              }}>
                {formData.message.length}/1000
              </div>
            </div>

            {/* Recipients */}
            <div>
              <label style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#4a1a2a',
                display: 'block',
                marginBottom: '5px'
              }}>
                Recipients *
              </label>
              <select
                value={formData.recipients}
                onChange={(e) => setFormData({ ...formData, recipients: e.target.value })}
                style={{
                  width: '100%',
                  padding: '10px 15px',
                  borderRadius: '10px',
                  border: '1px solid #fce4ec',
                  fontSize: '14px',
                  outline: 'none',
                  backgroundColor: '#fdf2f5',
                  color: '#4a1a2a'
                }}
                disabled={loading}
              >
                {recipientOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            {/* Priority & Schedule Row */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '15px'
            }}>
              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#4a1a2a',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  Priority
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: '#fdf2f5',
                    color: '#4a1a2a'
                  }}
                  disabled={loading}
                >
                  {priorityOptions.map(opt => (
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
                  Schedule (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={formData.scheduledFor}
                  onChange={(e) => setFormData({ ...formData, scheduledFor: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: '#fdf2f5',
                    color: '#4a1a2a'
                  }}
                  disabled={loading}
                />
              </div>
            </div>

            {/* Send Button */}
            <button
              onClick={handleSend}
              disabled={loading}
              style={{
                padding: '14px 30px',
                backgroundColor: loading ? '#ccc' : '#d81b60',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: loading ? 'not-allowed' : 'pointer',
                marginTop: '10px',
                boxShadow: loading ? 'none' : '0 4px 20px rgba(216, 27, 96, 0.25)',
                transition: 'all 0.3s ease'
              }}
            >
              {loading ? '⏳ Processing...' : formData.scheduledFor ? '📅 Schedule' : '📤 Send Now'}
            </button>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* ===== HISTORY TAB ===== */}
      {/* ============================================================ */}
      {activeTab === 'history' && (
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
                  placeholder="🔍 Search notifications..."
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
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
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
                  <option value="all">📋 All Types</option>
                  {notificationTypes.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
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
                  <option value="sent">✅ Sent</option>
                  <option value="scheduled">📅 Scheduled</option>
                  <option value="pending">⏳ Pending</option>
                  <option value="draft">📝 Draft</option>
                  <option value="failed">❌ Failed</option>
                </select>
              </div>
            </div>
            <div style={{
              display: 'flex',
              gap: '10px',
              alignItems: 'center'
            }}>
              <span style={{
                fontSize: '13px',
                color: '#5d3a4a'
              }}>
                {filteredNotifications.length} found
              </span>
              <button
                onClick={handleBulkDelete}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#ffebee',
                  color: '#b71c1c',
                  border: '1px solid #f44336',
                  borderRadius: '10px',
                  fontSize: '12px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                🗑️ Delete Selected
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            border: '1px solid #fce4ec',
            overflow: 'hidden',
            boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)'
          }}>
            {loading && filteredNotifications.length === 0 ? (
              <div style={{
                padding: '60px 20px',
                textAlign: 'center',
                color: '#5d3a4a'
              }}>
                <div style={{ fontSize: '48px' }}>⏳</div>
                <p>Loading notifications...</p>
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div style={{
                padding: '60px 20px',
                textAlign: 'center',
                color: '#5d3a4a'
              }}>
                <div style={{ fontSize: '48px' }}>📭</div>
                <h3 style={{ color: '#4a1a2a' }}>No notifications found</h3>
                <p style={{ fontSize: '14px' }}>Try adjusting your filters or create a new notification</p>
              </div>
            ) : (
              filteredNotifications.map((notif, index) => {
                const type = getTypeBadge(notif.type);
                const status = getStatusBadge(notif.status);
                const priority = getPriorityBadge(notif.priority);
                
                return (
                  <div
                    key={notif._id || index}
                    style={{
                      padding: '20px 25px',
                      borderBottom: index < filteredNotifications.length - 1 ? '1px solid #fce4ec' : 'none',
                      transition: 'all 0.3s ease',
                      backgroundColor: notif.selected ? '#fce4ec' : 'transparent'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#fdf2f5';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = notif.selected ? '#fce4ec' : 'transparent';
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      flexWrap: 'wrap',
                      gap: '10px'
                    }}>
                      <div style={{ flex: 1, minWidth: '200px' }}>
                        {/* Badges Row */}
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          marginBottom: '6px',
                          flexWrap: 'wrap'
                        }}>
                          <span style={{
                            padding: '3px 12px',
                            borderRadius: '12px',
                            fontSize: '11px',
                            fontWeight: '600',
                            backgroundColor: type.bg,
                            color: type.color
                          }}>
                            {type.text}
                          </span>
                          <span style={{
                            padding: '3px 12px',
                            borderRadius: '12px',
                            fontSize: '11px',
                            fontWeight: '600',
                            backgroundColor: status.bg,
                            color: status.color
                          }}>
                            {status.text}
                          </span>
                          <span style={{
                            padding: '3px 12px',
                            borderRadius: '12px',
                            fontSize: '11px',
                            fontWeight: '600',
                            backgroundColor: priority.color + '20',
                            color: priority.color
                          }}>
                            {priority.text}
                          </span>
                          {notif.scheduleDate && (
                            <span style={{
                              padding: '3px 12px',
                              borderRadius: '12px',
                              fontSize: '11px',
                              fontWeight: '600',
                              backgroundColor: '#e3f2fd',
                              color: '#1976D2'
                            }}>
                              📅 {formatDate(notif.scheduleDate)}
                            </span>
                          )}
                        </div>

                        {/* Title */}
                        <h4 style={{
                          fontSize: '16px',
                          color: '#4a1a2a',
                          fontWeight: '600',
                          marginBottom: '4px'
                        }}>
                          {notif.title}
                        </h4>

                        {/* Message Preview */}
                        <p style={{
                          fontSize: '14px',
                          color: '#5d3a4a',
                          marginBottom: '8px',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden'
                        }}>
                          {notif.message}
                        </p>

                        {/* Metadata */}
                        <div style={{
                          display: 'flex',
                          gap: '15px',
                          fontSize: '12px',
                          color: '#8a6d5a',
                          flexWrap: 'wrap'
                        }}>
                          <span>👤 {notif.sentBy || 'Admin'}</span>
                          <span>📅 {formatDate(notif.createdAt)}</span>
                          <span>👥 {notif.recipients || 0} recipients</span>
                          <span>👁️ {notif.opened || 0} opened</span>
                          {notif.clicked !== undefined && (
                            <span>🖱️ {notif.clicked || 0} clicks</span>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div style={{
                        display: 'flex',
                        gap: '8px',
                        alignItems: 'center',
                        flexWrap: 'wrap'
                      }}>
                        <input
                          type="checkbox"
                          checked={notif.selected || false}
                          onChange={() => {
                            const updated = notifications.map(n => {
                              if (n._id === notif._id) {
                                return { ...n, selected: !n.selected };
                              }
                              return n;
                            });
                            setNotifications(updated);
                          }}
                          style={{
                            width: '18px',
                            height: '18px',
                            cursor: 'pointer',
                            accentColor: '#d81b60'
                          }}
                        />
                        <button
                          onClick={() => handleDelete(notif._id)}
                          disabled={loading}
                          style={{
                            padding: '5px 14px',
                            backgroundColor: '#ffebee',
                            color: '#b71c1c',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            fontSize: '12px',
                            opacity: loading ? 0.6 : 1
                          }}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '8px',
              marginTop: '20px',
              padding: '15px'
            }}>
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                style={{
                  padding: '8px 16px',
                  backgroundColor: currentPage === 1 ? '#f5f5f5' : '#d81b60',
                  color: currentPage === 1 ? '#9E9E9E' : '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer'
                }}
              >
                ← Previous
              </button>
              <span style={{
                padding: '8px 16px',
                backgroundColor: '#fdf2f5',
                borderRadius: '8px',
                color: '#4a1a2a',
                fontWeight: '600'
              }}>
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                style={{
                  padding: '8px 16px',
                  backgroundColor: currentPage === totalPages ? '#f5f5f5' : '#d81b60',
                  color: currentPage === totalPages ? '#9E9E9E' : '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer'
                }}
              >
                Next →
              </button>
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* ===== SCHEDULED TAB ===== */}
      {/* ============================================================ */}
      {activeTab === 'scheduled' && (
        <div>
          <div style={{
            backgroundColor: '#ffffff',
            padding: '30px',
            borderRadius: '16px',
            border: '1px solid #fce4ec',
            boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)'
          }}>
            <h3 style={{
              fontSize: '18px',
              color: '#4a1a2a',
              fontWeight: 'bold',
              marginBottom: '15px'
            }}>
              📅 Scheduled Notifications
            </h3>
            
            {notifications.filter(n => n.status === 'scheduled' || n.status === 'pending').length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '40px 20px',
                color: '#5d3a4a'
              }}>
                <div style={{ fontSize: '48px' }}>📅</div>
                <p>No scheduled notifications</p>
                <p style={{ fontSize: '13px' }}>Schedule a notification from the "Send" tab</p>
              </div>
            ) : (
              notifications.filter(n => n.status === 'scheduled' || n.status === 'pending').map((notif, index) => {
                const type = getTypeBadge(notif.type);
                return (
                  <div
                    key={notif._id || index}
                    style={{
                      padding: '15px 20px',
                      borderBottom: index < notifications.filter(n => n.status === 'scheduled' || n.status === 'pending').length - 1 ? '1px solid #fce4ec' : 'none'
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '10px'
                    }}>
                      <div>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          marginBottom: '4px',
                          flexWrap: 'wrap'
                        }}>
                          <span style={{
                            padding: '2px 10px',
                            borderRadius: '10px',
                            fontSize: '11px',
                            fontWeight: '600',
                            backgroundColor: type.bg,
                            color: type.color
                          }}>
                            {type.text}
                          </span>
                          <span style={{
                            fontSize: '12px',
                            color: '#8a6d5a'
                          }}>
                            Scheduled for: {formatDate(notif.scheduleDate || notif.createdAt)}
                          </span>
                        </div>
                        <h4 style={{
                          fontSize: '15px',
                          color: '#4a1a2a',
                          fontWeight: '600'
                        }}>
                          {notif.title}
                        </h4>
                        <p style={{
                          fontSize: '13px',
                          color: '#5d3a4a'
                        }}>
                          {notif.message}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDelete(notif._id)}
                        style={{
                          padding: '5px 14px',
                          backgroundColor: '#ffebee',
                          color: '#b71c1c',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        🗑️ Cancel
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminNotifications;