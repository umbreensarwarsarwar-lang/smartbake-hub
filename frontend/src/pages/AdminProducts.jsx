import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

// ===== FIXED IMAGE COMPONENT =====
const ProductImage = ({ src, alt, size = 50 }) => {
  const [imgSrc, setImgSrc] = useState(
    src || 'https://via.placeholder.com/50x50/fdf2f5/d81b60?text=🎂'
  );
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (src && src !== imgSrc && !hasError) {
      setImgSrc(src);
    }
  }, [src]);

  const handleError = () => {
    if (!hasError) {
      setHasError(true);
      setImgSrc('https://via.placeholder.com/50x50/fdf2f5/d81b60?text=🎂');
    }
  };

  return (
    <div style={{
      width: size + 'px',
      height: size + 'px',
      borderRadius: '8px',
      overflow: 'hidden',
      backgroundColor: '#fdf2f5',
      flexShrink: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <img
        src={imgSrc}
        alt={alt || 'Product'}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
          borderRadius: '8px'
        }}
        loading="lazy"
        onError={handleError}
        draggable="false"
      />
    </div>
  );
};

// ===== ✅ FIXED: Get Category Name =====
const getCategoryName = (product) => {
  if (!product) return 'N/A';
  
  // If category is an object with name
  if (product.category && typeof product.category === 'object') {
    return product.category.name || product.categoryName || 'Uncategorized';
  }
  
  // If category is a string
  if (typeof product.category === 'string') {
    return product.category || product.categoryName || 'Uncategorized';
  }
  
  // Fallback
  return product.categoryName || 'Uncategorized';
};

// ===== MAIN COMPONENT =====
function AdminProducts() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [notification, setNotification] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    lowStock: 0,
    outOfStock: 0,
    categories: 0
  });

  // ===== FETCH PRODUCTS =====
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user || user.role !== 'admin') {
      alert('🔒 Admin access only!');
      navigate('/dashboard');
      return;
    }
    fetchProducts();
    fetchStats();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await API.get('/admin/products');
      console.log('📦 Products response:', res.data);
      
      let productsData = [];
      if (res.data && res.data.data) {
        productsData = res.data.data;
      } else if (Array.isArray(res.data)) {
        productsData = res.data;
      }
      
      // ✅ Log categories to debug
      productsData.forEach(p => {
        console.log(`📂 Product: ${p.name}, Category:`, p.category);
      });
      
      setProducts(productsData);
    } catch (error) {
      console.error('❌ Error fetching products:', error);
      setNotification({ type: 'error', message: '❌ Failed to load products' });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await API.get('/admin/products/stats');
      console.log('📊 Stats response:', res.data);
      
      let statsData = res.data;
      if (res.data && res.data.data) {
        statsData = res.data.data;
      }
      
      setStats({
        total: statsData.total || products.length,
        active: statsData.active || 0,
        lowStock: statsData.lowStock || 0,
        outOfStock: statsData.outOfStock || 0,
        categories: statsData.categories || 0
      });
    } catch (error) {
      console.error('❌ Error fetching stats:', error);
    }
  };

  // ===== GET STATUS =====
  const getStatus = (product) => {
    if (!product) return 'Out of Stock';
    if (product.stock <= 0) return 'Out of Stock';
    if (product.stock < 10) return 'Low Stock';
    return 'In Stock';
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'In Stock': return '#4CAF50';
      case 'Low Stock': return '#FF9800';
      case 'Out of Stock': return '#f44336';
      default: return '#9E9E9E';
    }
  };

  // ===== GET PRODUCT IMAGE =====
  const getProductImage = (product) => {
    if (!product) return null;
    if (product.images && product.images.length > 0 && product.images[0]) {
      return product.images[0];
    }
    if (product.image) {
      return product.image;
    }
    return null;
  };

  // ===== FILTERS =====
  const categories = useMemo(() => {
    const cats = new Set();
    products.forEach(p => {
      if (p.category && typeof p.category === 'object' && p.category.name) {
        cats.add(p.category.name);
      } else if (typeof p.category === 'string' && p.category) {
        cats.add(p.category);
      } else if (p.categoryName) {
        cats.add(p.categoryName);
      }
    });
    return ['All', ...Array.from(cats)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            p.description?.toLowerCase().includes(searchTerm.toLowerCase());
      
      // ✅ FIX: Category filter for both string and object
      let matchesCategory = true;
      if (categoryFilter !== 'All') {
        let productCategory = '';
        if (p.category && typeof p.category === 'object' && p.category.name) {
          productCategory = p.category.name;
        } else if (typeof p.category === 'string') {
          productCategory = p.category;
        } else if (p.categoryName) {
          productCategory = p.categoryName;
        }
        matchesCategory = productCategory === categoryFilter;
      }
      
      const productStatus = getStatus(p);
      const matchesStatus = statusFilter === 'All' || productStatus === statusFilter;
      
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, searchTerm, categoryFilter, statusFilter]);

  // ===== UPDATE STOCK =====
  const updateStock = async (id, newStock) => {
    try {
      await API.put(`/admin/products/${id}/stock`, { stock: newStock });
      await fetchProducts();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error updating stock:', error);
    }
  };

  // ===== DELETE PRODUCT =====
  const deleteProduct = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    
    try {
      await API.delete(`/admin/products/${id}`);
      setNotification({ type: 'success', message: `🗑️ "${name}" deleted successfully!` });
      setTimeout(() => setNotification(null), 3000);
      await fetchProducts();
      await fetchStats();
    } catch (error) {
      console.error('❌ Error deleting product:', error);
      setNotification({ type: 'error', message: '❌ Failed to delete product' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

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
          <h2 style={{ color: '#4a1a2a' }}>Loading Products...</h2>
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
            🎂 Products
          </h1>
          <p style={{ color: '#8A6D5A', fontSize: '15px' }}>
            {products.length} products in database
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => { fetchProducts(); fetchStats(); }}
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
            onClick={() => { setEditingProduct(null); setShowAddModal(true); }}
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
          >
            ➕ Add New Product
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
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: '15px',
        marginBottom: '25px'
      }}>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          borderLeft: '4px solid #d81b60',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)'
        }}>
          <div style={{ fontSize: '12px', color: '#8A6D5A' }}>Total Products</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#3E1F0B' }}>{stats.total || products.length}</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          borderLeft: '4px solid #4CAF50'
        }}>
          <div style={{ fontSize: '12px', color: '#8A6D5A' }}>In Stock</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#4CAF50' }}>{stats.active || products.filter(p => p.stock > 0).length}</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          borderLeft: '4px solid #FF9800'
        }}>
          <div style={{ fontSize: '12px', color: '#8A6D5A' }}>Low Stock</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#FF9800' }}>{stats.lowStock || products.filter(p => p.stock > 0 && p.stock < 10).length}</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          borderLeft: '4px solid #f44336'
        }}>
          <div style={{ fontSize: '12px', color: '#8A6D5A' }}>Out of Stock</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#f44336' }}>{stats.outOfStock || products.filter(p => p.stock === 0).length}</div>
        </div>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '15px',
          borderRadius: '12px',
          borderLeft: '4px solid #2196F3'
        }}>
          <div style={{ fontSize: '12px', color: '#8A6D5A' }}>Categories</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#2196F3' }}>{stats.categories || categories.length - 1}</div>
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
          placeholder="Search products..."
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
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          style={{
            padding: '10px 15px',
            borderRadius: '10px',
            border: '1px solid #e0d6ce',
            fontSize: '14px',
            backgroundColor: '#faf8f6',
            cursor: 'pointer'
          }}
        >
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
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
          <option value="In Stock">In Stock</option>
          <option value="Low Stock">Low Stock</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>
        <span style={{ fontSize: '14px', color: '#8A6D5A', marginLeft: 'auto' }}>
          Showing {filteredProducts.length} of {products.length}
        </span>
      </div>

      {/* Products Table */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        padding: '20px',
        border: '1px solid #fce4ec',
        overflowX: 'auto'
      }}>
        {products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#8A6D5A' }}>
            <div style={{ fontSize: '48px' }}>📭</div>
            <p style={{ marginTop: '10px' }}>No products in database.</p>
            <button
              onClick={() => { setEditingProduct(null); setShowAddModal(true); }}
              style={{
                marginTop: '15px',
                padding: '10px 25px',
                backgroundColor: '#6B2E2E',
                color: '#fff',
                border: 'none',
                borderRadius: '25px',
                cursor: 'pointer'
              }}
            >
              ➕ Add Your First Product
            </button>
          </div>
        ) : (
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
                <th style={{ padding: '12px', textAlign: 'left', width: '70px' }}>Image</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Name</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Category</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Price</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Stock</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Status</th>
                <th style={{ padding: '12px', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => {
                const productStatus = getStatus(product);
                const imageUrl = getProductImage(product);
                const categoryName = getCategoryName(product);
                
                return (
                  <tr key={product._id} style={{
                    borderBottom: '1px solid #fce4ec',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fdf2f5'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    {/* Image */}
                    <td style={{ padding: '12px' }}>
                      <ProductImage 
                        src={imageUrl} 
                        alt={product.name} 
                        size={50}
                      />
                    </td>

                    {/* Name */}
                    <td style={{ padding: '12px' }}>
                      <div style={{ fontWeight: '600', color: '#3E1F0B' }}>{product.name}</div>
                      <div style={{ fontSize: '12px', color: '#8A6D5A' }}>
                        {product.description?.substring(0, 30)}...
                      </div>
                    </td>

                    {/* ✅ FIXED: Category Display */}
                    <td style={{ padding: '12px', color: '#5d3a4a' }}>
                      <span style={{
                        padding: '4px 12px',
                        borderRadius: '12px',
                        backgroundColor: '#fdf2f5',
                        fontSize: '12px',
                        display: 'inline-block'
                      }}>
                        {categoryName}
                      </span>
                    </td>

                    {/* Price */}
                    <td style={{ padding: '12px', fontWeight: 'bold', color: '#d81b60' }}>
                      Rs. {product.price?.toLocaleString() || 0}
                    </td>

                    {/* Stock */}
                    <td style={{ padding: '12px' }}>
                      <input
                        type="number"
                        value={product.stock || 0}
                        onChange={(e) => {
                          const newStock = parseInt(e.target.value);
                          if (!isNaN(newStock)) {
                            updateStock(product._id, newStock);
                          }
                        }}
                        style={{
                          width: '70px',
                          padding: '5px 8px',
                          borderRadius: '8px',
                          border: '1px solid #e0d6ce',
                          fontSize: '14px',
                          textAlign: 'center'
                        }}
                        min="0"
                      />
                    </td>

                    {/* Status */}
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        padding: '3px 12px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: '600',
                        color: '#fff',
                        backgroundColor: getStatusColor(productStatus)
                      }}>
                        {productStatus}
                      </span>
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        <button
                          onClick={() => { setEditingProduct(product); setShowAddModal(true); }}
                          style={{
                            padding: '4px 12px',
                            backgroundColor: '#e3f2fd',
                            color: '#1976d2',
                            border: 'none',
                            borderRadius: '15px',
                            fontSize: '12px',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                          }}
                          onMouseEnter={(e) => e.target.style.backgroundColor = '#bbdefb'}
                          onMouseLeave={(e) => e.target.style.backgroundColor = '#e3f2fd'}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          onClick={() => deleteProduct(product._id, product.name)}
                          style={{
                            padding: '4px 12px',
                            backgroundColor: '#ffebee',
                            color: '#c62828',
                            border: 'none',
                            borderRadius: '15px',
                            fontSize: '12px',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                          }}
                          onMouseEnter={(e) => e.target.style.backgroundColor = '#ffcdd2'}
                          onMouseLeave={(e) => e.target.style.backgroundColor = '#ffebee'}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* ===== ADD/EDIT PRODUCT MODAL ===== */}
      {showAddModal && (
        <ProductFormModal
          product={editingProduct}
          onClose={() => { setShowAddModal(false); setEditingProduct(null); }}
          onSave={async (data) => {
            if (editingProduct) {
              try {
                const res = await API.put(`/admin/products/${editingProduct._id}`, data);
                setNotification({ type: 'success', message: `✅ "${res.data.name}" updated!` });
                setTimeout(() => setNotification(null), 3000);
                await fetchProducts();
                await fetchStats();
              } catch (error) {
                console.error('❌ Error updating product:', error);
                setNotification({ type: 'error', message: '❌ Failed to update product' });
                setTimeout(() => setNotification(null), 3000);
              }
            } else {
              try {
                const res = await API.post('/admin/products', data);
                setNotification({ type: 'success', message: `✅ "${res.data.name}" added!` });
                setTimeout(() => setNotification(null), 3000);
                await fetchProducts();
                await fetchStats();
              } catch (error) {
                console.error('❌ Error creating product:', error);
                setNotification({ type: 'error', message: '❌ Failed to add product' });
                setTimeout(() => setNotification(null), 3000);
              }
            }
            setShowAddModal(false);
            setEditingProduct(null);
          }}
        />
      )}
    </div>
  );
}

// ===== PRODUCT FORM MODAL =====
function ProductFormModal({ product, onClose, onSave }) {
  const [formData, setFormData] = useState(
    product || {
      name: '',
      category: '',
      price: '',
      stock: 0,
      description: '',
      image: '',
      weight: '',
      ingredients: [],
      dietaryInfo: [],
      discount: 0
    }
  );
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'number' ? parseFloat(value) || 0 : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price) {
      alert('Please fill in all required fields');
      return;
    }
    setSaving(true);
    await onSave(formData);
    setSaving(false);
  };

  return (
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
    }} onClick={onClose}>
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '20px',
        maxWidth: '600px',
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
          <h2 style={{ color: '#3E1F0B' }}>
            {product ? '✏️ Edit Product' : '➕ Add New Product'}
          </h2>
          <button
            onClick={onClose}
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

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', color: '#3E1F0B' }}>
              Product Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '10px',
                border: '1px solid #e0d6ce',
                fontSize: '14px'
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', color: '#3E1F0B' }}>
                Category *
              </label>
              <input
                type="text"
                name="category"
                value={formData.category}
                onChange={handleChange}
                placeholder="e.g. Birthday Cakes"
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '10px',
                  border: '1px solid #e0d6ce',
                  fontSize: '14px'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', color: '#3E1F0B' }}>
                Price (Rs.) *
              </label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                required
                min="0"
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '10px',
                  border: '1px solid #e0d6ce',
                  fontSize: '14px'
                }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', color: '#3E1F0B' }}>
                Stock
              </label>
              <input
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleChange}
                min="0"
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '10px',
                  border: '1px solid #e0d6ce',
                  fontSize: '14px'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', color: '#3E1F0B' }}>
                Discount (%)
              </label>
              <input
                type="number"
                name="discount"
                value={formData.discount}
                onChange={handleChange}
                min="0"
                max="100"
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '10px',
                  border: '1px solid #e0d6ce',
                  fontSize: '14px'
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', color: '#3E1F0B' }}>
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '10px',
                border: '1px solid #e0d6ce',
                fontSize: '14px',
                resize: 'vertical'
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '10px 25px',
                backgroundColor: '#e0d6ce',
                color: '#3E1F0B',
                border: 'none',
                borderRadius: '10px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              style={{
                padding: '10px 25px',
                backgroundColor: '#6B2E2E',
                color: '#fff',
                border: 'none',
                borderRadius: '10px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: saving ? 'not-allowed' : 'pointer',
                opacity: saving ? 0.6 : 1
              }}
            >
              {saving ? '⏳ Saving...' : product ? 'Update Product' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AdminProducts;