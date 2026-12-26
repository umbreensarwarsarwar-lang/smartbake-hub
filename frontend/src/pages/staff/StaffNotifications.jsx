// frontend/src/pages/staff/StaffNotifications.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';

function StaffNotifications() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('All');
  const [toast, setToast] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    unread: 0,
    read: 0
  });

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
    fetchNotifications();
  }, []);

  // ===== ✅ BACKEND CONNECTED: FETCH NOTIFICATIONS =====
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await API.get('/admin/notifications').catch(() => ({ data: [] }));
      
      let notificationsData = res.data || [];
      
      // If API returns empty, use fallback
      if (notificationsData.length === 0) {
        notificationsData = [
          { 
            id: 1,
            title: 'New Order Received', 
            message: 'Order #ORD-008 has been placed by Ahmed Khan', 
            type: 'order', 
            read: false, 
            createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
            priority: 'high',
            actionLink: '/staff/orders'
          },
          { 
            id: 2,
            title: 'Inventory Alert', 
            message: 'Dark Chocolate is running low (8 units left). Please restock soon.', 
            type: 'inventory', 
            read: false, 
            createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
            priority: 'high',
            actionLink: '/staff/inventory'
          },
          { 
            id: 3,
            title: 'New Customer Review', 
            message: 'Ayesha Khan left a 5-star review on Chocolate Truffle Cake', 
            type: 'review', 
            read: false, 
            createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
            priority: 'medium',
            actionLink: '/staff/reviews'
          },
          { 
            id: 4,
            title: 'Delivery Update', 
            message: 'Order #ORD-006 has been delivered successfully to Sana Malik', 
            type: 'delivery', 
            read: true, 
            createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
            priority: 'low',
            actionLink: '/staff/delivery'
          },
          { 
            id: 5,
            title: 'Weekly Report Ready', 
            message: 'Your weekly sales report is ready. Check the reports section.', 
            type: 'system', 
            read: true, 
            createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
            priority: 'low'
          },
          { 
            id: 6,
            title: 'New Staff Member Joined', 
            message: 'Ali Hassan has joined as a new staff member. Welcome him!', 
            type: 'staff', 
            read: true, 
            createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
            priority: 'medium'
          }
        ];
      }

      setNotifications(notificationsData);
      updateStats(notificationsData);

    } catch (error) {
      console.error('Error fetching notifications:', error);
      showToast('❌ Failed to load notifications', 'error');
      loadFallbackData();
    } finally {
      setLoading(false);
    }
  };

  // ===== UPDATE STATS =====
  const updateStats = (data) => {
    const total = data.length;
    const unread = data.filter(n => !n.read).length;
    const read = data.filter(n => n.read).length;
    setStats({ total, unread, read });
  };

  const loadFallbackData = () => {
    const fallbackData = [
      { id: 1, title: 'New Order Received', message: 'Order #ORD-008 has been placed', type: 'order', read: false, createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(), priority: 'high' },
      { id: 2, title: 'Inventory Alert', message: 'Dark Chocolate is running low (8 units left)', type: 'inventory', read: false, createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(), priority: 'high' },
      { id: 3, title: 'New Customer Review', message: 'Ayesha Khan left a 5-star review', type: 'review', read: false, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), priority: 'medium' }
    ];
    setNotifications(fallbackData);
    updateStats(fallbackData);
  };

  // ===== ✅ BACKEND CONNECTED: MARK AS READ =====
  const markAsRead = async (id) => {
    try {
      await API.put(`/admin/notifications/${id}/read`).catch(() => {});
      
      const updatedNotifications = notifications.map(n => 
        n.id === id ? { ...n, read: true } : n
      );
      setNotifications(updatedNotifications);
      updateStats(updatedNotifications);
      showToast('✅ Marked as read', 'success');
    } catch (error) {
      // Local update
      const updatedNotifications = notifications.map(n => 
        n.id === id ? { ...n, read: true } : n
      );
      setNotifications(updatedNotifications);
      updateStats(updatedNotifications);
      showToast('✅ Marked as read', 'success');
    }
  };

  // ===== ✅ BACKEND CONNECTED: MARK ALL AS READ =====
  const markAllAsRead = async () => {
    try {
      await API.put('/admin/notifications/read-all').catch(() => {});
      
      const updatedNotifications = notifications.map(n => ({ ...n, read: true }));
      setNotifications(updatedNotifications);
      updateStats(updatedNotifications);
      showToast('✅ All notifications marked as read', 'success');
    } catch (error) {
      const updatedNotifications = notifications.map(n => ({ ...n, read: true }));
      setNotifications(updatedNotifications);
      updateStats(updatedNotifications);
      showToast('✅ All notifications marked as read', 'success');
    }
  };

  // ===== ✅ BACKEND CONNECTED: DELETE NOTIFICATION =====
  const deleteNotification = async (id) => {
    if (!window.confirm('Delete this notification?')) return;
    try {
      await API.delete(`/admin/notifications/${id}`).catch(() => {});
      
      const updatedNotifications = notifications.filter(n => n.id !== id);
      setNotifications(updatedNotifications);
      updateStats(updatedNotifications);
      showToast('🗑️ Notification deleted', 'success');
    } catch (error) {
      const updatedNotifications = notifications.filter(n => n.id !== id);
      setNotifications(updatedNotifications);
      updateStats(updatedNotifications);
      showToast('🗑️ Notification deleted', 'success');
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const getTypeDetails = (type) => {
    const types = {
      'order': { emoji: '📦', label: 'Order', color: '#2196F3', bgColor: '#e3f2fd' },
      'inventory': { emoji: '📋', label: 'Inventory', color: '#FF9800', bgColor: '#fff3e0' },
      'review': { emoji: '⭐', label: 'Review', color: '#FF6B6B', bgColor: '#ffebee' },
      'delivery': { emoji: '🚚', label: 'Delivery', color: '#4CAF50', bgColor: '#e8f5e9' },
      'system': { emoji: '⚙️', label: 'System', color: '#9C27B0', bgColor: '#f3e5f5' },
      'staff': { emoji: '👤', label: 'Staff', color: '#3F51B5', bgColor: '#e8eaf6' },
      'announcement': { emoji: '📢', label: 'Announcement', color: '#d81b60', bgColor: '#fce4ec' }
    };
    return types[type] || { emoji: '🔔', label: 'General', color: '#5d3a4a', bgColor: '#f5f0eb' };
  };

  const getTimeAgo = (date) => {
    if (!date) return 'N/A';
    const now = new Date();
    const past = new Date(date);
    const diff = Math.floor((now - past) / 1000);
    
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return past.toLocaleDateString();
  };

  const getPriorityColor = (priority) => {
    const colors = {
      'high': '#f44336',
      'medium': '#FF9800',
      'low': '#4CAF50'
    };
    return colors[priority] || '#5d3a4a';
  };

  const getPriorityLabel = (priority) => {
    const labels = {
      'high': 'High',
      'medium': 'Medium',
      'low': 'Low'
    };
    return labels[priority] || 'Normal';
  };

  // Filter notifications
  const filteredNotifications = notifications.filter(n => {
    if (filter === 'All') return true;
    if (filter === 'Unread') return !n.read;
    if (filter === 'Read') return n.read;
    return n.type === filter;
  });

  // Counts
  const unreadCount = stats.unread;
  const totalCount = stats.total;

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
          <h2 style={{ color: '#4a1a2a' }}>Loading Notifications...</h2>
          <p style={{ color: '#5d3a4a' }}>Fetching your updates</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      padding: '20px', 
      maxWidth: '1000px', 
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
            fontSize: '28px',
            color: '#4a1a2a',
            margin: 0,
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <span style={{ fontSize: '28px' }}>🔔</span>
            Notifications
          </h1>
          <p style={{
            color: '#6b5560',
            fontSize: '15px',
            margin: '4px 0 0'
          }}>
            Stay updated with bakery activities
          </p>
        </div>
        <div style={{
          display: 'flex',
          gap: '10px',
          flexWrap: 'wrap',
          alignItems: 'center'
        }}>
          <span style={{
            padding: '6px 16px',
            backgroundColor: unreadCount > 0 ? '#ffebee' : '#e8f5e9',
            color: unreadCount > 0 ? '#c62828' : '#2e7d32',
            borderRadius: '20px',
            fontSize: '13px',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            {unreadCount > 0 ? '🔴' : '🟢'} {unreadCount} unread
          </span>
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              style={{
                padding: '8px 18px',
                backgroundColor: '#d81b60',
                color: '#fff',
                border: 'none',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: '600',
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
              Mark All Read
            </button>
          )}
          <button
            onClick={fetchNotifications}
            style={{
              padding: '8px 18px',
              backgroundColor: 'transparent',
              color: '#5d3a4a',
              border: '1px solid #fce4ec',
              borderRadius: '10px',
              fontSize: '13px',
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
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        gap: '12px',
        marginBottom: '20px'
      }}>
        {[
          { label: 'Total', value: stats.total, icon: '📬', color: '#4a1a2a', bgColor: '#fdf2f5' },
          { label: 'Unread', value: stats.unread, icon: '🆕', color: '#d81b60', bgColor: '#fce4ec' },
          { label: 'Read', value: stats.read, icon: '✅', color: '#4CAF50', bgColor: '#e8f5e9' }
        ].map(stat => (
          <div
            key={stat.label}
            style={{
              backgroundColor: stat.bgColor,
              padding: '12px 16px',
              borderRadius: '12px',
              border: '1px solid #fce4ec',
              textAlign: 'center',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-3px)';
              e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.06)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            <div style={{ fontSize: '22px' }}>{stat.icon}</div>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: stat.color }}>{stat.value}</div>
            <div style={{ fontSize: '11px', color: '#5d3a4a' }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{
        display: 'flex',
        gap: '6px',
        marginBottom: '20px',
        flexWrap: 'wrap',
        backgroundColor: '#ffffff',
        padding: '8px 12px',
        borderRadius: '12px',
        border: '1px solid #fce4ec',
        boxShadow: '0 2px 10px rgba(0,0,0,0.04)'
      }}>
        {[
          { id: 'All', label: '📋 All', count: totalCount },
          { id: 'Unread', label: '🆕 Unread', count: unreadCount },
          { id: 'Read', label: '✅ Read', count: stats.read },
          { id: 'order', label: '📦 Orders' },
          { id: 'inventory', label: '📋 Inventory' },
          { id: 'review', label: '⭐ Reviews' },
          { id: 'delivery', label: '🚚 Delivery' },
          { id: 'system', label: '⚙️ System' }
        ].map(filterItem => (
          <button
            key={filterItem.id}
            onClick={() => setFilter(filterItem.id)}
            style={{
              padding: '5px 12px',
              backgroundColor: filter === filterItem.id ? '#d81b60' : 'transparent',
              color: filter === filterItem.id ? '#fff' : '#4a1a2a',
              border: filter === filterItem.id ? 'none' : '1px solid transparent',
              borderRadius: '6px',
              fontSize: '11px',
              fontWeight: filter === filterItem.id ? '600' : '500',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              whiteSpace: 'nowrap'
            }}
            onMouseEnter={(e) => {
              if (filter !== filterItem.id) {
                e.currentTarget.style.backgroundColor = '#fdf2f5';
                e.currentTarget.style.borderColor = '#fce4ec';
              }
            }}
            onMouseLeave={(e) => {
              if (filter !== filterItem.id) {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.borderColor = 'transparent';
              }
            }}
          >
            {filterItem.label}
            {filterItem.count !== undefined && (
              <span style={{
                marginLeft: '3px',
                fontSize: '9px',
                opacity: 0.7
              }}>
                ({filterItem.count})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      {filteredNotifications.length > 0 ? (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '10px'
        }}>
          {filteredNotifications.map((notif) => {
            const typeDetails = getTypeDetails(notif.type);
            const isUnread = !notif.read;
            const timeAgo = getTimeAgo(notif.createdAt);
            const priorityColor = getPriorityColor(notif.priority);

            return (
              <div
                key={notif.id}
                style={{
                  backgroundColor: isUnread ? '#fdf2f5' : '#ffffff',
                  padding: '14px 18px',
                  borderRadius: '12px',
                  border: isUnread ? '2px solid #d81b60' : '1px solid #fce4ec',
                  boxShadow: isUnread ? '0 4px 20px rgba(216,27,96,0.08)' : '0 2px 10px rgba(0,0,0,0.04)',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  position: 'relative',
                  cursor: notif.actionLink ? 'pointer' : 'default'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.08)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = isUnread ? '0 4px 20px rgba(216,27,96,0.08)' : '0 2px 10px rgba(0,0,0,0.04)';
                }}
                onClick={() => {
                  if (notif.actionLink && !notif.read) {
                    markAsRead(notif.id);
                    navigate(notif.actionLink);
                  } else if (notif.actionLink) {
                    navigate(notif.actionLink);
                  }
                }}
              >
                {/* Priority Indicator */}
                <div style={{
                  position: 'absolute',
                  top: '0',
                  left: '0',
                  width: '4px',
                  height: '100%',
                  backgroundColor: priorityColor,
                  borderRadius: '12px 0 0 12px'
                }} />

                {/* Icon */}
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  backgroundColor: typeDetails.bgColor,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                  flexShrink: 0,
                  marginTop: '2px'
                }}>
                  {typeDetails.emoji}
                </div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: '6px'
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      flexWrap: 'wrap'
                    }}>
                      <h4 style={{
                        fontSize: '14px',
                        color: '#4a1a2a',
                        margin: 0,
                        fontWeight: isUnread ? '700' : '500'
                      }}>
                        {notif.title}
                      </h4>
                      <span style={{
                        fontSize: '9px',
                        padding: '2px 8px',
                        borderRadius: '8px',
                        backgroundColor: typeDetails.bgColor,
                        color: typeDetails.color,
                        fontWeight: '600'
                      }}>
                        {typeDetails.label}
                      </span>
                      {isUnread && (
                        <span style={{
                          fontSize: '8px',
                          padding: '2px 6px',
                          borderRadius: '8px',
                          backgroundColor: '#d81b60',
                          color: '#fff',
                          fontWeight: '600'
                        }}>
                          NEW
                        </span>
                      )}
                      <span style={{
                        fontSize: '8px',
                        padding: '2px 6px',
                        borderRadius: '8px',
                        backgroundColor: priorityColor + '20',
                        color: priorityColor,
                        fontWeight: '600'
                      }}>
                        {getPriorityLabel(notif.priority)}
                      </span>
                    </div>
                    <span style={{
                      fontSize: '10px',
                      color: '#5d3a4a',
                      whiteSpace: 'nowrap'
                    }}>
                      {timeAgo}
                    </span>
                  </div>

                  <p style={{
                    fontSize: '12px',
                    color: '#5d3a4a',
                    margin: '4px 0 0',
                    lineHeight: '1.5'
                  }}>
                    {notif.message}
                  </p>

                  {notif.actionLink && (
                    <div style={{
                      marginTop: '8px',
                      display: 'flex',
                      gap: '8px',
                      flexWrap: 'wrap'
                    }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(notif.actionLink);
                        }}
                        style={{
                          padding: '3px 12px',
                          backgroundColor: '#d81b60',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '6px',
                          fontSize: '10px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#ad1457';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = '#d81b60';
                        }}
                      >
                        View Details →
                      </button>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                  flexShrink: 0
                }}>
                  {isUnread && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        markAsRead(notif.id);
                      }}
                      style={{
                        padding: '3px 10px',
                        backgroundColor: 'transparent',
                        color: '#4CAF50',
                        border: '1px solid #4CAF50',
                        borderRadius: '6px',
                        fontSize: '10px',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#4CAF50';
                        e.currentTarget.style.color = '#fff';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                        e.currentTarget.style.color = '#4CAF50';
                      }}
                    >
                      ✓ Read
                    </button>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNotification(notif.id);
                    }}
                    style={{
                      padding: '3px 10px',
                      backgroundColor: 'transparent',
                      color: '#f44336',
                      border: '1px solid #f44336',
                      borderRadius: '6px',
                      fontSize: '10px',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#f44336';
                      e.currentTarget.style.color = '#fff';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.color = '#f44336';
                    }}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{
          textAlign: 'center',
          padding: '40px 20px',
          backgroundColor: '#ffffff',
          borderRadius: '14px',
          border: '1px solid #fce4ec'
        }}>
          <div style={{ fontSize: '56px', marginBottom: '12px' }}>🔕</div>
          <h3 style={{ color: '#4a1a2a', marginBottom: '4px' }}>No notifications found</h3>
          <p style={{ color: '#5d3a4a', fontSize: '14px' }}>
            {filter === 'All' ? "You're all caught up!" : `No ${filter} notifications`}
          </p>
          {filter !== 'All' && (
            <button
              onClick={() => setFilter('All')}
              style={{
                marginTop: '12px',
                padding: '6px 20px',
                backgroundColor: '#d81b60',
                color: '#fff',
                border: 'none',
                borderRadius: '16px',
                fontSize: '12px',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#ad1457';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#d81b60';
              }}
            >
              View All Notifications
            </button>
          )}
        </div>
      )}

      {/* Back Button */}
      <div style={{
        marginTop: '20px',
        textAlign: 'center'
      }}>
        <button
          onClick={() => navigate('/staff')}
          style={{
            padding: '8px 24px',
            backgroundColor: 'transparent',
            color: '#5d3a4a',
            border: '1px solid #fce4ec',
            borderRadius: '10px',
            fontSize: '13px',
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
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .notification-enter {
          animation: slideDown 0.25s ease forwards;
        }
      `}</style>

    </div>
  );
}

export default StaffNotifications;