import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function AdminCategories() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [notification, setNotification] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    totalProducts: 0
  });

  // ===== FORM STATE =====
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    icon: '📁',
    status: 'Active',
    items: []
  });

  // ===== FETCH CATEGORIES =====
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
      alert('🔒 Admin access only!');
      navigate('/dashboard');
      return;
    }
    fetchCategories();
    fetchStats();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await API.get('/admin/categories');
      setCategories(res.data);
    } catch (error) {
      console.error('❌ Error fetching categories:', error);
      setNotification({ type: 'error', message: '❌ Failed to load categories' });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await API.get('/admin/categories/stats/summary');
      setStats(res.data);
    } catch (error) {
      console.error('❌ Error fetching stats:', error);
    }
  };

  // ===== HANDLE FORM INPUT =====
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // ===== OPEN ADD MODAL =====
  const handleAddNew = () => {
    setEditingCategory(null);
    setFormData({
      name: '',
      description: '',
      icon: '📁',
      status: 'Active',
      items: []
    });
    setShowAddModal(true);
  };

  // ===== OPEN EDIT MODAL =====
  const handleEdit = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || '',
      icon: category.icon || '📁',
      status: category.status || 'Active',
      items: category.items || []
    });
    setShowAddModal(true);
  };

  // ===== SAVE CATEGORY =====
  const handleSave = async () => {
    if (!formData.name.trim()) {
      setNotification({ type: 'error', message: '❌ Category name is required!' });
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    try {
      if (editingCategory) {
        // Update existing category
        const res = await API.put(`/admin/categories/${editingCategory._id}`, formData);
        setNotification({ type: 'success', message: `✅ "${res.data.name}" updated successfully!` });
      } else {
        // Create new category
        const res = await API.post('/admin/categories', formData);
        setNotification({ type: 'success', message: `✅ "${res.data.name}" added successfully!` });
      }
      
      setTimeout(() => setNotification(null), 3000);
      setShowAddModal(false);
      setEditingCategory(null);
      setFormData({ name: '', description: '', icon: '📁', status: 'Active', items: [] });
      
      await fetchCategories();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error saving category:', error);
      setNotification({ 
        type: 'error', 
        message: error.response?.data?.message || '❌ Failed to save category' 
      });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // ===== DELETE CATEGORY =====
  const deleteCategory = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete category "${name}" and all its items?`)) return;
    
    try {
      await API.delete(`/admin/categories/${id}`);
      setNotification({ type: 'success', message: `🗑️ "${name}" deleted successfully!` });
      setTimeout(() => setNotification(null), 3000);
      await fetchCategories();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error deleting category:', error);
      setNotification({ type: 'error', message: '❌ Failed to delete category' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // ===== TOGGLE STATUS =====
  const toggleStatus = async (id) => {
    const category = categories.find(c => c._id === id);
    if (!category) return;

    const newStatus = category.status === 'Active' ? 'Inactive' : 'Active';
    
    try {
      await API.put(`/admin/categories/${id}`, { ...category, status: newStatus });
      setNotification({ type: 'success', message: `📌 "${category.name}" is now ${newStatus}` });
      setTimeout(() => setNotification(null), 3000);
      await fetchCategories();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error toggling status:', error);
      setNotification({ type: 'error', message: '❌ Failed to update status' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // ===== FILTERS =====
  const filteredCategories = categories.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // ===== ICON OPTIONS =====
  const iconOptions = ['📁', '🎂', '🧁', '🍫', '🍪', '🍰', '🍩', '🎁', '🥐', '🍪', '🧇', '🍮'];

  // ===== LOADING =====
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: '#fdf2f5'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px' }}>⏳</div>
          <h2 style={{ color: '#4a1a2a' }}>Loading Categories...</h2>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      maxWidth: '1400px',
      margin: '0 auto',
      padding: '30px 20px',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fdf6f0 0%, #f8e8d8 100%)'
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

      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '15px',
        marginBottom: '25px'
      }}>
        <div>
          <h1 style={{ fontSize: '32px', color: '#3E1F0B', fontWeight: 'bold' }}>
            📁 Categories
          </h1>
          <p style={{ color: '#8A6D5A', fontSize: '15px' }}>
            {categories.length} categories in database
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={handleAddNew}
            style={{
              padding: '10px 25px',
              backgroundColor: '#6B2E2E',
              color: '#fff',
              border: 'none',
              borderRadius: '25px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#4a2018'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#6B2E2E'}
          >
            ➕ Add Category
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

      {/* Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '15px',
        marginBottom: '25px'
      }}>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          borderLeft: '4px solid #d81b60'
        }}>
          <div style={{ fontSize: '12px', color: '#8A6D5A' }}>Total Categories</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#3E1F0B' }}>{stats.total}</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          borderLeft: '4px solid #4CAF50'
        }}>
          <div style={{ fontSize: '12px', color: '#8A6D5A' }}>Active Categories</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#4CAF50' }}>{stats.active}</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          borderLeft: '4px solid #f44336'
        }}>
          <div style={{ fontSize: '12px', color: '#8A6D5A' }}>Inactive Categories</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#f44336' }}>{stats.inactive}</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          borderLeft: '4px solid #FF9800'
        }}>
          <div style={{ fontSize: '12px', color: '#8A6D5A' }}>Total Products</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#FF9800' }}>{stats.totalProducts}</div>
        </div>
      </div>

      {/* Filters */}
      <div style={{
        backgroundColor: '#ffffff',
        padding: '15px 20px',
        borderRadius: '12px',
        border: '1px solid #fce4ec',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '15px',
        alignItems: 'center',
        marginBottom: '20px'
      }}>
        <input
          type="text"
          placeholder="Search categories..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            flex: 1,
            minWidth: '200px',
            padding: '10px 15px',
            borderRadius: '10px',
            border: '1px solid #e0d6ce',
            fontSize: '14px',
            backgroundColor: '#faf8f6',
            outline: 'none'
          }}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{
            padding: '10px 15px',
            borderRadius: '10px',
            border: '1px solid #e0d6ce',
            fontSize: '14px',
            backgroundColor: '#faf8f6',
            cursor: 'pointer'
          }}
        >
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
        <span style={{ fontSize: '14px', color: '#8A6D5A', marginLeft: 'auto' }}>
          Showing {filteredCategories.length} of {categories.length}
        </span>
      </div>

      {/* Categories Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: '20px'
      }}>
        {filteredCategories.map((category) => (
          <div key={category._id} style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            padding: '20px',
            border: '1px solid #fce4ec',
            boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,0,0,0.08)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.04)';
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start'
            }}>
              <div>
                <h3 style={{
                  fontSize: '18px',
                  color: '#3E1F0B',
                  fontWeight: 'bold'
                }}>
                  {category.icon || '📁'} {category.name}
                </h3>
                <p style={{
                  fontSize: '13px',
                  color: '#8A6D5A',
                  marginTop: '4px'
                }}>
                  {category.description || 'No description'}
                </p>
              </div>
              <span style={{
                padding: '3px 12px',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: '600',
                color: '#fff',
                backgroundColor: category.status === 'Active' ? '#4CAF50' : '#f44336'
              }}>
                {category.status}
              </span>
            </div>

            <div style={{
              display: 'flex',
              gap: '15px',
              marginTop: '12px',
              paddingTop: '12px',
              borderTop: '1px solid #fce4ec'
            }}>
              <div>
                <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#3E1F0B' }}>
                  {category.productCount || 0}
                </div>
                <div style={{ fontSize: '11px', color: '#8A6D5A' }}>Products</div>
              </div>
              <div>
                <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#3E1F0B' }}>
                  {category.items?.length || 0}
                </div>
                <div style={{ fontSize: '11px', color: '#8A6D5A' }}>Items</div>
              </div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#3E1F0B' }}>
                  {category.createdAt ? new Date(category.createdAt).toLocaleDateString() : 'N/A'}
                </div>
                <div style={{ fontSize: '11px', color: '#8A6D5A' }}>Added</div>
              </div>
            </div>

            {/* Actions */}
            <div style={{
              display: 'flex',
              gap: '8px',
              marginTop: '12px',
              paddingTop: '12px',
              borderTop: '1px solid #fce4ec',
              justifyContent: 'flex-end'
            }}>
              <button
                onClick={() => toggleStatus(category._id)}
                style={{
                  padding: '4px 12px',
                  backgroundColor: category.status === 'Active' ? '#fff3e0' : '#e8f5e9',
                  color: category.status === 'Active' ? '#e65100' : '#2e7d32',
                  border: 'none',
                  borderRadius: '15px',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                {category.status === 'Active' ? '🔴 Deactivate' : '🟢 Activate'}
              </button>
              <button
                onClick={() => handleEdit(category)}
                style={{
                  padding: '4px 12px',
                  backgroundColor: '#e3f2fd',
                  color: '#1976d2',
                  border: 'none',
                  borderRadius: '15px',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                ✏️ Edit
              </button>
              <button
                onClick={() => deleteCategory(category._id, category.name)}
                style={{
                  padding: '4px 12px',
                  backgroundColor: '#ffebee',
                  color: '#c62828',
                  border: 'none',
                  borderRadius: '15px',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                🗑️ Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredCategories.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '40px',
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          border: '1px solid #fce4ec'
        }}>
          <div style={{ fontSize: '40px' }}>📭</div>
          <h3 style={{ color: '#3E1F0B' }}>No Categories Found</h3>
          <p style={{ color: '#8A6D5A' }}>Try adjusting your filters or add a new category.</p>
        </div>
      )}

      {/* ===== ADD/EDIT CATEGORY MODAL ===== */}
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
          padding: '20px'
        }} onClick={() => setShowAddModal(false)}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            maxWidth: '550px',
            width: '100%',
            padding: '30px',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <h2 style={{ fontSize: '24px', color: '#3E1F0B', fontWeight: 'bold' }}>
                {editingCategory ? '✏️ Edit Category' : '➕ Add New Category'}
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#8A6D5A'
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'grid', gap: '15px' }}>
              {/* Name */}
              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#3E1F0B',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  Category Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter category name..."
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #e0d6ce',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                />
              </div>

              {/* Icon */}
              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#3E1F0B',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  Icon
                </label>
                <div style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '8px',
                  padding: '10px',
                  backgroundColor: '#fdf2f5',
                  borderRadius: '10px',
                  border: '1px solid #fce4ec'
                }}>
                  {iconOptions.map((icon) => (
                    <button
                      key={icon}
                      onClick={() => setFormData({ ...formData, icon })}
                      style={{
                        fontSize: '28px',
                        padding: '4px 10px',
                        border: formData.icon === icon ? '2px solid #d81b60' : '2px solid transparent',
                        borderRadius: '8px',
                        backgroundColor: formData.icon === icon ? '#fce4ec' : 'transparent',
                        cursor: 'pointer'
                      }}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#3E1F0B',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Enter category description..."
                  rows="3"
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #e0d6ce',
                    fontSize: '14px',
                    resize: 'vertical',
                    outline: 'none'
                  }}
                />
              </div>

              {/* Status */}
              <div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#3E1F0B',
                  display: 'block',
                  marginBottom: '5px'
                }}>
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #e0d6ce',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: '#ffffff'
                  }}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              {/* Buttons */}
              <div style={{
                display: 'flex',
                gap: '10px',
                marginTop: '10px'
              }}>
                <button
                  onClick={() => setShowAddModal(false)}
                  style={{
                    flex: 1,
                    padding: '12px',
                    backgroundColor: '#f5f5f5',
                    color: '#4a1a2a',
                    border: 'none',
                    borderRadius: '10px',
                    fontSize: '15px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  style={{
                    flex: 2,
                    padding: '12px',
                    backgroundColor: '#6B2E2E',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '10px',
                    fontSize: '15px',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#4a2018'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = '#6B2E2E'}
                >
                  {editingCategory ? '💾 Update Category' : '➕ Add Category'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminCategories;