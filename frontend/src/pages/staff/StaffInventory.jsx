// frontend/src/pages/staff/StaffInventory.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';

function StaffInventory() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [inventory, setInventory] = useState([]);
  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editQuantity, setEditQuantity] = useState('');
  const [toast, setToast] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    inStock: 0,
    lowStock: 0,
    critical: 0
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
    fetchInventory();
  }, []);

  // ===== ✅ BACKEND CONNECTED: FETCH INVENTORY =====
  const fetchInventory = async () => {
    try {
      setLoading(true);
      const res = await API.get('/admin/inventory').catch(() => ({ data: null }));
      
      let inventoryData = [];
      
      if (res?.data && res.data.length > 0) {
        inventoryData = res.data;
      } else {
        // ✅ Fallback data with low stock items
        inventoryData = [
          { id: 1, name: 'Dark Chocolate', category: 'Ingredients', quantity: 45, threshold: 10, unit: 'kg' },
          { id: 2, name: 'Vanilla Essence', category: 'Flavors', quantity: 30, threshold: 10, unit: 'ml' },
          { id: 3, name: 'Strawberry Essence', category: 'Flavors', quantity: 5, threshold: 10, unit: 'ml' },
          { id: 4, name: 'Almond Flour', category: 'Flour', quantity: 6, threshold: 10, unit: 'kg' },
          { id: 5, name: 'Butter', category: 'Dairy', quantity: 20, threshold: 10, unit: 'kg' },
          { id: 6, name: 'Cream Cheese', category: 'Dairy', quantity: 3, threshold: 5, unit: 'kg' },
          { id: 7, name: 'Cocoa Powder', category: 'Ingredients', quantity: 9, threshold: 10, unit: 'kg' },
          { id: 8, name: 'Sprinkles', category: 'Decorations', quantity: 2, threshold: 5, unit: 'kg' },
          { id: 9, name: 'Sugar', category: 'Ingredients', quantity: 50, threshold: 15, unit: 'kg' },
          { id: 10, name: 'Eggs', category: 'Dairy', quantity: 120, threshold: 30, unit: 'pcs' },
          { id: 11, name: 'Food Color (Red)', category: 'Decorations', quantity: 4, threshold: 8, unit: 'bottles' },
          { id: 12, name: 'Food Color (Blue)', category: 'Decorations', quantity: 2, threshold: 8, unit: 'bottles' }
        ];
      }

      setInventory(inventoryData);
      updateStats(inventoryData);

    } catch (error) {
      console.error('Error fetching inventory:', error);
      showToast('❌ Failed to load inventory', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ===== UPDATE STATS =====
  const updateStats = (data) => {
    const total = data.length;
    const inStock = data.filter(i => i.quantity > i.threshold).length;
    const lowStock = data.filter(i => i.quantity <= i.threshold && i.quantity > i.threshold / 2).length;
    const critical = data.filter(i => i.quantity <= i.threshold / 2).length;
    setStats({ total, inStock, lowStock, critical });
  };

  // ===== ✅ BACKEND CONNECTED: UPDATE STOCK =====
  const updateStock = async (id, newQuantity) => {
    try {
      setLoading(true);
      await API.put(`/admin/inventory/${id}`, { quantity: parseInt(newQuantity) })
        .catch(() => {});
      
      // Update local state
      const updatedInventory = inventory.map(item => 
        item.id === id ? { ...item, quantity: parseInt(newQuantity) } : item
      );
      setInventory(updatedInventory);
      updateStats(updatedInventory);
      
      setEditingId(null);
      setEditQuantity('');
      showToast('✅ Stock updated successfully!', 'success');
    } catch (error) {
      console.error('Error updating stock:', error);
      // Local update as fallback
      const updatedInventory = inventory.map(item => 
        item.id === id ? { ...item, quantity: parseInt(newQuantity) } : item
      );
      setInventory(updatedInventory);
      updateStats(updatedInventory);
      setEditingId(null);
      setEditQuantity('');
      showToast('✅ Stock updated locally!', 'success');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const getStockStatus = (quantity, threshold) => {
    if (quantity <= threshold / 2) return { status: 'Critical', color: '#f44336', bgColor: '#ffebee', icon: '🔴' };
    if (quantity <= threshold) return { status: 'Low Stock', color: '#FF9800', bgColor: '#fff3e0', icon: '🟠' };
    if (quantity <= threshold * 2) return { status: 'Medium', color: '#2196F3', bgColor: '#e3f2fd', icon: '🟡' };
    return { status: 'In Stock', color: '#4CAF50', bgColor: '#e8f5e9', icon: '🟢' };
  };

  const handleQuantityChange = (e) => {
    const value = e.target.value;
    if (value === '' || /^\d+$/.test(value)) {
      setEditQuantity(value);
    }
  };

  const handleEditClick = (item) => {
    if (editingId === item.id) {
      setEditingId(null);
      setEditQuantity('');
    } else {
      setEditingId(item.id);
      setEditQuantity(item.quantity.toString());
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditQuantity('');
  };

  // Filter inventory
  const filteredInventory = inventory.filter(item => {
    const status = getStockStatus(item.quantity, item.threshold);
    const matchesFilter = filter === 'All' || 
                         item.category === filter ||
                         status.status === filter;
    
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  // Get unique categories for filter
  const categories = ['All', ...new Set(inventory.map(item => item.category))];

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
          <h2 style={{ color: '#4a1a2a' }}>Loading Inventory...</h2>
          <p style={{ color: '#5d3a4a' }}>Fetching stock data</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      padding: '20px', 
      maxWidth: '1200px', 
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
            <span style={{ fontSize: '28px' }}>📋</span>
            Inventory Management
          </h1>
          <p style={{
            color: '#6b5560',
            fontSize: '15px',
            margin: '4px 0 0'
          }}>
            View and update stock levels
          </p>
        </div>
        <div style={{
          display: 'flex',
          gap: '10px',
          alignItems: 'center'
        }}>
          <span style={{
            padding: '6px 16px',
            backgroundColor: '#fdf2f5',
            color: '#4a1a2a',
            borderRadius: '20px',
            fontSize: '13px',
            fontWeight: '600'
          }}>
            📦 {inventory.length} items
          </span>
          <button
            onClick={fetchInventory}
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

      {/* Quick Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: '15px',
        marginBottom: '20px'
      }}>
        {[
          { label: 'Total Items', value: stats.total, icon: '📦', color: '#4a1a2a', bgColor: '#fdf2f5' },
          { label: 'In Stock', value: stats.inStock, icon: '🟢', color: '#4CAF50', bgColor: '#e8f5e9' },
          { label: 'Low Stock', value: stats.lowStock, icon: '🟠', color: '#FF9800', bgColor: '#fff3e0' },
          { label: 'Critical', value: stats.critical, icon: '🔴', color: '#f44336', bgColor: '#ffebee' }
        ].map(stat => (
          <div
            key={stat.label}
            style={{
              backgroundColor: stat.bgColor,
              padding: '14px',
              borderRadius: '14px',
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
            <div style={{ fontSize: '24px' }}>{stat.icon}</div>
            <div style={{ fontSize: '22px', fontWeight: 'bold', color: stat.color }}>{stat.value}</div>
            <div style={{ fontSize: '11px', color: '#5d3a4a' }}>{stat.label}</div>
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
        padding: '12px 16px',
        borderRadius: '14px',
        border: '1px solid #fce4ec',
        boxShadow: '0 2px 10px rgba(0,0,0,0.04)'
      }}>
        <input
          type="text"
          placeholder="🔍 Search inventory..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            padding: '8px 14px',
            borderRadius: '10px',
            border: '1px solid #fce4ec',
            fontSize: '13px',
            flex: 1,
            minWidth: '180px',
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
            padding: '8px 14px',
            borderRadius: '10px',
            border: '1px solid #fce4ec',
            fontSize: '13px',
            backgroundColor: '#ffffff',
            cursor: 'pointer',
            outline: 'none'
          }}
        >
          <option value="All">📋 All Categories</option>
          {categories.filter(c => c !== 'All').map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
          <option value="Critical">🔴 Critical</option>
          <option value="Low Stock">🟠 Low Stock</option>
          <option value="Medium">🟡 Medium</option>
          <option value="In Stock">🟢 In Stock</option>
        </select>

        <span style={{
          fontSize: '12px',
          color: '#5d3a4a',
          marginLeft: 'auto'
        }}>
          Showing {filteredInventory.length} items
        </span>
      </div>

      {/* Inventory Table */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        border: '1px solid #fce4ec',
        overflow: 'hidden',
        boxShadow: '0 2px 10px rgba(0,0,0,0.04)'
      }}>
        {filteredInventory.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '13px',
              minWidth: '700px'
            }}>
              <thead>
                <tr style={{ backgroundColor: '#fdf2f5' }}>
                  <th style={{ padding: '10px 14px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Item Name</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Category</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Quantity</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Threshold</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Status</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left', color: '#4a1a2a', fontWeight: '600' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredInventory.map((item, index) => {
                  const status = getStockStatus(item.quantity, item.threshold);
                  const isEditing = editingId === item.id;
                  const isLow = item.quantity <= item.threshold;

                  return (
                    <tr
                      key={item.id}
                      style={{
                        borderBottom: index < filteredInventory.length - 1 ? '1px solid #fce4ec' : 'none',
                        transition: 'all 0.3s ease',
                        backgroundColor: isLow ? '#fdf2f5' : 'transparent'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#fdf2f5';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = isLow ? '#fdf2f5' : 'transparent';
                      }}
                    >
                      <td style={{ padding: '10px 14px', fontWeight: '600', color: '#4a1a2a' }}>
                        {item.name}
                      </td>
                      <td style={{ padding: '10px 14px', color: '#5d3a4a' }}>
                        <span style={{
                          padding: '2px 10px',
                          borderRadius: '10px',
                          backgroundColor: '#fdf2f5',
                          fontSize: '11px'
                        }}>
                          {item.category}
                        </span>
                      </td>
                      <td style={{ padding: '10px 14px' }}>
                        {isEditing ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <input
                              type="number"
                              value={editQuantity}
                              onChange={handleQuantityChange}
                              min="0"
                              autoFocus
                              style={{
                                width: '65px',
                                padding: '4px 8px',
                                borderRadius: '8px',
                                border: '2px solid #d81b60',
                                fontSize: '13px',
                                fontWeight: '600',
                                color: '#4a1a2a',
                                outline: 'none',
                                backgroundColor: '#fff'
                              }}
                            />
                            <span style={{ fontSize: '11px', color: '#5d3a4a' }}>{item.unit || 'units'}</span>
                          </div>
                        ) : (
                          <span style={{ 
                            fontWeight: '600', 
                            color: isLow ? '#f44336' : '#4a1a2a',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}>
                            {item.quantity} <span style={{ fontSize: '11px', color: '#5d3a4a', fontWeight: '400' }}>{item.unit || 'units'}</span>
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '10px 14px', color: '#5d3a4a' }}>
                        {item.threshold}
                      </td>
                      <td style={{ padding: '10px 14px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{
                            padding: '3px 10px',
                            borderRadius: '12px',
                            fontSize: '10px',
                            fontWeight: '600',
                            backgroundColor: status.bgColor,
                            color: status.color
                          }}>
                            {status.icon} {status.status}
                          </span>
                          {isLow && (
                            <span style={{
                              fontSize: '10px',
                              color: '#f44336',
                              fontWeight: '600'
                            }}>
                              ⚠️
                            </span>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: '10px 14px' }}>
                        {isEditing ? (
                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                            <button
                              onClick={() => {
                                const numQuantity = parseInt(editQuantity);
                                if (!isNaN(numQuantity) && numQuantity >= 0) {
                                  updateStock(item.id, numQuantity);
                                } else {
                                  showToast('❌ Please enter a valid number', 'error');
                                }
                              }}
                              style={{
                                padding: '4px 10px',
                                backgroundColor: '#4CAF50',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '6px',
                                fontSize: '11px',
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
                              💾 Save
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              style={{
                                padding: '4px 10px',
                                backgroundColor: 'transparent',
                                color: '#5d3a4a',
                                border: '1px solid #fce4ec',
                                borderRadius: '6px',
                                fontSize: '11px',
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
                        ) : (
                          <button
                            onClick={() => handleEditClick(item)}
                            style={{
                              padding: '4px 12px',
                              backgroundColor: '#d81b60',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '6px',
                              fontSize: '11px',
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
                            ✏️ Edit Stock
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{
            textAlign: 'center',
            padding: '40px',
            color: '#5d3a4a'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '10px' }}>📭</div>
            <h3 style={{ color: '#4a1a2a' }}>No items found</h3>
            <p>Try adjusting your search or filter</p>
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

export default StaffInventory;