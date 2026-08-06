import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function AdminInventory() {
  const navigate = useNavigate();

  // ===== STATE =====
  const [loading, setLoading] = useState(true);
  const [inventory, setInventory] = useState([]);
  const [filteredInventory, setFilteredInventory] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [notification, setNotification] = useState(null);
  const [showStockModal, setShowStockModal] = useState(false);
  const [stockAction, setStockAction] = useState('add');
  const [stockQuantity, setStockQuantity] = useState(1);
  const [stats, setStats] = useState({
    total: 0,
    lowStock: 0,
    outOfStock: 0,
    categories: 0
  });

  // ===== CATEGORIES =====
  const categories = ['All', 'Raw Materials', 'Packaging', 'Finished Goods', 'Baking Supplies', 'Decorations', 'Dairy', 'Fruits', 'Flours'];

  // ===== FORM STATE =====
  const [formData, setFormData] = useState({
    name: '',
    category: 'Raw Materials',
    quantity: 0,
    unit: 'kg',
    reorderLevel: 10,
    supplier: '',
    cost: 0,
    location: ''
  });

  // ===== UNITS =====
  const units = ['kg', 'g', 'lb', 'oz', 'L', 'mL', 'pcs', 'boxes', 'bags', 'cups', 'tbsp', 'tsp'];

  // ===== CHECK ADMIN ACCESS =====
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user || user.role !== 'admin') {
      alert('🔒 Admin access only!');
      navigate('/dashboard');
      return;
    }
    fetchInventory();
    fetchStats();
  }, []);

  // ===== FETCH INVENTORY =====
  const fetchInventory = async () => {
    try {
      setLoading(true);
      const res = await API.get('/admin/inventory');
      console.log('📦 Inventory response:', res.data);
      
      let inventoryData = [];
      if (res.data && res.data.data) {
        inventoryData = res.data.data;
      } else if (Array.isArray(res.data)) {
        inventoryData = res.data;
      }
      
      setInventory(inventoryData);
      setFilteredInventory(inventoryData);
    } catch (error) {
      console.error('❌ Error fetching inventory:', error);
      setNotification({ type: 'error', message: '❌ Failed to load inventory' });
      setTimeout(() => setNotification(null), 3000);
      setInventory([]);
      setFilteredInventory([]);
    } finally {
      setLoading(false);
    }
  };

  // ===== FETCH STATS =====
  const fetchStats = async () => {
    try {
      const res = await API.get('/admin/inventory/stats');
      console.log('📊 Stats response:', res.data);
      
      let statsData = res.data;
      if (res.data && res.data.data) {
        statsData = res.data.data;
      }
      
      // Calculate from inventory if API fails
      const total = inventory.length;
      const outOfStock = inventory.filter(item => item.status === 'outOfStock' || item.quantity <= 0).length;
      const lowStock = inventory.filter(item => item.status === 'lowStock' || (item.quantity > 0 && item.quantity <= (item.reorderLevel || 10))).length;
      const categories = new Set(inventory.map(item => item.category).filter(Boolean)).size;
      
      setStats({
        total: statsData.total || total,
        lowStock: statsData.lowStock || lowStock,
        outOfStock: statsData.outOfStock || outOfStock,
        categories: statsData.categories || categories
      });
    } catch (error) {
      console.error('❌ Error fetching stats:', error);
      // Set default stats from inventory
      const total = inventory.length;
      const outOfStock = inventory.filter(item => item.status === 'outOfStock' || item.quantity <= 0).length;
      const lowStock = inventory.filter(item => item.status === 'lowStock' || (item.quantity > 0 && item.quantity <= 10)).length;
      const categories = new Set(inventory.map(item => item.category).filter(Boolean)).size;
      
      setStats({ total, lowStock, outOfStock, categories });
    }
  };

  // ===== CREATE ITEM =====
  const createItem = async (data) => {
    try {
      const res = await API.post('/admin/inventory', data);
      setNotification({ type: 'success', message: `✅ "${res.data.name}" added to inventory!` });
      setTimeout(() => setNotification(null), 3000);
      await fetchInventory();
      await fetchStats();
      return true;
    } catch (error) {
      console.error('❌ Error creating item:', error);
      setNotification({ type: 'error', message: error.response?.data?.message || '❌ Failed to add item' });
      setTimeout(() => setNotification(null), 3000);
      return false;
    }
  };

  // ===== UPDATE ITEM =====
  const updateItem = async (id, data) => {
    try {
      const res = await API.put(`/admin/inventory/${id}`, data);
      setNotification({ type: 'success', message: `✅ "${res.data.name}" updated successfully!` });
      setTimeout(() => setNotification(null), 3000);
      await fetchInventory();
      await fetchStats();
      return true;
    } catch (error) {
      console.error('❌ Error updating item:', error);
      setNotification({ type: 'error', message: '❌ Failed to update item' });
      setTimeout(() => setNotification(null), 3000);
      return false;
    }
  };

  // ===== UPDATE STOCK =====
  const updateStock = async (id, action, quantity) => {
    try {
      const res = await API.put(`/admin/inventory/${id}/stock`, { action, quantity });
      setNotification({ type: 'success', message: `✅ Stock ${action}ed successfully!` });
      setTimeout(() => setNotification(null), 3000);
      await fetchInventory();
      await fetchStats();
      return true;
    } catch (error) {
      console.error('❌ Error updating stock:', error);
      setNotification({ type: 'error', message: '❌ Failed to update stock' });
      setTimeout(() => setNotification(null), 3000);
      return false;
    }
  };

  // ===== DELETE ITEM =====
  const deleteItem = async (id, name) => {
    if (!window.confirm(`⚠️ Are you sure you want to delete "${name}"?`)) return;
    
    try {
      await API.delete(`/admin/inventory/${id}`);
      setNotification({ type: 'success', message: `🗑️ "${name}" deleted successfully!` });
      setTimeout(() => setNotification(null), 3000);
      await fetchInventory();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error deleting item:', error);
      setNotification({ type: 'error', message: '❌ Failed to delete item' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // ===== SEARCH & FILTER =====
  useEffect(() => {
    let filtered = inventory;
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(item =>
        item.name?.toLowerCase().includes(term) ||
        item.category?.toLowerCase().includes(term) ||
        item.supplier?.toLowerCase().includes(term)
      );
    }
    
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(item => item.category === categoryFilter);
    }
    
    setFilteredInventory(filtered);
  }, [searchTerm, categoryFilter, inventory]);

  // ===== HANDLE FORM CHANGE =====
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // ===== RESET FORM =====
  const resetForm = () => {
    setFormData({
      name: '',
      category: 'Raw Materials',
      quantity: 0,
      unit: 'kg',
      reorderLevel: 10,
      supplier: '',
      cost: 0,
      location: ''
    });
  };

  // ===== ADD ITEM =====
  const handleAddItem = async () => {
    if (!formData.name || !formData.category || formData.quantity === undefined) {
      setNotification({ type: 'error', message: '⚠️ Please fill in all required fields!' });
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    const success = await createItem(formData);
    if (success) {
      setShowAddModal(false);
      resetForm();
    }
  };

  // ===== EDIT ITEM =====
  const editItem = (item) => {
    setEditingItem({ ...item });
    setShowEditModal(true);
  };

  // ===== SAVE EDIT =====
  const saveItemEdit = async () => {
    const success = await updateItem(editingItem._id, editingItem);
    if (success) {
      setShowEditModal(false);
      setEditingItem(null);
    }
  };

  // ===== STOCK UPDATE =====
  const openStockModal = (item, action) => {
    setSelectedItem(item);
    setStockAction(action);
    setStockQuantity(1);
    setShowStockModal(true);
  };

  // ===== CONFIRM STOCK UPDATE =====
  const confirmStockUpdate = async () => {
    if (!selectedItem) return;
    const success = await updateStock(selectedItem._id, stockAction, parseFloat(stockQuantity));
    if (success) {
      setShowStockModal(false);
      setSelectedItem(null);
      setStockQuantity(1);
    }
  };

  // ===== GET STATUS COLOR =====
  const getStatusColor = (status) => {
    if (status === 'inStock') return '#4CAF50';
    if (status === 'lowStock') return '#FF9800';
    if (status === 'outOfStock') return '#f44336';
    return '#9E9E9E';
  };

  // ===== GET STATUS LABEL =====
  const getStatusLabel = (status) => {
    if (status === 'inStock') return 'In Stock';
    if (status === 'lowStock') return '⚠️ Low Stock';
    if (status === 'outOfStock') return '❌ Out of Stock';
    return status || 'Unknown';
  };

  // ===== GET STATUS BADGE =====
  const getStatusBadge = (status) => {
    const color = getStatusColor(status);
    return (
      <span style={{
        padding: '2px 12px',
        borderRadius: '12px',
        fontSize: '11px',
        fontWeight: '600',
        backgroundColor: color + '20',
        color: color,
        border: '1px solid ' + color
      }}>
        {getStatusLabel(status)}
      </span>
    );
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
          <h2 style={{ color: '#4a1a2a' }}>Loading inventory...</h2>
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
            📦 Inventory Management
          </h1>
          <p style={{
            color: '#5d3a4a',
            fontSize: '15px',
            marginTop: '2px'
          }}>
            {inventory.length} items in inventory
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
              cursor: 'pointer'
            }}
          >
            ➕ Add Item
          </button>
          <button
            onClick={() => { fetchInventory(); fetchStats(); }}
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
          <div style={{ fontSize: '24px' }}>📦</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4a1a2a' }}>{stats.total}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Total Items</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>⚠️</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#FF9800' }}>{stats.lowStock}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Low Stock</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>🚫</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#f44336' }}>{stats.outOfStock}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Out of Stock</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px' }}>📁</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#d81b60' }}>{stats.categories}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Categories</div>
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
              placeholder="🔍 Search by name, category or supplier..."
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
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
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
              {categories.map((cat) => (
                <option key={cat} value={cat === 'All' ? 'all' : cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>
        <div style={{
          fontSize: '14px',
          color: '#5d3a4a'
        }}>
          {filteredInventory.length} item{filteredInventory.length !== 1 ? 's' : ''} found
        </div>
      </div>

      {/* ===== INVENTORY TABLE ===== */}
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
                <th style={{ padding: '12px 16px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Item Name</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Category</th>
                <th style={{ padding: '12px 16px', textAlign: 'center', color: '#4a1a2a', fontWeight: '600' }}>Quantity</th>
                <th style={{ padding: '12px 16px', textAlign: 'center', color: '#4a1a2a', fontWeight: '600' }}>Status</th>
                <th style={{ padding: '12px 16px', textAlign: 'center', color: '#4a1a2a', fontWeight: '600' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInventory.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{
                    padding: '40px 20px',
                    textAlign: 'center',
                    color: '#5d3a4a'
                  }}>
                    <div style={{ fontSize: '48px', marginBottom: '10px' }}>🔍</div>
                    <p>No inventory items found matching your search.</p>
                  </td>
                </tr>
              ) : (
                filteredInventory.map((item, index) => {
                  const isLowStock = item.status === 'lowStock' || item.status === 'outOfStock';
                  const isOutOfStock = item.status === 'outOfStock';
                  
                  return (
                    <tr
                      key={item._id || index}
                      style={{
                        borderBottom: index < filteredInventory.length - 1 ? '1px solid #fce4ec' : 'none',
                        transition: 'all 0.3s ease',
                        backgroundColor: isOutOfStock ? '#ffebee' : isLowStock ? '#fff3e0' : 'transparent'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#fdf2f5';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = isOutOfStock ? '#ffebee' : isLowStock ? '#fff3e0' : 'transparent';
                      }}
                    >
                      <td style={{
                        padding: '12px 16px',
                        fontWeight: '500',
                        color: '#4a1a2a'
                      }}>
                        {item.name}
                      </td>
                      <td style={{
                        padding: '12px 16px',
                        color: '#5d3a4a'
                      }}>
                        <span style={{
                          padding: '2px 10px',
                          borderRadius: '10px',
                          fontSize: '11px',
                          backgroundColor: '#fdf2f5',
                          border: '1px solid #fce4ec'
                        }}>
                          {item.category}
                        </span>
                      </td>
                      <td style={{
                        padding: '12px 16px',
                        textAlign: 'center',
                        fontWeight: 'bold',
                        color: isOutOfStock ? '#f44336' : isLowStock ? '#FF9800' : '#4a1a2a'
                      }}>
                        {item.quantity} {item.unit}
                      </td>
                      <td style={{
                        padding: '12px 16px',
                        textAlign: 'center'
                      }}>
                        {getStatusBadge(item.status)}
                      </td>
                      <td style={{
                        padding: '12px 16px',
                        textAlign: 'center'
                      }}>
                        <div style={{
                          display: 'flex',
                          gap: '4px',
                          justifyContent: 'center',
                          flexWrap: 'wrap'
                        }}>
                          <button
                            onClick={() => openStockModal(item, 'add')}
                            style={{
                              padding: '3px 8px',
                              backgroundColor: '#4CAF50',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '10px',
                              fontSize: '10px',
                              cursor: 'pointer'
                            }}
                          >
                            ➕ Add
                          </button>
                          <button
                            onClick={() => openStockModal(item, 'remove')}
                            style={{
                              padding: '3px 8px',
                              backgroundColor: '#FF9800',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '10px',
                              fontSize: '10px',
                              cursor: 'pointer'
                            }}
                          >
                            ➖ Remove
                          </button>
                          <button
                            onClick={() => editItem(item)}
                            style={{
                              padding: '3px 8px',
                              backgroundColor: 'transparent',
                              color: '#2196F3',
                              border: '1px solid #2196F3',
                              borderRadius: '10px',
                              fontSize: '10px',
                              cursor: 'pointer'
                            }}
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => {
                              setSelectedItem(item);
                              setShowDeleteConfirm(true);
                            }}
                            style={{
                              padding: '3px 8px',
                              backgroundColor: 'transparent',
                              color: '#f44336',
                              border: '1px solid #f44336',
                              borderRadius: '10px',
                              fontSize: '10px',
                              cursor: 'pointer'
                            }}
                          >
                            🗑️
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
      </div>

      {/* ===== ADD ITEM MODAL ===== */}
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

            <h2 style={{ fontSize: '24px', color: '#4a1a2a', fontWeight: 'bold', marginBottom: '5px' }}>
              ➕ Add Inventory Item
            </h2>
            <p style={{ fontSize: '14px', color: '#5d3a4a', marginBottom: '20px' }}>
              Add a new item to your inventory
            </p>

            <div style={{ display: 'grid', gap: '15px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#4a1a2a', marginBottom: '4px' }}>
                  Item Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleFormChange}
                  placeholder="Enter item name"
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
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#4a1a2a', marginBottom: '4px' }}>
                  Category *
                </label>
                <select
                  name="category"
                  value={formData.category}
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
                  {categories.map((cat) => {
                    if (cat === 'All') return null;
                    return <option key={cat} value={cat}>{cat}</option>;
                  })}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#4a1a2a', marginBottom: '4px' }}>
                    Quantity *
                  </label>
                  <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleFormChange}
                    placeholder="0"
                    min="0"
                    step="0.5"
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
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#4a1a2a', marginBottom: '4px' }}>
                    Unit *
                  </label>
                  <select
                    name="unit"
                    value={formData.unit}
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
                    {units.map((unit) => (
                      <option key={unit} value={unit}>{unit}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#4a1a2a', marginBottom: '4px' }}>
                  Reorder Level *
                </label>
                <input
                  type="number"
                  name="reorderLevel"
                  value={formData.reorderLevel}
                  onChange={handleFormChange}
                  placeholder="10"
                  min="0"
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
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#4a1a2a', marginBottom: '4px' }}>
                  Supplier (Optional)
                </label>
                <input
                  type="text"
                  name="supplier"
                  value={formData.supplier}
                  onChange={handleFormChange}
                  placeholder="Enter supplier name"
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

              <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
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
                  onClick={handleAddItem}
                  style={{
                    padding: '12px 30px',
                    backgroundColor: '#d81b60',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    flex: 2
                  }}
                >
                  ➕ Add Item
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== EDIT ITEM MODAL ===== */}
      {showEditModal && editingItem && (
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

            <h2 style={{ fontSize: '24px', color: '#4a1a2a', fontWeight: 'bold', marginBottom: '5px' }}>
              ✏️ Edit Inventory Item
            </h2>
            <p style={{ fontSize: '14px', color: '#5d3a4a', marginBottom: '20px' }}>
              Update inventory item details
            </p>

            <div style={{ display: 'grid', gap: '15px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#4a1a2a', marginBottom: '4px' }}>
                  Item Name *
                </label>
                <input
                  type="text"
                  value={editingItem.name || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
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
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#4a1a2a', marginBottom: '4px' }}>
                  Category *
                </label>
                <select
                  value={editingItem.category || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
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
                  {categories.map((cat) => {
                    if (cat === 'All') return null;
                    return <option key={cat} value={cat}>{cat}</option>;
                  })}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#4a1a2a', marginBottom: '4px' }}>
                    Quantity *
                  </label>
                  <input
                    type="number"
                    value={editingItem.quantity || 0}
                    onChange={(e) => setEditingItem({ ...editingItem, quantity: parseFloat(e.target.value) || 0 })}
                    min="0"
                    step="0.5"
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
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#4a1a2a', marginBottom: '4px' }}>
                    Unit *
                  </label>
                  <select
                    value={editingItem.unit || 'kg'}
                    onChange={(e) => setEditingItem({ ...editingItem, unit: e.target.value })}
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
                    {units.map((unit) => (
                      <option key={unit} value={unit}>{unit}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#4a1a2a', marginBottom: '4px' }}>
                  Reorder Level *
                </label>
                <input
                  type="number"
                  value={editingItem.reorderLevel || 10}
                  onChange={(e) => setEditingItem({ ...editingItem, reorderLevel: parseFloat(e.target.value) || 0 })}
                  min="0"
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
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#4a1a2a', marginBottom: '4px' }}>
                  Supplier (Optional)
                </label>
                <input
                  type="text"
                  value={editingItem.supplier || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, supplier: e.target.value })}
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

              <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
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
                  onClick={saveItemEdit}
                  style={{
                    padding: '12px 30px',
                    backgroundColor: '#d81b60',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    flex: 2
                  }}
                >
                  💾 Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== STOCK UPDATE MODAL ===== */}
      {showStockModal && selectedItem && (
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
        onClick={() => setShowStockModal(false)}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            maxWidth: '400px',
            width: '100%',
            padding: '35px',
            textAlign: 'center',
            position: 'relative',
            boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
          }}
          onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setShowStockModal(false)}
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

            <div style={{ fontSize: '48px', marginBottom: '10px' }}>
              {stockAction === 'add' ? '➕' : '➖'}
            </div>
            <h2 style={{ fontSize: '22px', color: '#4a1a2a', fontWeight: 'bold', marginBottom: '5px' }}>
              {stockAction === 'add' ? 'Add' : 'Remove'} Stock
            </h2>
            <p style={{ fontSize: '14px', color: '#5d3a4a', marginBottom: '15px' }}>
              {stockAction === 'add' ? 'Add' : 'Remove'} quantity for <strong>{selectedItem.name}</strong>
              <br />
              Current stock: <strong>{selectedItem.quantity} {selectedItem.unit}</strong>
            </p>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#4a1a2a', marginBottom: '8px' }}>
                Quantity ({selectedItem.unit})
              </label>
              <input
                type="number"
                value={stockQuantity}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  if (val >= 0) setStockQuantity(val);
                }}
                min="0"
                step="0.5"
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: '1px solid #fce4ec',
                  fontSize: '16px',
                  backgroundColor: '#fdf2f5',
                  outline: 'none',
                  color: '#4a1a2a',
                  boxSizing: 'border-box',
                  textAlign: 'center'
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
              <button
                onClick={() => setShowStockModal(false)}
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
                onClick={confirmStockUpdate}
                style={{
                  padding: '12px 30px',
                  backgroundColor: stockAction === 'add' ? '#4CAF50' : '#FF9800',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  flex: 1
                }}
              >
                {stockAction === 'add' ? '➕ Add' : '➖ Remove'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== DELETE CONFIRM MODAL ===== */}
      {showDeleteConfirm && selectedItem && (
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
            position: 'relative',
            boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
          }}
          onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setShowDeleteConfirm(false)}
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

            <div style={{ fontSize: '48px', marginBottom: '10px' }}>🗑️</div>
            <h2 style={{ fontSize: '22px', color: '#4a1a2a', fontWeight: 'bold', marginBottom: '8px' }}>
              Delete Item?
            </h2>
            <p style={{ fontSize: '14px', color: '#5d3a4a', marginBottom: '20px' }}>
              Are you sure you want to delete <strong>{selectedItem.name}</strong>?
              <br />
              This action cannot be undone!
            </p>
            <div style={{ display: 'flex', gap: '12px' }}>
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
                onClick={() => deleteItem(selectedItem._id, selectedItem.name)}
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

export default AdminInventory;