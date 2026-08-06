import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function AdminReviews() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);
  const [filteredReviews, setFilteredReviews] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedReview, setSelectedReview] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [notification, setNotification] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    approved: 0,
    pending: 0,
    rejected: 0,
    averageRating: 0
  });

  // ===== CHECK ADMIN ACCESS =====
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
      alert('🔒 Admin access only!');
      navigate('/dashboard');
      return;
    }
    fetchReviews();
    fetchStats();
  }, []);

  // ===== FETCH REVIEWS =====
  const fetchReviews = async () => {
    try {
      setLoading(true);
      const res = await API.get('/admin/reviews');
      setReviews(res.data);
      setFilteredReviews(res.data);
      calculateStats(res.data);
    } catch (error) {
      console.error('❌ Error fetching reviews:', error);
      setNotification({ type: 'error', message: '❌ Failed to load reviews' });
      setTimeout(() => setNotification(null), 3000);
      setReviews([]);
      setFilteredReviews([]);
    } finally {
      setLoading(false);
    }
  };

  // ===== FETCH STATS =====
  const fetchStats = async () => {
    try {
      const res = await API.get('/admin/reviews/stats/summary');
      setStats(res.data);
    } catch (error) {
      console.error('❌ Error fetching stats:', error);
    }
  };

  // ===== CALCULATE STATS =====
  const calculateStats = (reviewData) => {
    const total = reviewData.length;
    const approved = reviewData.filter(r => r.status === 'approved').length;
    const pending = reviewData.filter(r => r.status === 'pending').length;
    const rejected = reviewData.filter(r => r.status === 'rejected').length;
    const totalRating = reviewData.reduce((sum, r) => sum + (r.rating || 0), 0);
    const averageRating = total > 0 ? Math.round((totalRating / total) * 10) / 10 : 0;

    setStats({
      total,
      approved,
      pending,
      rejected,
      averageRating
    });
  };

  // ===== APPROVE REVIEW =====
  const approveReview = async (id) => {
    try {
      await API.put(`/admin/reviews/${id}/status`, { status: 'approved' });
      setNotification({ type: 'success', message: '✅ Review approved successfully!' });
      setTimeout(() => setNotification(null), 3000);
      await fetchReviews();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error approving review:', error);
      setNotification({ type: 'error', message: '❌ Failed to approve review' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // ===== REJECT REVIEW =====
  const rejectReview = async (id) => {
    try {
      await API.put(`/admin/reviews/${id}/status`, { status: 'rejected' });
      setNotification({ type: 'success', message: '❌ Review rejected!' });
      setTimeout(() => setNotification(null), 3000);
      await fetchReviews();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error rejecting review:', error);
      setNotification({ type: 'error', message: '❌ Failed to reject review' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // ===== DELETE REVIEW =====
  const deleteReview = async (id) => {
    if (!window.confirm('⚠️ Are you sure you want to delete this review?')) return;

    try {
      await API.delete(`/admin/reviews/${id}`);
      setNotification({ type: 'success', message: '🗑️ Review deleted successfully!' });
      setTimeout(() => setNotification(null), 3000);
      setShowDeleteConfirm(false);
      setSelectedReview(null);
      await fetchReviews();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error deleting review:', error);
      setNotification({ type: 'error', message: '❌ Failed to delete review' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // ===== SEARCH & FILTER =====
  useEffect(() => {
    let filtered = reviews;
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(review =>
        review.productName?.toLowerCase().includes(term) ||
        review.customerName?.toLowerCase().includes(term) ||
        review.review?.toLowerCase().includes(term)
      );
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(review => review.status === statusFilter);
    }
    
    setFilteredReviews(filtered);
  }, [searchTerm, statusFilter, reviews]);

  // ===== RENDER STARS =====
  const renderStars = (rating) => {
    const fullStars = Math.floor(rating);
    let stars = '';
    for (let i = 0; i < fullStars; i++) stars += '⭐';
    const emptyStars = 5 - fullStars;
    for (let i = 0; i < emptyStars; i++) stars += '☆';
    return stars;
  };

  // ===== GET STATUS BADGE =====
  const getStatusBadge = (status) => {
    const colors = {
      'approved': { bg: '#e8f5e9', color: '#4CAF50', label: '✅ Approved' },
      'pending': { bg: '#fff3e0', color: '#FF9800', label: '⏳ Pending' },
      'rejected': { bg: '#ffebee', color: '#f44336', label: '❌ Rejected' }
    };
    const info = colors[status] || colors.pending;
    return (
      <span style={{
        padding: '3px 12px',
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
          <h2 style={{ color: '#4a1a2a' }}>Loading reviews...</h2>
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
            ⭐ Reviews & Ratings
          </h1>
          <p style={{
            color: '#5d3a4a',
            fontSize: '15px',
            marginTop: '2px'
          }}>
            {reviews.length} reviews in database
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => { fetchReviews(); fetchStats(); }}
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
          <div style={{ fontSize: '24px' }}>📝</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4a1a2a' }}>{stats.total}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Total Reviews</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>⭐</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#FF9800' }}>
            {stats.averageRating}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Avg Rating</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>✅</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4CAF50' }}>{stats.approved}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Approved</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>⏳</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#FF9800' }}>{stats.pending}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Pending</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>❌</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#f44336' }}>{stats.rejected}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Rejected</div>
        </div>
      </div>

      {/* ===== SEARCH & FILTERS ===== */}
      <div style={{
        backgroundColor: '#ffffff',
        padding: '15px 20px',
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
              placeholder="🔍 Search by product, customer, or review..."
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
              <option value="approved">✅ Approved</option>
              <option value="pending">⏳ Pending</option>
              <option value="rejected">❌ Rejected</option>
            </select>
          </div>
        </div>
        <div style={{
          fontSize: '14px',
          color: '#5d3a4a'
        }}>
          {filteredReviews.length} review{filteredReviews.length !== 1 ? 's' : ''} found
        </div>
      </div>

      {/* ===== REVIEWS LIST ===== */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '15px'
      }}>
        {filteredReviews.map((review) => (
          <div
            key={review._id || review.id}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              padding: '20px',
              border: '1px solid #fce4ec',
              boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
              transition: 'all 0.3s ease',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-3px)';
              e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.06)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.04)';
            }}
            onClick={() => {
              setSelectedReview(review);
              setShowDetailsModal(true);
            }}
          >
            <div style={{
              display: 'flex',
              gap: '15px',
              flexWrap: 'wrap',
              alignItems: 'flex-start'
            }}>
              {/* Product Image */}
              <div style={{
                width: '80px',
                height: '80px',
                borderRadius: '10px',
                overflow: 'hidden',
                flexShrink: 0,
                backgroundColor: '#fdf2f5',
                border: '1px solid #fce4ec'
              }}>
                <img
                  src={review.productImage || '/images/cakes/default.jpg'}
                  alt={review.productName}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://via.placeholder.com/80x80/fce4ec/d81b60?text=Cake';
                  }}
                />
              </div>

              {/* Review Content */}
              <div style={{
                flex: 1,
                minWidth: '200px'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  flexWrap: 'wrap',
                  gap: '8px'
                }}>
                  <div>
                    <h3 style={{
                      fontSize: '16px',
                      color: '#4a1a2a',
                      fontWeight: 'bold',
                      margin: 0
                    }}>
                      {review.productName}
                    </h3>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginTop: '2px'
                    }}>
                      <span style={{ fontSize: '16px' }}>{renderStars(review.rating || 0)}</span>
                      <span style={{
                        fontSize: '13px',
                        color: '#5d3a4a',
                        fontWeight: '600'
                      }}>
                        {review.rating || 0}.0
                      </span>
                      <span style={{
                        fontSize: '12px',
                        color: '#5d3a4a'
                      }}>
                        • {review.customerName}
                      </span>
                    </div>
                  </div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                  }}>
                    {getStatusBadge(review.status)}
                    <span style={{
                      fontSize: '12px',
                      color: '#5d3a4a'
                    }}>
                      {formatDate(review.createdAt || review.date)}
                    </span>
                  </div>
                </div>

                <p style={{
                  fontSize: '14px',
                  color: '#5d3a4a',
                  marginTop: '8px',
                  marginBottom: '8px',
                  lineHeight: '1.5',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden'
                }}>
                  {review.review}
                </p>

                <div style={{
                  display: 'flex',
                  gap: '12px',
                  flexWrap: 'wrap',
                  alignItems: 'center'
                }}>
                  <span style={{
                    fontSize: '12px',
                    color: '#5d3a4a',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    👍 {review.helpful || 0} helpful
                  </span>
                  {review.replies && review.replies.length > 0 && (
                    <span style={{
                      fontSize: '12px',
                      color: '#d81b60',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      💬 {review.replies.length} reply
                    </span>
                  )}
                </div>
              </div>

              {/* Quick Actions */}
              <div style={{
                display: 'flex',
                gap: '6px',
                flexWrap: 'wrap',
                alignItems: 'center',
                flexShrink: 0
              }}>
                {review.status === 'pending' && (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        approveReview(review._id || review.id);
                      }}
                      style={{
                        padding: '4px 12px',
                        backgroundColor: '#e8f5e9',
                        color: '#4CAF50',
                        border: 'none',
                        borderRadius: '12px',
                        fontSize: '11px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = '#4CAF50';
                        e.target.style.color = '#fff';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = '#e8f5e9';
                        e.target.style.color = '#4CAF50';
                      }}
                    >
                      ✅ Approve
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        rejectReview(review._id || review.id);
                      }}
                      style={{
                        padding: '4px 12px',
                        backgroundColor: '#ffebee',
                        color: '#f44336',
                        border: 'none',
                        borderRadius: '12px',
                        fontSize: '11px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = '#f44336';
                        e.target.style.color = '#fff';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = '#ffebee';
                        e.target.style.color = '#f44336';
                      }}
                    >
                      ❌ Reject
                    </button>
                  </>
                )}
                {review.status !== 'pending' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedReview(review);
                      setShowDeleteConfirm(true);
                    }}
                    style={{
                      padding: '4px 12px',
                      backgroundColor: 'transparent',
                      color: '#f44336',
                      border: '1px solid #f44336',
                      borderRadius: '12px',
                      fontSize: '11px',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = '#f44336';
                      e.target.style.color = '#fff';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = 'transparent';
                      e.target.style.color = '#f44336';
                    }}
                  >
                    🗑️ Delete
                  </button>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedReview(review);
                    setShowDetailsModal(true);
                  }}
                  style={{
                    padding: '4px 12px',
                    backgroundColor: 'transparent',
                    color: '#2196F3',
                    border: '1px solid #2196F3',
                    borderRadius: '12px',
                    fontSize: '11px',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = '#2196F3';
                    e.target.style.color = '#fff';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = 'transparent';
                    e.target.style.color = '#2196F3';
                  }}
                >
                  👁️ View
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredReviews.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '40px 20px',
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          border: '1px solid #fce4ec'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '10px' }}>🔍</div>
          <h3 style={{ color: '#4a1a2a' }}>No Reviews Found</h3>
          <p style={{ color: '#5d3a4a' }}>Try adjusting your search or filters.</p>
        </div>
      )}

      {/* ===== DETAILS MODAL ===== */}
      {showDetailsModal && selectedReview && (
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
            maxWidth: '550px',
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

            <div style={{ display: 'flex', gap: '15px', alignItems: 'center', marginBottom: '15px' }}>
              <img
                src={selectedReview.productImage || '/images/cakes/default.jpg'}
                alt={selectedReview.productName}
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '10px',
                  objectFit: 'cover',
                  border: '1px solid #fce4ec'
                }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://via.placeholder.com/60x60/fce4ec/d81b60?text=Cake';
                }}
              />
              <div>
                <h2 style={{
                  fontSize: '20px',
                  color: '#4a1a2a',
                  fontWeight: 'bold',
                  margin: 0
                }}>
                  {selectedReview.productName}
                </h2>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginTop: '2px'
                }}>
                  <span style={{ fontSize: '14px' }}>{renderStars(selectedReview.rating || 0)}</span>
                  <span style={{ fontSize: '13px', color: '#5d3a4a' }}>{selectedReview.rating || 0}.0</span>
                </div>
              </div>
              <div style={{ marginLeft: 'auto' }}>
                {getStatusBadge(selectedReview.status)}
              </div>
            </div>

            <div style={{
              display: 'grid',
              gap: '10px'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '6px 0',
                borderBottom: '1px solid #fce4ec'
              }}>
                <span style={{ color: '#5d3a4a' }}>Customer</span>
                <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{selectedReview.customerName}</span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '6px 0',
                borderBottom: '1px solid #fce4ec'
              }}>
                <span style={{ color: '#5d3a4a' }}>Email</span>
                <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{selectedReview.customerEmail}</span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '6px 0',
                borderBottom: '1px solid #fce4ec'
              }}>
                <span style={{ color: '#5d3a4a' }}>Date</span>
                <span style={{ fontWeight: '500', color: '#4a1a2a' }}>{formatDate(selectedReview.createdAt || selectedReview.date)}</span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '6px 0',
                borderBottom: '1px solid #fce4ec'
              }}>
                <span style={{ color: '#5d3a4a' }}>Helpful</span>
                <span style={{ fontWeight: '500', color: '#4a1a2a' }}>👍 {selectedReview.helpful || 0} people found this helpful</span>
              </div>
            </div>

            <div style={{
              marginTop: '15px',
              padding: '15px',
              backgroundColor: '#fdf2f5',
              borderRadius: '12px',
              border: '1px solid #fce4ec'
            }}>
              <div style={{ fontSize: '13px', color: '#5d3a4a', marginBottom: '5px' }}>Review</div>
              <p style={{ fontSize: '15px', color: '#4a1a2a', lineHeight: '1.6', margin: 0 }}>
                {selectedReview.review}
              </p>
            </div>

            {/* Replies */}
            {selectedReview.replies && selectedReview.replies.length > 0 && (
              <div style={{ marginTop: '15px' }}>
                <h4 style={{
                  fontSize: '14px',
                  color: '#4a1a2a',
                  fontWeight: 'bold',
                  marginBottom: '10px'
                }}>
                  💬 Replies ({selectedReview.replies.length})
                </h4>
                {selectedReview.replies.map((reply) => (
                  <div key={reply.id} style={{
                    padding: '10px 15px',
                    backgroundColor: '#fdf2f5',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    marginBottom: '8px'
                  }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '12px',
                      color: '#5d3a4a',
                      marginBottom: '4px'
                    }}>
                      <span style={{ fontWeight: '600', color: '#d81b60' }}>{reply.name}</span>
                      <span>{formatDate(reply.date)}</span>
                    </div>
                    <p style={{ fontSize: '14px', color: '#4a1a2a', margin: 0 }}>{reply.text}</p>
                  </div>
                ))}
              </div>
            )}

            <div style={{
              display: 'flex',
              gap: '10px',
              marginTop: '20px',
              flexWrap: 'wrap'
            }}>
              {selectedReview.status === 'pending' && (
                <>
                  <button
                    onClick={() => {
                      approveReview(selectedReview._id || selectedReview.id);
                      setShowDetailsModal(false);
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
                    ✅ Approve Review
                  </button>
                  <button
                    onClick={() => {
                      rejectReview(selectedReview._id || selectedReview.id);
                      setShowDetailsModal(false);
                    }}
                    style={{
                      flex: 1,
                      padding: '10px',
                      backgroundColor: '#f44336',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '12px',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: 'pointer'
                    }}
                  >
                    ❌ Reject Review
                  </button>
                </>
              )}
              <button
                onClick={() => {
                  setSelectedReview(selectedReview);
                  setShowDetailsModal(false);
                  setShowDeleteConfirm(true);
                }}
                style={{
                  flex: 1,
                  padding: '10px',
                  backgroundColor: '#ffebee',
                  color: '#c62828',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                🗑️ Delete Review
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== DELETE CONFIRM MODAL ===== */}
      {showDeleteConfirm && selectedReview && (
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
              Delete Review?
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#5d3a4a',
              marginBottom: '20px'
            }}>
              Are you sure you want to delete this review from <strong>{selectedReview.customerName}</strong>?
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
                onClick={() => deleteReview(selectedReview._id || selectedReview.id)}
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
    </div>
  );
}

export default AdminReviews;