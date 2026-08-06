// frontend/src/pages/AdminBackupRestore.jsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function AdminBackupRestore() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('backup');
  const [notification, setNotification] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [backups, setBackups] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    failed: 0,
    pending: 0,
    totalSize: '0 MB'
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    pages: 1
  });
  const [scheduleSettings, setScheduleSettings] = useState({
    frequency: 'Daily',
    time: '02:00',
    types: ['full']
  });

  // ===== CHECK ADMIN ACCESS =====
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
      alert('🔒 Admin access only!');
      navigate('/dashboard');
      return;
    }
    fetchBackups();
    fetchStats();
  }, []);

  // ===== FETCH BACKUPS =====
  const fetchBackups = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.page,
        limit: pagination.limit
      };
      
      console.log('📡 Fetching backups...');
      const response = await API.get('/admin/backup', { params });
      console.log('📦 Backup response:', response.data);
      
      if (response.data.success) {
        setBackups(response.data.data || []);
        setStats(response.data.stats || {
          total: 0,
          completed: 0,
          failed: 0,
          pending: 0,
          totalSize: '0 MB'
        });
        setPagination(response.data.pagination || {
          page: 1,
          limit: 50,
          total: 0,
          pages: 1
        });
      }
    } catch (error) {
      console.error('❌ Error fetching backups:', error);
      setNotification({
        type: 'error',
        message: error.response?.data?.message || '❌ Failed to load backups'
      });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // ===== FETCH STATS =====
  const fetchStats = async () => {
    try {
      const response = await API.get('/admin/backup/stats/summary');
      console.log('📊 Stats response:', response.data);
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('❌ Error fetching stats:', error);
    }
  };

  // ===== CREATE BACKUP =====
  const handleCreateBackup = async (type) => {
    try {
      setIsProcessing(true);
      setNotification({
        type: 'info',
        message: `⏳ Creating ${type} backup...`
      });

      const response = await API.post('/admin/backup', { type });
      console.log('📤 Backup response:', response.data);

      if (response.data.success) {
        setNotification({
          type: 'success',
          message: `✅ ${type} backup created successfully!`
        });
        await fetchBackups();
        await fetchStats();
      }
      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      console.error('❌ Error creating backup:', error);
      setNotification({
        type: 'error',
        message: error.response?.data?.message || '❌ Failed to create backup'
      });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setIsProcessing(false);
    }
  };

  // ===== RESTORE BACKUP =====
  const handleRestore = async (id) => {
    if (!window.confirm('⚠️ Restoring will overwrite current data. Are you sure?')) return;

    try {
      setIsProcessing(true);
      setNotification({
        type: 'info',
        message: '⏳ Restoring backup...'
      });

      const response = await API.post(`/admin/backup/restore/${id}`);
      console.log('🔄 Restore response:', response.data);

      if (response.data.success) {
        setNotification({
          type: 'success',
          message: '✅ Backup restored successfully!'
        });
        await fetchBackups();
        await fetchStats();
      }
      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      console.error('❌ Error restoring backup:', error);
      setNotification({
        type: 'error',
        message: error.response?.data?.message || '❌ Failed to restore backup'
      });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setIsProcessing(false);
    }
  };

  // ===== DELETE BACKUP =====
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this backup file?')) return;

    try {
      setLoading(true);
      await API.delete(`/admin/backup/${id}`);
      
      setNotification({
        type: 'success',
        message: '🗑️ Backup deleted successfully!'
      });
      setTimeout(() => setNotification(null), 3000);
      
      await fetchBackups();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error deleting backup:', error);
      setNotification({
        type: 'error',
        message: error.response?.data?.message || '❌ Failed to delete backup'
      });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // ===== DOWNLOAD BACKUP =====
  const handleDownload = async (id, name) => {
    try {
      setNotification({
        type: 'info',
        message: `📥 Downloading ${name}...`
      });

      const response = await API.get(`/admin/backup/download/${id}`, {
        responseType: 'blob'
      });

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${name.replace(/\s/g, '_')}.zip`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      setNotification({
        type: 'success',
        message: `✅ ${name} downloaded successfully!`
      });
      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      console.error('❌ Error downloading backup:', error);
      setNotification({
        type: 'error',
        message: error.response?.data?.message || '❌ Failed to download backup'
      });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // ===== FILE UPLOAD =====
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setNotification({
        type: 'info',
        message: `📁 ${file.name} selected for restore`
      });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // ===== RESTORE FROM FILE =====
  const handleRestoreFromFile = async () => {
    if (!selectedFile) {
      setNotification({
        type: 'error',
        message: '❌ Please select a file first!'
      });
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    if (!window.confirm(`⚠️ Restore from ${selectedFile.name}? This will overwrite current data.`)) return;

    try {
      setIsProcessing(true);
      setNotification({
        type: 'info',
        message: `⏳ Restoring from ${selectedFile.name}...`
      });

      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('fileName', selectedFile.name);
      formData.append('fileSize', (selectedFile.size / 1024 / 1024).toFixed(2) + ' MB');

      const response = await API.post('/admin/backup/restore-file', {
        fileName: selectedFile.name,
        fileSize: (selectedFile.size / 1024 / 1024).toFixed(2) + ' MB'
      });

      console.log('🔄 Restore from file response:', response.data);

      if (response.data.success) {
        setNotification({
          type: 'success',
          message: '✅ Backup restored from file successfully!'
        });
        setSelectedFile(null);
        await fetchBackups();
        await fetchStats();
      }
      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      console.error('❌ Error restoring from file:', error);
      setNotification({
        type: 'error',
        message: error.response?.data?.message || '❌ Failed to restore from file'
      });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setIsProcessing(false);
    }
  };

  // ===== CLEAR OLD BACKUPS =====
  const handleClearOldBackups = async () => {
    if (!window.confirm('⚠️ Delete all backups older than 30 days?')) return;

    try {
      setLoading(true);
      const response = await API.delete('/admin/backup/old/30');
      console.log('🗑️ Clear old backups response:', response.data);

      if (response.data.success) {
        setNotification({
          type: 'success',
          message: response.data.message || '🗑️ Old backups cleared!'
        });
        await fetchBackups();
        await fetchStats();
      }
      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      console.error('❌ Error clearing old backups:', error);
      setNotification({
        type: 'error',
        message: error.response?.data?.message || '❌ Failed to clear old backups'
      });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // ===== SAVE SCHEDULE =====
  const handleSaveSchedule = async () => {
    try {
      setLoading(true);
      const response = await API.post('/admin/backup/schedule', scheduleSettings);
      console.log('📅 Schedule response:', response.data);

      if (response.data.success) {
        setNotification({
          type: 'success',
          message: '✅ Auto backup schedule saved!'
        });
      }
      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      console.error('❌ Error saving schedule:', error);
      setNotification({
        type: 'error',
        message: error.response?.data?.message || '❌ Failed to save schedule'
      });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // ===== REFRESH =====
  const handleRefresh = async () => {
    setNotification({
      type: 'info',
      message: '🔄 Refreshing backup list...'
    });
    await fetchBackups();
    await fetchStats();
    setNotification({
      type: 'success',
      message: '✅ Backup list refreshed!'
    });
    setTimeout(() => setNotification(null), 2000);
  };

  // ===== GET TYPE LABEL =====
  const getTypeLabel = (type) => {
    const labels = {
      full: '📦 Full',
      database: '🗄️ Database',
      files: '📁 Files',
      settings: '⚙️ Settings'
    };
    return labels[type] || type;
  };

  // ===== GET STATUS BADGE =====
  const getStatusBadge = (status) => {
    const badges = {
      completed: { text: '✅ Completed', color: '#4CAF50', bg: '#e8f5e9' },
      failed: { text: '❌ Failed', color: '#f44336', bg: '#ffebee' },
      pending: { text: '⏳ Pending', color: '#FF9800', bg: '#fff3e0' },
      'in-progress': { text: '🔄 In Progress', color: '#2196F3', bg: '#e3f2fd' }
    };
    return badges[status] || badges.pending;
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

  // ===== BACKUP TYPES =====
  const backupTypes = [
    { id: 'full', label: '📦 Full Backup', desc: 'Backup all data including database, files, and settings' },
    { id: 'database', label: '🗄️ Database Backup', desc: 'Backup only the database' },
    { id: 'files', label: '📁 Files Backup', desc: 'Backup images, documents, and media files' },
    { id: 'settings', label: '⚙️ Settings Backup', desc: 'Backup configuration and settings' }
  ];

  // ===== TABS =====
  const tabs = [
    { id: 'backup', icon: '💾', label: 'Create Backup' },
    { id: 'restore', icon: '🔄', label: 'Restore' },
    { id: 'history', icon: '📋', label: 'Backup History' }
  ];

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
            💾 Backup & Restore
          </h1>
          <p style={{
            fontSize: '14px',
            color: '#5d3a4a',
            marginTop: '4px'
          }}>
            Protect your data with automated backups
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={handleRefresh}
            style={{
              padding: '8px 16px',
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
            onClick={() => navigate('/admin')}
            style={{
              padding: '8px 16px',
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
                          notification.type === 'info' ? '#e3f2fd' : 
                          notification.type === 'error' ? '#ffebee' : '#f5f5f5',
          color: notification.type === 'success' ? '#2e7d32' : 
                 notification.type === 'info' ? '#0d47a1' : 
                 notification.type === 'error' ? '#c62828' : '#4a1a2a',
          borderRadius: '12px',
          marginBottom: '20px',
          border: `1px solid ${notification.type === 'success' ? '#4CAF50' : 
                                 notification.type === 'info' ? '#2196F3' : 
                                 notification.type === 'error' ? '#f44336' : '#fce4ec'}`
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
          <div style={{ fontSize: '24px' }}>💾</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#4a1a2a' }}>
            {stats.total || 0}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Total Backups</div>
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
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Successful</div>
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
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>📊</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#4a1a2a' }}>
            {stats.totalSize || '0 MB'}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Total Size</div>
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

      {/* ===== BACKUP TAB ===== */}
      {activeTab === 'backup' && (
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
            marginBottom: '5px'
          }}>
            💾 Create Backup
          </h2>
          <p style={{
            fontSize: '14px',
            color: '#5d3a4a',
            marginBottom: '20px'
          }}>
            Choose what data you want to backup
          </p>

          <div style={{ display: 'grid', gap: '15px' }}>
            {backupTypes.map((type) => (
              <div
                key={type.id}
                style={{
                  padding: '20px',
                  backgroundColor: '#fdf2f5',
                  borderRadius: '12px',
                  border: '1px solid #fce4ec',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '15px',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateX(4px)';
                  e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.05)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateX(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <div>
                  <h4 style={{ fontSize: '16px', color: '#4a1a2a', fontWeight: '600' }}>
                    {type.label}
                  </h4>
                  <p style={{ fontSize: '13px', color: '#5d3a4a', marginTop: '2px' }}>
                    {type.desc}
                  </p>
                </div>
                <button
                  onClick={() => handleCreateBackup(type.id)}
                  disabled={isProcessing || loading}
                  style={{
                    padding: '8px 24px',
                    backgroundColor: isProcessing || loading ? '#f8bbd0' : '#d81b60',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '10px',
                    cursor: (isProcessing || loading) ? 'not-allowed' : 'pointer',
                    fontSize: '14px',
                    fontWeight: '600',
                    opacity: (isProcessing || loading) ? 0.6 : 1,
                    transition: 'all 0.3s ease',
                    boxShadow: (isProcessing || loading) ? 'none' : '0 2px 10px rgba(216, 27, 96, 0.2)'
                  }}
                  onMouseEnter={(e) => {
                    if (!isProcessing && !loading) {
                      e.target.style.backgroundColor = '#ad1457';
                      e.target.style.transform = 'scale(1.02)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isProcessing && !loading) {
                      e.target.style.backgroundColor = '#d81b60';
                      e.target.style.transform = 'scale(1)';
                    }
                  }}
                >
                  {isProcessing ? '⏳ Creating...' : '📤 Backup Now'}
                </button>
              </div>
            ))}
          </div>

          {/* Auto Backup Schedule */}
          <div style={{
            marginTop: '25px',
            padding: '20px',
            backgroundColor: '#fdf2f5',
            borderRadius: '12px',
            border: '1px solid #fce4ec'
          }}>
            <h4 style={{
              fontSize: '16px',
              color: '#4a1a2a',
              fontWeight: '600',
              marginBottom: '10px'
            }}>
              ⏰ Auto Backup Schedule
            </h4>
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
                  Frequency
                </label>
                <select
                  value={scheduleSettings.frequency}
                  onChange={(e) => setScheduleSettings({
                    ...scheduleSettings,
                    frequency: e.target.value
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
                  disabled={loading}
                >
                  <option value="Daily">Daily</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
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
                  Time
                </label>
                <input
                  type="time"
                  value={scheduleSettings.time}
                  onChange={(e) => setScheduleSettings({
                    ...scheduleSettings,
                    time: e.target.value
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
                  disabled={loading}
                />
              </div>
            </div>
            <button
              onClick={handleSaveSchedule}
              disabled={loading}
              style={{
                padding: '8px 24px',
                backgroundColor: loading ? '#f8bbd0' : '#4CAF50',
                color: '#ffffff',
                border: 'none',
                borderRadius: '10px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontSize: '14px',
                fontWeight: '600',
                marginTop: '15px',
                opacity: loading ? 0.6 : 1,
                transition: 'all 0.3s ease'
              }}
            >
              {loading ? '⏳ Saving...' : '💾 Save Schedule'}
            </button>
          </div>
        </div>
      )}

      {/* ===== RESTORE TAB ===== */}
      {activeTab === 'restore' && (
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
            marginBottom: '5px'
          }}>
            🔄 Restore Backup
          </h2>
          <p style={{
            fontSize: '14px',
            color: '#5d3a4a',
            marginBottom: '20px'
          }}>
            Restore your data from a backup file
          </p>

          <div style={{
            padding: '30px',
            border: '2px dashed #fce4ec',
            borderRadius: '16px',
            textAlign: 'center',
            backgroundColor: '#fdf2f5'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '10px' }}>📁</div>
            <h3 style={{
              fontSize: '16px',
              color: '#4a1a2a',
              fontWeight: '600',
              marginBottom: '5px'
            }}>
              Upload Backup File
            </h3>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '15px'
            }}>
              Select a backup file (.zip, .sql, .json) to restore
            </p>

            <input
              type="file"
              accept=".zip,.sql,.json,.tar.gz"
              onChange={handleFileUpload}
              style={{ display: 'none' }}
              id="file-upload"
              disabled={isProcessing || loading}
            />
            <label
              htmlFor="file-upload"
              style={{
                padding: '10px 30px',
                backgroundColor: (isProcessing || loading) ? '#f8bbd0' : '#d81b60',
                color: '#ffffff',
                borderRadius: '10px',
                cursor: (isProcessing || loading) ? 'not-allowed' : 'pointer',
                display: 'inline-block',
                fontSize: '14px',
                fontWeight: '600',
                transition: 'all 0.3s ease',
                opacity: (isProcessing || loading) ? 0.6 : 1
              }}
              onMouseEnter={(e) => {
                if (!isProcessing && !loading) {
                  e.target.style.backgroundColor = '#ad1457';
                  e.target.style.transform = 'scale(1.02)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isProcessing && !loading) {
                  e.target.style.backgroundColor = '#d81b60';
                  e.target.style.transform = 'scale(1)';
                }
              }}
            >
              📤 Choose File
            </label>

            {selectedFile && (
              <div style={{
                marginTop: '15px',
                padding: '12px 20px',
                backgroundColor: '#ffffff',
                borderRadius: '10px',
                border: '1px solid #fce4ec',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '10px'
              }}>
                <span style={{ fontSize: '14px', color: '#4a1a2a' }}>
                  📄 {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                </span>
                <button
                  onClick={() => setSelectedFile(null)}
                  style={{
                    padding: '4px 12px',
                    backgroundColor: '#ffebee',
                    color: '#b71c1c',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                >
                  ✕ Remove
                </button>
              </div>
            )}

            <button
              onClick={handleRestoreFromFile}
              disabled={!selectedFile || isProcessing || loading}
              style={{
                marginTop: '15px',
                padding: '10px 30px',
                backgroundColor: (!selectedFile || isProcessing || loading) ? '#f8bbd0' : '#FF9800',
                color: '#ffffff',
                border: 'none',
                borderRadius: '10px',
                cursor: (!selectedFile || isProcessing || loading) ? 'not-allowed' : 'pointer',
                fontSize: '14px',
                fontWeight: '600',
                opacity: (!selectedFile || isProcessing || loading) ? 0.6 : 1,
                transition: 'all 0.3s ease'
              }}
            >
              {isProcessing ? '⏳ Restoring...' : '🔄 Restore Now'}
            </button>
          </div>

          {/* Warning */}
          <div style={{
            marginTop: '20px',
            padding: '15px',
            backgroundColor: '#fff3e0',
            borderRadius: '12px',
            border: '1px solid #FF9800'
          }}>
            <p style={{
              fontSize: '14px',
              color: '#e65100',
              margin: 0
            }}>
              ⚠️ <strong>Warning:</strong> Restoring will overwrite all current data. 
              Please make sure you have a recent backup before proceeding.
            </p>
          </div>
        </div>
      )}

      {/* ===== HISTORY TAB ===== */}
      {activeTab === 'history' && (
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          overflow: 'hidden',
          boxShadow: '0 4px 20px rgba(216, 27, 96, 0.04)'
        }}>
          <div style={{
            padding: '20px 25px',
            borderBottom: '1px solid #fce4ec',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px'
          }}>
            <h2 style={{
              fontSize: '18px',
              color: '#4a1a2a',
              fontWeight: 'bold'
            }}>
              📋 Backup History
            </h2>
            <div style={{ display: 'flex', gap: '8px' }}>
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
                onClick={handleClearOldBackups}
                disabled={loading}
                style={{
                  padding: '6px 16px',
                  backgroundColor: 'transparent',
                  color: '#f44336',
                  border: '1px solid #f44336',
                  borderRadius: '15px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontSize: '13px',
                  opacity: loading ? 0.6 : 1
                }}
              >
                🗑️ Clear Old
              </button>
            </div>
          </div>

          {loading ? (
            <div style={{
              padding: '40px 20px',
              textAlign: 'center',
              color: '#5d3a4a'
            }}>
              <div style={{ fontSize: '32px' }}>⏳</div>
              <p>Loading backups...</p>
            </div>
          ) : (
            <>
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
                      <th style={{ padding: '12px 15px', textAlign: 'left', color: '#4a1a2a' }}>Name</th>
                      <th style={{ padding: '12px 15px', textAlign: 'left', color: '#4a1a2a' }}>Type</th>
                      <th style={{ padding: '12px 15px', textAlign: 'left', color: '#4a1a2a' }}>Size</th>
                      <th style={{ padding: '12px 15px', textAlign: 'left', color: '#4a1a2a' }}>Date</th>
                      <th style={{ padding: '12px 15px', textAlign: 'center', color: '#4a1a2a' }}>Status</th>
                      <th style={{ padding: '12px 15px', textAlign: 'center', color: '#4a1a2a' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {backups.length === 0 ? (
                      <tr>
                        <td colSpan="6" style={{
                          padding: '40px',
                          textAlign: 'center',
                          color: '#5d3a4a'
                        }}>
                          <div style={{ fontSize: '48px' }}>📭</div>
                          <p>No backups found</p>
                        </td>
                      </tr>
                    ) : (
                      backups.map((backup, index) => {
                        const status = getStatusBadge(backup.status);
                        
                        return (
                          <tr
                            key={backup._id || index}
                            style={{
                              borderBottom: index < backups.length - 1 ? '1px solid #fce4ec' : 'none',
                              transition: 'background 0.3s ease'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#fdf2f5';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent';
                            }}
                          >
                            <td style={{ padding: '12px 15px', fontWeight: '600', color: '#4a1a2a' }}>
                              {backup.name}
                            </td>
                            <td style={{ padding: '12px 15px', color: '#4a1a2a' }}>
                              {getTypeLabel(backup.type)}
                            </td>
                            <td style={{ padding: '12px 15px', color: '#4a1a2a' }}>
                              {backup.size || '0 MB'}
                            </td>
                            <td style={{ padding: '12px 15px', color: '#5d3a4a', fontSize: '13px' }}>
                              {formatDate(backup.timestamp || backup.createdAt)}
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
                            <td style={{ padding: '12px 15px', textAlign: 'center' }}>
                              <div style={{
                                display: 'flex',
                                gap: '6px',
                                justifyContent: 'center',
                                flexWrap: 'wrap'
                              }}>
                                {backup.status === 'completed' && (
                                  <>
                                    <button
                                      onClick={() => handleRestore(backup._id)}
                                      disabled={isProcessing || loading}
                                      style={{
                                        padding: '4px 12px',
                                        backgroundColor: '#e3f2fd',
                                        color: '#0d47a1',
                                        border: 'none',
                                        borderRadius: '6px',
                                        cursor: (isProcessing || loading) ? 'not-allowed' : 'pointer',
                                        fontSize: '12px',
                                        opacity: (isProcessing || loading) ? 0.6 : 1
                                      }}
                                    >
                                      🔄 Restore
                                    </button>
                                    <button
                                      onClick={() => handleDownload(backup._id, backup.name)}
                                      style={{
                                        padding: '4px 12px',
                                        backgroundColor: '#e8f5e9',
                                        color: '#2e7d32',
                                        border: 'none',
                                        borderRadius: '6px',
                                        cursor: 'pointer',
                                        fontSize: '12px'
                                      }}
                                    >
                                      📥 Download
                                    </button>
                                  </>
                                )}
                                <button
                                  onClick={() => handleDelete(backup._id)}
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
                                  🗑️ Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div style={{
                  padding: '15px 25px',
                  borderTop: '1px solid #fce4ec',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px',
                  backgroundColor: '#fdf2f5'
                }}>
                  <span style={{ fontSize: '12px', color: '#5d3a4a' }}>
                    Showing {backups.length} of {pagination.total} backups (Page {pagination.page} of {pagination.pages})
                  </span>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => {
                        setPagination({ ...pagination, page: Math.max(1, pagination.page - 1) });
                        setTimeout(() => fetchBackups(), 100);
                      }}
                      disabled={pagination.page <= 1 || loading}
                      style={{
                        padding: '4px 12px',
                        backgroundColor: (pagination.page <= 1 || loading) ? '#f5f5f5' : '#d81b60',
                        color: (pagination.page <= 1 || loading) ? '#9E9E9E' : '#ffffff',
                        border: 'none',
                        borderRadius: '15px',
                        cursor: (pagination.page <= 1 || loading) ? 'not-allowed' : 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      ← Previous
                    </button>
                    <button
                      onClick={() => {
                        setPagination({ ...pagination, page: Math.min(pagination.pages, pagination.page + 1) });
                        setTimeout(() => fetchBackups(), 100);
                      }}
                      disabled={pagination.page >= pagination.pages || loading}
                      style={{
                        padding: '4px 12px',
                        backgroundColor: (pagination.page >= pagination.pages || loading) ? '#f5f5f5' : '#d81b60',
                        color: (pagination.page >= pagination.pages || loading) ? '#9E9E9E' : '#ffffff',
                        border: 'none',
                        borderRadius: '15px',
                        cursor: (pagination.page >= pagination.pages || loading) ? 'not-allowed' : 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      Next →
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default AdminBackupRestore;