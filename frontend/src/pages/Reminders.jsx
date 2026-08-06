import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function Reminders() {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  // ===== STATE =====
  const [reminders, setReminders] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingReminder, setEditingReminder] = useState(null);
  const [filter, setFilter] = useState('upcoming');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReminder, setSelectedReminder] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // ===== NEW REMINDER FORM STATE =====
  const [formData, setFormData] = useState({
    name: '',
    occasionType: 'Birthday',
    date: '',
    remindDays: 3,
    notes: '',
    isAutoOrder: false
  });

  // ===== OCCASION TYPES =====
  const occasionTypes = [
    { label: '🎂 Birthday', value: 'Birthday' },
    { label: '💕 Anniversary', value: 'Anniversary' },
    { label: '🎓 Graduation', value: 'Graduation' },
    { label: '🎉 Party', value: 'Party' },
    { label: '💒 Wedding', value: 'Wedding' },
    { label: '🌟 Custom', value: 'Custom' }
  ];

  // ===== REMIND DAYS OPTIONS =====
  const remindDaysOptions = [1, 2, 3, 5, 7, 10, 14, 30];

  // ===== INITIAL SAMPLE REMINDERS =====
  useEffect(() => {
    const savedReminders = localStorage.getItem('smartbake_reminders');
    if (savedReminders) {
      setReminders(JSON.parse(savedReminders));
    } else {
      // Sample reminders
      const sampleReminders = [
        {
          id: 1,
          name: 'Mom\'s Birthday',
          occasionType: 'Birthday',
          date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          remindDays: 3,
          notes: 'Order her favorite chocolate cake!',
          isAutoOrder: false,
          createdAt: new Date().toISOString(),
          completed: false
        },
        {
          id: 2,
          name: 'Ayesha & Ali Anniversary',
          occasionType: 'Anniversary',
          date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          remindDays: 5,
          notes: 'Send a romantic cake with roses',
          isAutoOrder: true,
          createdAt: new Date().toISOString(),
          completed: false
        },
        {
          id: 3,
          name: 'Sara\'s Graduation',
          occasionType: 'Graduation',
          date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          remindDays: 7,
          notes: 'Class of 2025 cake with cap topper',
          isAutoOrder: false,
          createdAt: new Date().toISOString(),
          completed: false
        }
      ];
      setReminders(sampleReminders);
      localStorage.setItem('smartbake_reminders', JSON.stringify(sampleReminders));
    }
  }, []);

  // ===== SAVE TO LOCAL STORAGE =====
  const saveReminders = (updatedReminders) => {
    setReminders(updatedReminders);
    localStorage.setItem('smartbake_reminders', JSON.stringify(updatedReminders));
  };

  // ===== ADD REMINDER =====
  const handleAddReminder = () => {
    if (!formData.name || !formData.date) {
      alert('⚠️ Please fill in all required fields!');
      return;
    }

    const newReminder = {
      id: Date.now(),
      ...formData,
      createdAt: new Date().toISOString(),
      completed: false
    };

    const updatedReminders = [...reminders, newReminder];
    saveReminders(updatedReminders);
    setShowAddModal(false);
    resetForm();
    alert('✅ Reminder added successfully!');
  };

  // ===== EDIT REMINDER =====
  const handleEditReminder = () => {
    if (!editingReminder) return;

    const updatedReminders = reminders.map(r => 
      r.id === editingReminder.id ? { ...editingReminder } : r
    );
    saveReminders(updatedReminders);
    setShowEditModal(false);
    setEditingReminder(null);
    alert('✅ Reminder updated successfully!');
  };

  // ===== DELETE REMINDER =====
  const handleDeleteReminder = (id) => {
    if (window.confirm('🗑️ Are you sure you want to delete this reminder?')) {
      const updatedReminders = reminders.filter(r => r.id !== id);
      saveReminders(updatedReminders);
      alert('🗑️ Reminder deleted!');
    }
  };

  // ===== COMPLETE REMINDER =====
  const handleCompleteReminder = (id) => {
    const updatedReminders = reminders.map(r =>
      r.id === id ? { ...r, completed: !r.completed } : r
    );
    saveReminders(updatedReminders);
  };

  // ===== RESET FORM =====
  const resetForm = () => {
    setFormData({
      name: '',
      occasionType: 'Birthday',
      date: '',
      remindDays: 3,
      notes: '',
      isAutoOrder: false
    });
  };

  // ===== OPEN EDIT MODAL =====
  const openEditModal = (reminder) => {
    setEditingReminder({ ...reminder });
    setShowEditModal(true);
  };

  // ===== OPEN DETAIL MODAL =====
  const openDetailModal = (reminder) => {
    setSelectedReminder(reminder);
    setShowDetailModal(true);
  };

  // ===== CALCULATE DAYS UNTIL =====
  const getDaysUntil = (dateString) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const eventDate = new Date(dateString);
    eventDate.setHours(0, 0, 0, 0);
    const diffTime = eventDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // ===== GET STATUS =====
  const getStatus = (dateString, completed) => {
    if (completed) return { label: 'Completed', color: '#4CAF50', icon: '✅' };
    const days = getDaysUntil(dateString);
    if (days < 0) return { label: 'Past Due', color: '#f44336', icon: '⏰' };
    if (days <= 3) return { label: '⚠️ Upcoming Soon', color: '#FF9800', icon: '🔔' };
    if (days <= 7) return { label: '📅 Coming Up', color: '#2196F3', icon: '📅' };
    return { label: days + ' days away', color: '#5d3a4a', icon: '📆' };
  };

  // ===== GET FILTERED REMINDERS =====
  const getFilteredReminders = () => {
    let filtered = reminders;

    // Filter by status
    if (filter === 'upcoming') {
      filtered = filtered.filter(r => !r.completed && getDaysUntil(r.date) >= 0);
    } else if (filter === 'past') {
      filtered = filtered.filter(r => !r.completed && getDaysUntil(r.date) < 0);
    } else if (filter === 'completed') {
      filtered = filtered.filter(r => r.completed);
    }

    // Search
    if (searchTerm) {
      filtered = filtered.filter(r =>
        r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.occasionType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (r.notes && r.notes.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Sort by date (upcoming first)
    filtered.sort((a, b) => {
      if (a.completed && !b.completed) return 1;
      if (!a.completed && b.completed) return -1;
      return new Date(a.date) - new Date(b.date);
    });

    return filtered;
  };

  const filteredReminders = getFilteredReminders();
  const upcomingCount = reminders.filter(r => !r.completed && getDaysUntil(r.date) >= 0).length;

  // ===== GET OCCASION EMOJI =====
  const getOccasionEmoji = (type) => {
    const types = {
      'Birthday': '🎂',
      'Anniversary': '💕',
      'Graduation': '🎓',
      'Party': '🎉',
      'Wedding': '💒',
      'Custom': '🌟'
    };
    return types[type] || '📌';
  };

  // ===== GET SUGGESTED CAKE =====
  const getSuggestedCake = (occasionType) => {
    const suggestions = {
      'Birthday': '/birthday-cakes',
      'Anniversary': '/anniversary-cakes',
      'Graduation': '/graduation-cakes',
      'Party': '/party-cakes',
      'Wedding': '/wedding-cakes',
      'Custom': '/customize'
    };
    return suggestions[occasionType] || '/customize';
  };

  // ===== ORDER CAKE =====
  const handleOrderCake = (reminder) => {
    const path = getSuggestedCake(reminder.occasionType);
    navigate(path);
  };

  // ===== GET FILTER STATS =====
  const getFilterStats = () => {
    const total = reminders.length;
    const upcoming = reminders.filter(r => !r.completed && getDaysUntil(r.date) >= 0).length;
    const past = reminders.filter(r => !r.completed && getDaysUntil(r.date) < 0).length;
    const completed = reminders.filter(r => r.completed).length;
    return { total, upcoming, past, completed };
  };

  const stats = getFilterStats();

  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '30px 20px',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fff5f7 0%, #ffffff 50%, #fce4ec 100%)'
    }}>

      {/* ===== HERO SECTION ===== */}
      <div style={{
        textAlign: 'center',
        padding: '40px 20px 30px',
        background: 'linear-gradient(135deg, #d81b60 0%, #ad1457 100%)',
        borderRadius: '20px',
        marginBottom: '30px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          fontSize: '150px',
          opacity: 0.08
        }}>🔔</div>
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '-30px',
          fontSize: '120px',
          opacity: 0.08
        }}>📅</div>
        
        <h1 style={{
          fontSize: '38px',
          color: '#ffffff',
          fontWeight: 'bold',
          marginBottom: '8px',
          position: 'relative',
          zIndex: 1
        }}>
          🔔 My Reminders
        </h1>
        <p style={{
          fontSize: '16px',
          color: 'rgba(255,255,255,0.9)',
          maxWidth: '500px',
          margin: '0 auto',
          position: 'relative',
          zIndex: 1
        }}>
          Never miss an important occasion again! Set reminders for birthdays, anniversaries, and more.
        </p>

        <button
          onClick={() => setShowAddModal(true)}
          style={{
            marginTop: '15px',
            padding: '12px 35px',
            backgroundColor: '#ffffff',
            color: '#d81b60',
            border: 'none',
            borderRadius: '30px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            position: 'relative',
            zIndex: 1,
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)'
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'scale(1.05)';
            e.target.style.boxShadow = '0 8px 30px rgba(0,0,0,0.2)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'scale(1)';
            e.target.style.boxShadow = '0 4px 20px rgba(0,0,0,0.15)';
          }}
        >
          ➕ Add New Reminder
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
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '28px' }}>📌</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4a1a2a' }}>{stats.total}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Total Reminders</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '28px' }}>📅</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4CAF50' }}>{stats.upcoming}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Upcoming</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '28px' }}>⏰</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#FF9800' }}>{stats.past}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Past Due</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '28px' }}>✅</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#d81b60' }}>{stats.completed}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Completed</div>
        </div>
      </div>

      {/* ===== FILTERS & SEARCH ===== */}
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
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {['upcoming', 'past', 'completed', 'all'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '6px 16px',
                backgroundColor: filter === f ? '#d81b60' : '#fdf2f5',
                color: filter === f ? '#ffffff' : '#4a1a2a',
                border: filter === f ? 'none' : '1px solid #fce4ec',
                borderRadius: '20px',
                fontSize: '13px',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '10px', flex: '1', maxWidth: '300px' }}>
          <input
            type="text"
            placeholder="🔍 Search reminders..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 16px',
              borderRadius: '10px',
              border: '1px solid #fce4ec',
              fontSize: '14px',
              backgroundColor: '#fdf2f5',
              outline: 'none',
              color: '#4a1a2a'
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
      </div>

      {/* ===== REMINDERS LIST ===== */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}>
        {filteredReminders.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '60px 20px',
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            border: '1px solid #fce4ec'
          }}>
            <div style={{ fontSize: '64px' }}>🔔</div>
            <h3 style={{ fontSize: '22px', color: '#4a1a2a', marginBottom: '10px' }}>No reminders found</h3>
            <p style={{ color: '#5d3a4a', marginBottom: '20px' }}>
              {searchTerm ? 'Try adjusting your search' : 'Add your first reminder to never miss an occasion!'}
            </p>
            <button
              onClick={() => setShowAddModal(true)}
              style={{
                padding: '10px 30px',
                backgroundColor: '#d81b60',
                color: '#fff',
                border: 'none',
                borderRadius: '25px',
                fontSize: '15px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              ➕ Add Reminder
            </button>
          </div>
        ) : (
          filteredReminders.map(reminder => {
            const daysUntil = getDaysUntil(reminder.date);
            const status = getStatus(reminder.date, reminder.completed);
            const isUrgent = daysUntil <= 3 && daysUntil >= 0 && !reminder.completed;

            return (
              <div
                key={reminder.id}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '16px',
                  padding: '18px 20px',
                  border: isUrgent ? '2px solid #FF9800' : '1px solid #fce4ec',
                  boxShadow: isUrgent ? '0 4px 20px rgba(255,152,0,0.15)' : '0 2px 10px rgba(0,0,0,0.03)',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateX(4px)';
                  e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.06)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateX(0)';
                  e.currentTarget.style.boxShadow = isUrgent ? '0 4px 20px rgba(255,152,0,0.15)' : '0 2px 10px rgba(0,0,0,0.03)';
                }}
                onClick={() => openDetailModal(reminder)}
              >
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px'
                }}>
                  {/* Left: Icon & Info */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{
                      fontSize: '32px',
                      width: '50px',
                      height: '50px',
                      borderRadius: '50%',
                      backgroundColor: reminder.completed ? '#e8f5e9' : '#fdf2f5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      {getOccasionEmoji(reminder.occasionType)}
                    </div>

                    <div>
                      <div style={{
                        fontSize: '17px',
                        fontWeight: 'bold',
                        color: reminder.completed ? '#8a6d5a' : '#4a1a2a'
                      }}>
                        {reminder.name}
                      </div>
                      <div style={{
                        display: 'flex',
                        gap: '12px',
                        flexWrap: 'wrap',
                        fontSize: '13px',
                        color: '#5d3a4a'
                      }}>
                        <span>{reminder.occasionType}</span>
                        <span>•</span>
                        <span>📅 {new Date(reminder.date).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric', 
                          year: 'numeric' 
                        })}</span>
                        {reminder.isAutoOrder && (
                          <span style={{
                            backgroundColor: '#e8f5e9',
                            color: '#4CAF50',
                            padding: '0 8px',
                            borderRadius: '10px',
                            fontSize: '11px',
                            fontWeight: '600'
                          }}>
                            Auto-Order
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Status & Actions */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    flexWrap: 'wrap'
                  }}>
                    <div style={{
                      padding: '4px 14px',
                      borderRadius: '20px',
                      backgroundColor: status.color + '20',
                      color: status.color,
                      fontSize: '12px',
                      fontWeight: '600'
                    }}>
                      {status.icon} {status.label}
                    </div>

                    {!reminder.completed && daysUntil >= 0 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOrderCake(reminder);
                        }}
                        style={{
                          padding: '6px 16px',
                          backgroundColor: '#d81b60',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '15px',
                          fontSize: '12px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.backgroundColor = '#ad1457';
                          e.target.style.transform = 'scale(1.05)';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.backgroundColor = '#d81b60';
                          e.target.style.transform = 'scale(1)';
                        }}
                      >
                        🎂 Order Cake
                      </button>
                    )}

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditModal(reminder);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#5d3a4a',
                        cursor: 'pointer',
                        fontSize: '18px',
                        padding: '4px 8px',
                        transition: 'color 0.3s'
                      }}
                      onMouseEnter={(e) => e.target.style.color = '#2196F3'}
                      onMouseLeave={(e) => e.target.style.color = '#5d3a4a'}
                    >
                      ✏️
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteReminder(reminder.id);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#5d3a4a',
                        cursor: 'pointer',
                        fontSize: '18px',
                        padding: '4px 8px',
                        transition: 'color 0.3s'
                      }}
                      onMouseEnter={(e) => e.target.style.color = '#f44336'}
                      onMouseLeave={(e) => e.target.style.color = '#5d3a4a'}
                    >
                      🗑️
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCompleteReminder(reminder.id);
                      }}
                      style={{
                        padding: '4px 12px',
                        backgroundColor: reminder.completed ? '#e8f5e9' : '#fdf2f5',
                        color: reminder.completed ? '#4CAF50' : '#5d3a4a',
                        border: '1px solid #fce4ec',
                        borderRadius: '12px',
                        fontSize: '11px',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = reminder.completed ? '#c8e6c9' : '#fce4ec';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = reminder.completed ? '#e8f5e9' : '#fdf2f5';
                      }}
                    >
                      {reminder.completed ? '✅ Done' : '☐ Mark Done'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ===== TRUST BADGES ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '15px',
        padding: '20px',
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        border: '1px solid #fce4ec',
        textAlign: 'center',
        marginTop: '25px'
      }}>
        <div>
          <div style={{ fontSize: '28px' }}>🔔</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Never Forget</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Important occasions</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>🎂</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Quick Order</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Order cake instantly</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>📅</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Auto-Reminder</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Get notified before</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>💕</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Make Memories</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Celebrate every moment</div>
        </div>
      </div>

      {/* ===== ADD REMINDER MODAL ===== */}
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
              ➕ Add New Reminder
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Never miss an important occasion again!
            </p>

            <div style={{ marginBottom: '15px' }}>
              <label style={{
                display: 'block',
                marginBottom: '5px',
                fontWeight: '600',
                color: '#4a1a2a',
                fontSize: '14px'
              }}>
                Person/Event Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Mom's Birthday"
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

            <div style={{ marginBottom: '15px' }}>
              <label style={{
                display: 'block',
                marginBottom: '5px',
                fontWeight: '600',
                color: '#4a1a2a',
                fontSize: '14px'
              }}>
                Occasion Type *
              </label>
              <select
                value={formData.occasionType}
                onChange={(e) => setFormData({ ...formData, occasionType: e.target.value })}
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
                {occasionTypes.map(type => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '15px' }}>
              <label style={{
                display: 'block',
                marginBottom: '5px',
                fontWeight: '600',
                color: '#4a1a2a',
                fontSize: '14px'
              }}>
                Date *
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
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

            <div style={{ marginBottom: '15px' }}>
              <label style={{
                display: 'block',
                marginBottom: '5px',
                fontWeight: '600',
                color: '#4a1a2a',
                fontSize: '14px'
              }}>
                Remind Me Before (Days)
              </label>
              <div style={{
                display: 'flex',
                gap: '8px',
                flexWrap: 'wrap'
              }}>
                {remindDaysOptions.map(day => (
                  <button
                    key={day}
                    onClick={() => setFormData({ ...formData, remindDays: day })}
                    style={{
                      padding: '5px 14px',
                      backgroundColor: formData.remindDays === day ? '#d81b60' : '#fdf2f5',
                      color: formData.remindDays === day ? '#ffffff' : '#4a1a2a',
                      border: formData.remindDays === day ? 'none' : '1px solid #fce4ec',
                      borderRadius: '15px',
                      fontSize: '13px',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    {day} day{day > 1 ? 's' : ''}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: '15px' }}>
              <label style={{
                display: 'block',
                marginBottom: '5px',
                fontWeight: '600',
                color: '#4a1a2a',
                fontSize: '14px'
              }}>
                Notes (Optional)
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Add any special instructions..."
                rows="2"
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: '1px solid #fce4ec',
                  fontSize: '14px',
                  backgroundColor: '#fdf2f5',
                  outline: 'none',
                  color: '#4a1a2a',
                  boxSizing: 'border-box',
                  resize: 'vertical',
                  fontFamily: 'inherit'
                }}
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer'
              }}>
                <input
                  type="checkbox"
                  checked={formData.isAutoOrder}
                  onChange={(e) => setFormData({ ...formData, isAutoOrder: e.target.checked })}
                  style={{
                    width: '18px',
                    height: '18px',
                    accentColor: '#d81b60'
                  }}
                />
                <span style={{
                  fontSize: '14px',
                  color: '#4a1a2a'
                }}>
                  🔄 Auto-Order Cake (We'll remind you and suggest a cake)
                </span>
              </label>
            </div>

            <div style={{
              display: 'flex',
              gap: '12px'
            }}>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  resetForm();
                }}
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
                onClick={handleAddReminder}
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
                ➕ Add Reminder
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== EDIT REMINDER MODAL ===== */}
      {showEditModal && editingReminder && (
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
              ✏️ Edit Reminder
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Update your reminder details
            </p>

            <div style={{ marginBottom: '15px' }}>
              <label style={{
                display: 'block',
                marginBottom: '5px',
                fontWeight: '600',
                color: '#4a1a2a',
                fontSize: '14px'
              }}>
                Person/Event Name *
              </label>
              <input
                type="text"
                value={editingReminder.name}
                onChange={(e) => setEditingReminder({ ...editingReminder, name: e.target.value })}
                placeholder="e.g., Mom's Birthday"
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

            <div style={{ marginBottom: '15px' }}>
              <label style={{
                display: 'block',
                marginBottom: '5px',
                fontWeight: '600',
                color: '#4a1a2a',
                fontSize: '14px'
              }}>
                Occasion Type *
              </label>
              <select
                value={editingReminder.occasionType}
                onChange={(e) => setEditingReminder({ ...editingReminder, occasionType: e.target.value })}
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
                {occasionTypes.map(type => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '15px' }}>
              <label style={{
                display: 'block',
                marginBottom: '5px',
                fontWeight: '600',
                color: '#4a1a2a',
                fontSize: '14px'
              }}>
                Date *
              </label>
              <input
                type="date"
                value={editingReminder.date}
                onChange={(e) => setEditingReminder({ ...editingReminder, date: e.target.value })}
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

            <div style={{ marginBottom: '15px' }}>
              <label style={{
                display: 'block',
                marginBottom: '5px',
                fontWeight: '600',
                color: '#4a1a2a',
                fontSize: '14px'
              }}>
                Remind Me Before (Days)
              </label>
              <div style={{
                display: 'flex',
                gap: '8px',
                flexWrap: 'wrap'
              }}>
                {remindDaysOptions.map(day => (
                  <button
                    key={day}
                    onClick={() => setEditingReminder({ ...editingReminder, remindDays: day })}
                    style={{
                      padding: '5px 14px',
                      backgroundColor: editingReminder.remindDays === day ? '#d81b60' : '#fdf2f5',
                      color: editingReminder.remindDays === day ? '#ffffff' : '#4a1a2a',
                      border: editingReminder.remindDays === day ? 'none' : '1px solid #fce4ec',
                      borderRadius: '15px',
                      fontSize: '13px',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    {day} day{day > 1 ? 's' : ''}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: '15px' }}>
              <label style={{
                display: 'block',
                marginBottom: '5px',
                fontWeight: '600',
                color: '#4a1a2a',
                fontSize: '14px'
              }}>
                Notes (Optional)
              </label>
              <textarea
                value={editingReminder.notes}
                onChange={(e) => setEditingReminder({ ...editingReminder, notes: e.target.value })}
                placeholder="Add any special instructions..."
                rows="2"
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: '1px solid #fce4ec',
                  fontSize: '14px',
                  backgroundColor: '#fdf2f5',
                  outline: 'none',
                  color: '#4a1a2a',
                  boxSizing: 'border-box',
                  resize: 'vertical',
                  fontFamily: 'inherit'
                }}
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer'
              }}>
                <input
                  type="checkbox"
                  checked={editingReminder.isAutoOrder}
                  onChange={(e) => setEditingReminder({ ...editingReminder, isAutoOrder: e.target.checked })}
                  style={{
                    width: '18px',
                    height: '18px',
                    accentColor: '#d81b60'
                  }}
                />
                <span style={{
                  fontSize: '14px',
                  color: '#4a1a2a'
                }}>
                  🔄 Auto-Order Cake
                </span>
              </label>
            </div>

            <div style={{
              display: 'flex',
              gap: '12px'
            }}>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingReminder(null);
                }}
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
                onClick={handleEditReminder}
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
      )}

      {/* ===== DETAIL MODAL ===== */}
      {showDetailModal && selectedReminder && (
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
        onClick={() => setShowDetailModal(false)}>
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
              onClick={() => setShowDetailModal(false)}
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
              <div style={{ fontSize: '56px' }}>
                {getOccasionEmoji(selectedReminder.occasionType)}
              </div>
              <h2 style={{
                fontSize: '26px',
                color: '#4a1a2a',
                fontWeight: 'bold',
                marginTop: '5px'
              }}>
                {selectedReminder.name}
              </h2>
              <div style={{
                display: 'inline-block',
                padding: '4px 16px',
                borderRadius: '20px',
                backgroundColor: '#fdf2f5',
                fontSize: '14px',
                color: '#5d3a4a'
              }}>
                {selectedReminder.occasionType}
              </div>
            </div>

            <div style={{
              backgroundColor: '#fdf2f5',
              borderRadius: '12px',
              padding: '15px',
              marginBottom: '15px'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '4px 0',
                borderBottom: '1px solid #fce4ec'
              }}>
                <span style={{ color: '#5d3a4a' }}>📅 Date</span>
                <span style={{ fontWeight: '600', color: '#4a1a2a' }}>
                  {new Date(selectedReminder.date).toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '4px 0',
                borderBottom: '1px solid #fce4ec'
              }}>
                <span style={{ color: '#5d3a4a' }}>⏰ Days Until</span>
                <span style={{ fontWeight: '600', color: '#d81b60' }}>
                  {getDaysUntil(selectedReminder.date)} days
                </span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '4px 0',
                borderBottom: '1px solid #fce4ec'
              }}>
                <span style={{ color: '#5d3a4a' }}>🔔 Remind Before</span>
                <span style={{ fontWeight: '600', color: '#4a1a2a' }}>
                  {selectedReminder.remindDays} days
                </span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '4px 0'
              }}>
                <span style={{ color: '#5d3a4a' }}>🔄 Auto-Order</span>
                <span style={{ fontWeight: '600', color: selectedReminder.isAutoOrder ? '#4CAF50' : '#f44336' }}>
                  {selectedReminder.isAutoOrder ? '✅ Enabled' : '❌ Disabled'}
                </span>
              </div>
            </div>

            {selectedReminder.notes && (
              <div style={{
                backgroundColor: '#fdf2f5',
                borderRadius: '12px',
                padding: '15px',
                marginBottom: '15px'
              }}>
                <div style={{ fontSize: '13px', color: '#5d3a4a', marginBottom: '4px' }}>📝 Notes</div>
                <div style={{ color: '#4a1a2a' }}>{selectedReminder.notes}</div>
              </div>
            )}

            <div style={{
              display: 'flex',
              gap: '12px',
              flexWrap: 'wrap'
            }}>
              <button
                onClick={() => {
                  handleOrderCake(selectedReminder);
                  setShowDetailModal(false);
                }}
                style={{
                  padding: '10px 25px',
                  backgroundColor: '#d81b60',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  flex: 1,
                  boxShadow: '0 4px 20px rgba(216,27,96,0.25)'
                }}
              >
                🎂 Order Cake
              </button>
              <button
                onClick={() => {
                  setShowDetailModal(false);
                  openEditModal(selectedReminder);
                }}
                style={{
                  padding: '10px 20px',
                  backgroundColor: 'transparent',
                  color: '#2196F3',
                  border: '1px solid #2196F3',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                ✏️ Edit
              </button>
              <button
                onClick={() => {
                  handleDeleteReminder(selectedReminder.id);
                  setShowDetailModal(false);
                }}
                style={{
                  padding: '10px 20px',
                  backgroundColor: 'transparent',
                  color: '#f44336',
                  border: '1px solid #f44336',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer'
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

export default Reminders;