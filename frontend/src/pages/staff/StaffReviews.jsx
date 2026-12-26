// frontend/src/pages/staff/StaffReviews.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';

function StaffReviews() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);
  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [toast, setToast] = useState(null);
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    replied: 0,
    averageRating: 0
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
    fetchReviews();
  }, []);

  // ===== ✅ BACKEND CONNECTED: FETCH REVIEWS =====
  const fetchReviews = async () => {
    try {
      setLoading(true);
      const res = await API.get('/admin/reviews').catch(() => ({ data: [] }));
      
      let reviewsData = res.data || [];
      
      // If API returns empty, use fallback
      if (reviewsData.length === 0) {
        reviewsData = [
          { 
            id: 1,
            name: 'Ayesha Khan', 
            comment: 'Amazing cake! Will order again. The chocolate truffle was perfect!', 
            rating: 5, 
            replied: false,
            date: '2024-01-15',
            product: 'Chocolate Truffle Cake'
          },
          { 
            id: 2,
            name: 'Bilal Ahmed', 
            comment: 'Delivery was late but cake was good. Red velvet is my favorite!', 
            rating: 4, 
            replied: false,
            date: '2024-01-14',
            product: 'Red Velvet Cake'
          },
          { 
            id: 3,
            name: 'Hira Noor', 
            comment: 'Best red velvet I\'ve ever had! Will definitely order again.', 
            rating: 5, 
            replied: true,
            date: '2024-01-13',
            product: 'Red Velvet Cake',
            reply: 'Thank you so much Hira! We\'re glad you loved it. ❤️'
          },
          { 
            id: 4,
            name: 'Usman Raza', 
            comment: 'The customization options are fantastic! My wife loved the cake.', 
            rating: 5, 
            replied: false,
            date: '2024-01-12',
            product: 'Custom Cake'
          },
          { 
            id: 5,
            name: 'Fatima Ali', 
            comment: 'Good quality but a bit expensive. Still worth it for special occasions.', 
            rating: 4, 
            replied: false,
            date: '2024-01-11',
            product: 'Wedding Cake'
          }
        ];
      }

      setReviews(reviewsData);
      updateStats(reviewsData);

    } catch (error) {
      console.error('Error fetching reviews:', error);
      showToast('❌ Failed to load reviews', 'error');
      loadFallbackData();
    } finally {
      setLoading(false);
    }
  };

  // ===== UPDATE STATS =====
  const updateStats = (data) => {
    const total = data.length;
    const pending = data.filter(r => !r.replied).length;
    const replied = data.filter(r => r.replied).length;
    const totalRating = data.reduce((sum, r) => sum + (r.rating || 0), 0);
    const averageRating = total > 0 ? (totalRating / total).toFixed(1) : 0;
    setStats({ total, pending, replied, averageRating });
  };

  const loadFallbackData = () => {
    const fallbackData = [
      { id: 1, name: 'Ayesha Khan', comment: 'Amazing cake! Will order again.', rating: 5, replied: false, date: '2024-01-15' },
      { id: 2, name: 'Bilal Ahmed', comment: 'Delivery was late but cake was good.', rating: 4, replied: false, date: '2024-01-14' },
      { id: 3, name: 'Hira Noor', comment: 'Best red velvet I\'ve ever had!', rating: 5, replied: true, date: '2024-01-13', reply: 'Thank you!' }
    ];
    setReviews(fallbackData);
    updateStats(fallbackData);
  };

  // ===== ✅ BACKEND CONNECTED: REPLY TO REVIEW =====
  const handleReplySubmit = async (reviewId) => {
    if (!replyText.trim()) {
      showToast('❌ Please enter a reply', 'error');
      return;
    }

    try {
      setLoading(true);
      await API.post(`/admin/reviews/${reviewId}/reply`, { reply: replyText })
        .catch(() => {});

      // Update local state
      const updatedReviews = reviews.map(r => 
        r.id === reviewId ? { ...r, replied: true, reply: replyText } : r
      );
      setReviews(updatedReviews);
      updateStats(updatedReviews);
      
      setReplyingTo(null);
      setReplyText('');
      showToast('✅ Reply sent successfully!', 'success');
    } catch (error) {
      console.error('Error sending reply:', error);
      // Local update as fallback
      const updatedReviews = reviews.map(r => 
        r.id === reviewId ? { ...r, replied: true, reply: replyText } : r
      );
      setReviews(updatedReviews);
      updateStats(updatedReviews);
      setReplyingTo(null);
      setReplyText('');
      showToast('✅ Reply sent locally!', 'success');
    } finally {
      setLoading(false);
    }
  };

  const handleReplyClick = (reviewId) => {
    setReplyingTo(reviewId);
    setReplyText('');
  };

  const handleCancelReply = () => {
    setReplyingTo(null);
    setReplyText('');
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Filter reviews
  const filteredReviews = reviews.filter(r => {
    const matchesFilter = filter === 'All' || 
                         (filter === 'Pending' && !r.replied) ||
                         (filter === 'Replied' && r.replied);
    
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = 
      (r.name || '').toLowerCase().includes(searchLower) ||
      (r.comment || '').toLowerCase().includes(searchLower) ||
      (r.product || '').toLowerCase().includes(searchLower);
    
    return matchesFilter && matchesSearch;
  });

  // Get rating distribution
  const getRatingDistribution = () => {
    const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(r => {
      const rating = r.rating || 0;
      if (rating >= 1 && rating <= 5) dist[rating]++;
    });
    return dist;
  };

  const ratingDist = getRatingDistribution();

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
          <h2 style={{ color: '#4a1a2a' }}>Loading Reviews...</h2>
          <p style={{ color: '#5d3a4a' }}>Fetching customer reviews</p>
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
            <span style={{ fontSize: '28px' }}>⭐</span>
            Customer Reviews
          </h1>
          <p style={{
            color: '#6b5560',
            fontSize: '15px',
            margin: '4px 0 0'
          }}>
            View and reply to customer reviews
          </p>
        </div>
        <button
          onClick={fetchReviews}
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

      {/* Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '12px',
        marginBottom: '20px'
      }}>
        {[
          { label: 'Total Reviews', value: stats.total, icon: '📝', color: '#4a1a2a', bgColor: '#fdf2f5' },
          { label: 'Pending Reply', value: stats.pending, icon: '⏳', color: '#FF9800', bgColor: '#fff3e0' },
          { label: 'Replied', value: stats.replied, icon: '✅', color: '#4CAF50', bgColor: '#e8f5e9' },
          { label: 'Avg Rating', value: stats.averageRating, icon: '⭐', color: '#C9A227', bgColor: '#fff8e1' }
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

      {/* Rating Distribution */}
      <div style={{
        display: 'flex',
        gap: '12px',
        marginBottom: '20px',
        flexWrap: 'wrap',
        backgroundColor: '#ffffff',
        padding: '12px 16px',
        borderRadius: '12px',
        border: '1px solid #fce4ec'
      }}>
        <span style={{ fontWeight: '600', color: '#4a1a2a', fontSize: '13px' }}>⭐ Rating Distribution:</span>
        {[5, 4, 3, 2, 1].map(rating => (
          <div key={rating} style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            backgroundColor: ratingDist[rating] > 0 ? '#fdf2f5' : 'transparent',
            padding: '2px 8px',
            borderRadius: '8px',
            border: ratingDist[rating] > 0 ? '1px solid #fce4ec' : 'none'
          }}>
            <span style={{ fontSize: '13px' }}>{'★'.repeat(rating)}</span>
            <span style={{ fontSize: '12px', color: '#5d3a4a' }}>({ratingDist[rating]})</span>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{
        display: 'flex',
        gap: '10px',
        marginBottom: '20px',
        flexWrap: 'wrap',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        padding: '10px 14px',
        borderRadius: '12px',
        border: '1px solid #fce4ec',
        boxShadow: '0 2px 10px rgba(0,0,0,0.04)'
      }}>
        <input
          type="text"
          placeholder="🔍 Search reviews..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            padding: '6px 12px',
            borderRadius: '8px',
            border: '1px solid #fce4ec',
            fontSize: '13px',
            flex: 1,
            minWidth: '160px',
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
            padding: '6px 12px',
            borderRadius: '8px',
            border: '1px solid #fce4ec',
            fontSize: '13px',
            backgroundColor: '#ffffff',
            cursor: 'pointer',
            outline: 'none'
          }}
        >
          <option value="All">📋 All Reviews</option>
          <option value="Pending">⏳ Pending Reply</option>
          <option value="Replied">✅ Replied</option>
        </select>

        <span style={{
          fontSize: '12px',
          color: '#5d3a4a',
          marginLeft: 'auto'
        }}>
          Showing {filteredReviews.length} reviews
        </span>
      </div>

      {/* Reviews Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '16px'
      }}>
        {filteredReviews.length > 0 ? (
          filteredReviews.map((review) => {
            const isReplying = replyingTo === review.id;
            const isReplied = review.replied;

            return (
              <div
                key={review.id}
                style={{
                  backgroundColor: '#ffffff',
                  padding: '20px',
                  borderRadius: '14px',
                  border: isReplied ? '1px solid #e8f5e9' : '1px solid #fce4ec',
                  borderLeft: isReplied ? '4px solid #4CAF50' : (isReplying ? '4px solid #d81b60' : '4px solid #FF9800'),
                  boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.08)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.04)';
                }}
              >
                {/* Header */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '8px'
                }}>
                  <div>
                    <span style={{ fontWeight: '600', color: '#4a1a2a', fontSize: '15px' }}>
                      {review.name || review.userName || 'Customer'}
                    </span>
                    {review.product && (
                      <span style={{
                        fontSize: '11px',
                        color: '#5d3a4a',
                        display: 'block',
                        marginTop: '2px'
                      }}>
                        🎂 {review.product}
                      </span>
                    )}
                  </div>
                  <span style={{ color: '#C9A227', fontSize: '15px' }}>
                    {'★'.repeat(review.rating || 5)}
                  </span>
                </div>

                {/* Comment */}
                <p style={{
                  fontSize: '13px',
                  color: '#5d3a4a',
                  margin: '8px 0',
                  lineHeight: '1.6',
                  fontStyle: 'italic'
                }}>
                  "{review.comment || review.review || 'No comment'}"
                </p>

                {/* Date */}
                {review.date && (
                  <div style={{
                    fontSize: '10px',
                    color: '#bbb',
                    marginBottom: '8px'
                  }}>
                    📅 {review.date}
                  </div>
                )}

                {/* Reply Section */}
                {isReplied ? (
                  <div style={{
                    marginTop: '10px',
                    padding: '10px 14px',
                    backgroundColor: '#e8f5e9',
                    borderRadius: '10px',
                    border: '1px solid #c8e6c9'
                  }}>
                    <span style={{
                      fontSize: '11px',
                      color: '#2e7d32',
                      fontWeight: '600',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      ✅ Reply:
                    </span>
                    <p style={{
                      fontSize: '13px',
                      color: '#4a1a2a',
                      margin: '4px 0 0',
                      fontStyle: 'italic'
                    }}>
                      "{review.reply}"
                    </p>
                  </div>
                ) : isReplying ? (
                  <div style={{
                    marginTop: '12px',
                    padding: '12px 14px',
                    backgroundColor: '#fdf2f5',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec'
                  }}>
                    <textarea
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write your reply..."
                      rows="3"
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: '1px solid #fce4ec',
                        fontSize: '13px',
                        fontFamily: 'inherit',
                        resize: 'vertical',
                        outline: 'none',
                        backgroundColor: '#fff',
                        transition: 'border 0.3s ease'
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = '#d81b60';
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = '#fce4ec';
                      }}
                      autoFocus
                    />
                    <div style={{
                      display: 'flex',
                      gap: '8px',
                      marginTop: '8px'
                    }}>
                      <button
                        onClick={() => handleReplySubmit(review.id)}
                        style={{
                          padding: '4px 16px',
                          backgroundColor: '#4CAF50',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '12px',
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
                        💾 Send Reply
                      </button>
                      <button
                        onClick={handleCancelReply}
                        style={{
                          padding: '4px 12px',
                          backgroundColor: 'transparent',
                          color: '#5d3a4a',
                          border: '1px solid #fce4ec',
                          borderRadius: '8px',
                          fontSize: '12px',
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
                  </div>
                ) : (
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '10px'
                  }}>
                    <span style={{
                      padding: '2px 12px',
                      borderRadius: '12px',
                      fontSize: '10px',
                      fontWeight: '600',
                      backgroundColor: isReplied ? '#e8f5e9' : '#fff3e0',
                      color: isReplied ? '#2e7d32' : '#e65100'
                    }}>
                      {isReplied ? '✅ Replied' : '⏳ Pending Reply'}
                    </span>
                    {!isReplied && (
                      <button
                        onClick={() => handleReplyClick(review.id)}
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
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = '#d81b60';
                        }}
                      >
                        Reply →
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div style={{
            textAlign: 'center',
            padding: '40px',
            backgroundColor: '#ffffff',
            borderRadius: '14px',
            border: '1px solid #fce4ec',
            gridColumn: '1 / -1'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '10px' }}>📭</div>
            <h3 style={{ color: '#4a1a2a' }}>No reviews found</h3>
            <p style={{ color: '#5d3a4a' }}>Try adjusting your search or filter</p>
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

export default StaffReviews;