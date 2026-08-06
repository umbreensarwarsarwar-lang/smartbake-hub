// frontend/src/pages/AdminSystemLogs.jsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function AdminSystemLogs() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    info: 0,
    success: 0,
    error: 0,
    warning: 0,
    debug: 0
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    pages: 1
  });

  // ===== CHECK ADMIN ACCESS =====
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
      alert('🔒 Admin access only!');
      navigate('/dashboard');
      return;
    }
    fetchLogs();
    fetchStats();
  }, []);

  // ===== FETCH LOGS =====
  const fetchLogs = async () => {
    try {
      setLoading(true);
      const params = {
        type: activeTab !== 'all' ? activeTab : undefined,
        search: searchTerm || undefined,
        page: pagination.page,
        limit: pagination.limit
      };
      
      console.log('📡 Fetching logs with params:', params);
      
      const response = await API.get('/admin/logs', { params });
      console.log('📦 Logs response:', response.data);
      
      if (response.data.success) {
        setLogs(response.data.data || []);
        setStats(response.data.stats || {
          total: 0,
          info: 0,
          success: 0,
          error: 0,
          warning: 0,
          debug: 0
        });
        setPagination(response.data.pagination || {
          page: 1,
          limit: 50,
          total: 0,
          pages: 1
        });
      }
      
    } catch (error) {
      console.error('❌ Error fetching logs:', error);
      setNotification({
        type: 'error',
        message: error.response?.data?.message || '❌ Failed to load logs'
      });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // ===== FETCH STATS =====
  const fetchStats = async () => {
    try {
      const response = await API.get('/admin/logs/stats/summary');
      console.log('📊 Stats response:', response.data);
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('❌ Error fetching stats:', error);
    }
  };

  // ===== HANDLE DELETE LOG =====
  const handleDeleteLog = async (id) => {
    if (!window.confirm('Delete this log entry?')) return;
    
    try {
      setLoading(true);
      await API.delete(`/admin/logs/${id}`);
      
      setNotification({
        type: 'success',
        message: '✅ Log deleted successfully!'
      });
      setTimeout(() => setNotification(null), 3000);
      
      await fetchLogs();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error deleting log:', error);
      setNotification({
        type: 'error',
        message: error.response?.data?.message || '❌ Failed to delete log'
      });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // ===== HANDLE CLEAR ALL LOGS =====
  const handleClearLogs = async () => {
    if (!window.confirm('⚠️ Are you sure you want to clear all logs? This action cannot be undone!')) return;
    
    try {
      setLoading(true);
      await API.delete('/admin/logs');
      
      setNotification({
        type: 'success',
        message: '🗑️ All logs cleared successfully!'
      });
      setTimeout(() => setNotification(null), 3000);
      
      await fetchLogs();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error clearing logs:', error);
      setNotification({
        type: 'error',
        message: error.response?.data?.message || '❌ Failed to clear logs'
      });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // ===== HANDLE EXPORT =====
  const handleExport = async () => {
    try {
      setNotification({
        type: 'info',
        message: '⏳ Exporting logs...'
      });
      
      const params = {
        type: activeTab !== 'all' ? activeTab : undefined,
        search: searchTerm || undefined,
        format: 'csv'
      };
      
      const response = await API.get('/admin/logs/export', { params });
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `logs_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      setNotification({
        type: 'success',
        message: '✅ Logs exported successfully!'
      });
      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      console.error('❌ Error exporting logs:', error);
      setNotification({
        type: 'error',
        message: error.response?.data?.message || '❌ Failed to export logs'
      });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // ===== REFRESH LOGS =====
  const handleRefresh = async () => {
    setNotification({
      type: 'info',
      message: '🔄 Refreshing logs...'
    });
    await fetchLogs();
    await fetchStats();
    setNotification({
      type: 'success',
      message: '✅ Logs refreshed!'
    });
    setTimeout(() => setNotification(null), 2000);
  };

  // ===== RESET FILTERS =====
  const handleResetFilters = () => {
    setSearchTerm('');
    setActiveTab('all');
    setPagination({ ...pagination, page: 1 });
    setTimeout(() => fetchLogs(), 100);
  };

  // ===== GET FILTERED LOGS =====
  const getFilteredLogs = () => {
    let filtered = logs;
    if (activeTab !== 'all') {
      filtered = filtered.filter(log => log.type === activeTab);
    }
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(log =>
        log.title?.toLowerCase().includes(term) ||
        log.message?.toLowerCase().includes(term) ||
        log.user?.toLowerCase().includes(term)
      );
    }
    return filtered;
  };

  // ===== GET TYPE INFO =====
  const getTypeInfo = (type) => {
    const types = {
      info: { color: '#2196F3', bg: '#e3f2fd', icon: 'ℹ️', label: 'Info' },
      success: { color: '#4CAF50', bg: '#e8f5e9', icon: '✅', label: 'Success' },
      error: { color: '#f44336', bg: '#ffebee', icon: '❌', label: 'Error' },
      warning: { color: '#FF9800', bg: '#fff3e0', icon: '⚠️', label: 'Warning' },
      debug: { color: '#9E9E9E', bg: '#f5f5f5', icon: '🐛', label: 'Debug' }
    };
    return types[type] || types.info;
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
    { id: 'all', icon: '📊', label: 'All', count: stats.total || 0 },
    { id: 'info', icon: 'ℹ️', label: 'Info', count: stats.info || 0 },
    { id: 'success', icon: '✅', label: 'Success', count: stats.success || 0 },
    { id: 'error', icon: '❌', label: 'Error', count: stats.error || 0 },
    { id: 'warning', icon: '⚠️', label: 'Warning', count: stats.warning || 0 }
  ];

  const filteredLogs = getFilteredLogs();

  // ===== LOADING =====
  if (loading && logs.length === 0) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '400px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px' }}>⏳</div>
          <h3 style={{ color: '#4a1a2a' }}>Loading logs...</h3>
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
            📋 System Logs
          </h1>
          <p style={{
            fontSize: '14px',
            color: '#5d3a4a',
            marginTop: '4px'
          }}>
            Monitor system activity and errors
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={handleRefresh}
            style={{
              padding: '8px 18px',
              backgroundColor: '#6B2E2E',
              color: '#ffffff',
              border: 'none',
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            🔄 Refresh
          </button>
          <button
            onClick={handleExport}
            style={{
              padding: '8px 18px',
              backgroundColor: '#ffffff',
              color: '#4a1a2a',
              border: '1px solid #fce4ec',
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            📤 Export
          </button>
          <button
            onClick={handleClearLogs}
            style={{
              padding: '8px 18px',
              backgroundColor: '#f44336',
              color: '#ffffff',
              border: 'none',
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            🗑️ Clear All
          </button>
          <button
            onClick={() => navigate('/admin')}
            style={{
              padding: '8px 18px',
              backgroundColor: 'transparent',
              color: '#6B2E2E',
              border: '1px solid #6B2E2E',
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600'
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
          <div style={{ fontSize: '24px' }}>📊</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#4a1a2a' }}>
            {stats.total || 0}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Total Logs</div>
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
            {stats.error || 0}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Errors</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>⚠️</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#FF9800' }}>
            {stats.warning || 0}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Warnings</div>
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
            {stats.success || 0}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Success</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>ℹ️</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#2196F3' }}>
            {stats.info || 0}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Info</div>
        </div>
      </div>

      {/* Search Bar */}
      <div style={{
        display: 'flex',
        gap: '15px',
        marginBottom: '20px',
        flexWrap: 'wrap'
      }}>
        <div style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          backgroundColor: '#ffffff',
          padding: '8px 15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          minWidth: '200px'
        }}>
          <span style={{ fontSize: '18px', marginRight: '10px' }}>🔍</span>
          <input
            type="text"
            placeholder="Search logs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              fontSize: '14px',
              backgroundColor: 'transparent',
              color: '#4a1a2a'
            }}
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: '18px',
                color: '#999'
              }}
            >
              ✕
            </button>
          )}
        </div>
        <span style={{
          padding: '8px 15px',
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          fontSize: '14px',
          color: '#5d3a4a',
          display: 'flex',
          alignItems: 'center'
        }}>
          {filteredLogs.length} logs found
        </span>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        gap: '8px',
        marginBottom: '20px',
        flexWrap: 'wrap'
      }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id);
              setPagination({ ...pagination, page: 1 });
              setTimeout(() => fetchLogs(), 100);
            }}
            style={{
              padding: '8px 16px',
              backgroundColor: activeTab === tab.id ? '#d81b60' : 'transparent',
              color: activeTab === tab.id ? '#ffffff' : '#5d3a4a',
              border: activeTab === tab.id ? 'none' : '1px solid #fce4ec',
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '13px',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <span>{tab.icon}</span>
            {tab.label}
            <span style={{
              backgroundColor: activeTab === tab.id ? 'rgba(255,255,255,0.2)' : '#fdf2f5',
              padding: '1px 8px',
              borderRadius: '12px',
              fontSize: '11px',
              fontWeight: '600'
            }}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Logs List */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        border: '1px solid #fce4ec',
        overflow: 'hidden',
        boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)'
      }}>
        {loading ? (
          <div style={{
            padding: '40px 20px',
            textAlign: 'center',
            color: '#5d3a4a'
          }}>
            <div style={{ fontSize: '32px' }}>⏳</div>
            <p>Loading logs...</p>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div style={{
            padding: '60px 20px',
            textAlign: 'center',
            color: '#5d3a4a'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '10px' }}>📭</div>
            <h3 style={{ fontSize: '18px', marginBottom: '5px', color: '#4a1a2a' }}>No Logs Found</h3>
            <p style={{ fontSize: '14px' }}>No logs match your current filters</p>
          </div>
        ) : (
          filteredLogs.map((log, index) => {
            const type = getTypeInfo(log.type);
            const formattedDate = formatDate(log.timestamp);

            return (
              <div
                key={log._id || index}
                style={{
                  padding: '16px 20px',
                  borderBottom: index < filteredLogs.length - 1 ? '1px solid #fce4ec' : 'none',
                  transition: 'background 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#fdf2f5';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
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
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      marginBottom: '5px',
                      flexWrap: 'wrap'
                    }}>
                      <span style={{
                        padding: '2px 10px',
                        borderRadius: '12px',
                        fontSize: '11px',
                        fontWeight: '600',
                        backgroundColor: type.bg,
                        color: type.color,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}>
                        {type.icon} {type.label}
                      </span>
                      <span style={{
                        fontSize: '12px',
                        color: '#5d3a4a'
                      }}>
                        👤 {log.user || 'System'}
                      </span>
                      {log.module && (
                        <span style={{
                          fontSize: '11px',
                          color: '#8a6d5a',
                          backgroundColor: '#fdf2f5',
                          padding: '1px 8px',
                          borderRadius: '10px'
                        }}>
                          📁 {log.module}
                        </span>
                      )}
                    </div>
                    <h4 style={{
                      fontSize: '15px',
                      color: '#4a1a2a',
                      fontWeight: '600',
                      marginBottom: '3px'
                    }}>
                      {log.title}
                    </h4>
                    <p style={{
                      fontSize: '13px',
                      color: '#5d3a4a',
                      marginBottom: '0'
                    }}>
                      {log.message}
                    </p>
                    {log.ip && (
                      <span style={{
                        fontSize: '11px',
                        color: '#8a6d5a',
                        display: 'block',
                        marginTop: '4px'
                      }}>
                        🌐 IP: {log.ip}
                      </span>
                    )}
                  </div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    flexWrap: 'wrap'
                  }}>
                    <span style={{
                      fontSize: '12px',
                      color: '#8a6d5a',
                      whiteSpace: 'nowrap'
                    }}>
                      📅 {formattedDate}
                    </span>
                    <button
                      onClick={() => handleDeleteLog(log._id)}
                      disabled={loading}
                      style={{
                        padding: '4px 12px',
                        backgroundColor: '#ffebee',
                        color: '#b71c1c',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        fontSize: '12px',
                        opacity: loading ? 0.6 : 1
                      }}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: '15px',
        flexWrap: 'wrap',
        gap: '10px'
      }}>
        <span style={{
          fontSize: '12px',
          color: '#5d3a4a'
        }}>
          Showing {filteredLogs.length} of {pagination.total || logs.length} logs
          {pagination.pages > 1 && ` (Page ${pagination.page} of ${pagination.pages})`}
        </span>
        <div style={{
          display: 'flex',
          gap: '10px'
        }}>
          <button
            onClick={handleRefresh}
            style={{
              padding: '6px 16px',
              backgroundColor: 'transparent',
              color: '#4a1a2a',
              border: '1px solid #fce4ec',
              borderRadius: '15px',
              cursor: 'pointer',
              fontSize: '13px'
            }}
          >
            🔄 Refresh
          </button>
          <button
            onClick={handleResetFilters}
            style={{
              padding: '6px 16px',
              backgroundColor: 'transparent',
              color: '#4a1a2a',
              border: '1px solid #fce4ec',
              borderRadius: '15px',
              cursor: 'pointer',
              fontSize: '13px'
            }}
          >
            Reset Filters
          </button>
          {pagination.pages > 1 && (
            <>
              <button
                onClick={() => {
                  setPagination({ ...pagination, page: Math.max(1, pagination.page - 1) });
                  setTimeout(() => fetchLogs(), 100);
                }}
                disabled={pagination.page <= 1}
                style={{
                  padding: '6px 16px',
                  backgroundColor: pagination.page <= 1 ? '#f5f5f5' : '#d81b60',
                  color: pagination.page <= 1 ? '#9E9E9E' : '#ffffff',
                  border: 'none',
                  borderRadius: '15px',
                  cursor: pagination.page <= 1 ? 'not-allowed' : 'pointer',
                  fontSize: '13px'
                }}
              >
                ← Previous
              </button>
              <button
                onClick={() => {
                  setPagination({ ...pagination, page: Math.min(pagination.pages, pagination.page + 1) });
                  setTimeout(() => fetchLogs(), 100);
                }}
                disabled={pagination.page >= pagination.pages}
                style={{
                  padding: '6px 16px',
                  backgroundColor: pagination.page >= pagination.pages ? '#f5f5f5' : '#d81b60',
                  color: pagination.page >= pagination.pages ? '#9E9E9E' : '#ffffff',
                  border: 'none',
                  borderRadius: '15px',
                  cursor: pagination.page >= pagination.pages ? 'not-allowed' : 'pointer',
                  fontSize: '13px'
                }}
              >
                Next →
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminSystemLogs;