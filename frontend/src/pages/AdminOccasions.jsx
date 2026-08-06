// frontend/src/pages/AdminOccasions.jsx
import { useState, useEffect } from 'react';
import API from '../services/api';

function AdminOccasions() {
  const [occasions, setOccasions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingOccasion, setEditingOccasion] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    icon: '🎂',
    items: 0,
    color: '#d81b60',
    bgColor: '#fce4ec',
    description: '',
    path: '',
    completed: true
  });

  // Default data as fallback
  const defaultOccasions = [
    { _id: 1, name: 'Birthday', icon: '🎂', items: 32, color: '#ff6b6b', bgColor: '#fff0f0', description: 'Make birthdays extra special with our delightful cakes and treats.', path: '/birthday-cakes', completed: true },
    { _id: 2, name: 'Wedding', icon: '💒', items: 28, color: '#d81b60', bgColor: '#fce4ec', description: 'Elegant wedding cakes and desserts for your special day.', path: '/wedding-cakes', completed: true },
    { _id: 3, name: 'Anniversary', icon: '💕', items: 18, color: '#e91e63', bgColor: '#fce4ec', description: 'Celebrate love with our romantic anniversary treats.', path: '/anniversary-cakes', completed: true },
    { _id: 4, name: 'Graduation', icon: '🎓', items: 15, color: '#1a1a2e', bgColor: '#e8eaf6', description: 'Celebrate achievements with our special graduation cakes.', path: '/graduation-cakes', completed: true },
    { _id: 5, name: 'Party', icon: '🎉', items: 25, color: '#9C27B0', bgColor: '#f3e5f5', description: 'Make your party unforgettable with our colorful and fun party cakes!', path: '/party-cakes', completed: true }
  ];

  const iconOptions = ['🎂', '💒', '💕', '🎓', '🎉', '🎊', '🥳', '🎈', '🎁', '🌟', '✨', '💝', '🌹', '🌸'];
  const colorOptions = ['#ff6b6b', '#d81b60', '#e91e63', '#9C27B0', '#1a1a2e', '#4CAF50', '#2196F3', '#FF9800', '#f44336', '#795548'];

  useEffect(() => {
    fetchOccasions();
  }, []);

  const fetchOccasions = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await API.get('/admin/occasions');
      if (res.data && res.data.length > 0) {
        setOccasions(res.data);
      } else {
        await seedOccasions();
      }
    } catch (error) {
      console.error('Error fetching occasions:', error);
      setError('Failed to load occasions. Using default data.');
      setOccasions(defaultOccasions);
    } finally {
      setLoading(false);
    }
  };

  const seedOccasions = async () => {
    try {
      await API.post('/admin/occasions/seed');
      fetchOccasions();
    } catch (error) {
      console.error('Error seeding occasions:', error);
      setOccasions(defaultOccasions);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleAddNew = () => {
    setEditingOccasion(null);
    setFormData({
      name: '',
      icon: '🎂',
      items: 0,
      color: '#d81b60',
      bgColor: '#fce4ec',
      description: '',
      path: '',
      completed: true
    });
    setShowModal(true);
  };

  const handleEdit = (occasion) => {
    setEditingOccasion(occasion);
    setFormData({
      name: occasion.name,
      icon: occasion.icon,
      items: occasion.items,
      color: occasion.color,
      bgColor: occasion.bgColor,
      description: occasion.description,
      path: occasion.path,
      completed: occasion.completed
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    try {
      if (editingOccasion) {
        await API.put(`/admin/occasions/${editingOccasion._id}`, formData);
        alert('✅ Occasion updated successfully!');
      } else {
        await API.post('/admin/occasions', formData);
        alert('✅ New occasion added successfully!');
      }
      setShowModal(false);
      fetchOccasions();
    } catch (error) {
      alert('❌ Error saving occasion. Please try again.');
      console.error(error);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this occasion?')) return;
    try {
      await API.delete(`/admin/occasions/${id}`);
      alert('🗑️ Occasion deleted successfully!');
      fetchOccasions();
    } catch (error) {
      alert('❌ Error deleting occasion.');
      console.error(error);
    }
  };

  const toggleStatus = async (id) => {
    const occasion = occasions.find(o => o._id === id);
    const updated = { ...occasion, completed: !occasion.completed };
    try {
      await API.put(`/admin/occasions/${id}`, updated);
      fetchOccasions();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const filteredOccasions = occasions.filter(occasion =>
    occasion.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    occasion.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <div style={{ fontSize: '48px' }}>⏳</div>
        <h3 style={{ color: '#4a1a2a' }}>Loading Occasions...</h3>
      </div>
    );
  }

  return (
    <div>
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
          <h1 style={{ fontSize: '28px', color: '#4a1a2a', fontWeight: 'bold' }}>
            🎉 Occasions Management
          </h1>
          <p style={{ fontSize: '14px', color: '#5d3a4a' }}>
            Manage all occasions displayed on the frontend
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#ffffff',
            padding: '4px 15px',
            borderRadius: '20px',
            border: '1px solid #fce4ec'
          }}>
            <span>🔍</span>
            <input
              type="text"
              placeholder="Search occasions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                padding: '6px 0',
                border: 'none',
                outline: 'none',
                fontSize: '14px',
                width: '160px',
                backgroundColor: 'transparent'
              }}
            />
          </div>
          <button
            onClick={handleAddNew}
            style={{
              padding: '10px 25px',
              backgroundColor: '#d81b60',
              color: '#ffffff',
              border: 'none',
              borderRadius: '20px',
              fontSize: '14px',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
          >
            ➕ Add New Occasion
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '15px',
        marginBottom: '25px'
      }}>
        <div style={{ backgroundColor: '#ffffff', padding: '15px', borderRadius: '12px', border: '1px solid #fce4ec', textAlign: 'center' }}>
          <div style={{ fontSize: '28px' }}>📂</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4a1a2a' }}>{occasions.length}</div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Total Occasions</div>
        </div>
        <div style={{ backgroundColor: '#ffffff', padding: '15px', borderRadius: '12px', border: '1px solid #fce4ec', textAlign: 'center' }}>
          <div style={{ fontSize: '28px' }}>✅</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4CAF50' }}>
            {occasions.filter(o => o.completed).length}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Active Occasions</div>
        </div>
        <div style={{ backgroundColor: '#ffffff', padding: '15px', borderRadius: '12px', border: '1px solid #fce4ec', textAlign: 'center' }}>
          <div style={{ fontSize: '28px' }}>📦</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#FF9800' }}>
            {occasions.reduce((sum, o) => sum + (o.items || 0), 0)}
          </div>
          <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Total Items</div>
        </div>
      </div>

      {/* Table */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        border: '1px solid #fce4ec',
        overflow: 'hidden'
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#fdf2f5', borderBottom: '2px solid #fce4ec' }}>
              <th style={{ padding: '15px 20px', textAlign: 'left', color: '#4a1a2a' }}>Icon</th>
              <th style={{ padding: '15px 20px', textAlign: 'left', color: '#4a1a2a' }}>Name</th>
              <th style={{ padding: '15px 20px', textAlign: 'left', color: '#4a1a2a' }}>Items</th>
              <th style={{ padding: '15px 20px', textAlign: 'center', color: '#4a1a2a' }}>Status</th>
              <th style={{ padding: '15px 20px', textAlign: 'center', color: '#4a1a2a' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOccasions.map((occasion, index) => (
              <tr key={occasion._id} style={{
                borderBottom: index < filteredOccasions.length - 1 ? '1px solid #fce4ec' : 'none'
              }}>
                <td style={{ padding: '15px 20px', fontSize: '28px' }}>{occasion.icon}</td>
                <td style={{ padding: '15px 20px', fontWeight: '600', color: '#4a1a2a' }}>
                  {occasion.name}
                  <div style={{ fontSize: '12px', fontWeight: 'normal', color: '#5d3a4a' }}>
                    {occasion.description?.substring(0, 40)}...
                  </div>
                </td>
                <td style={{ padding: '15px 20px' }}>
                  <span style={{
                    backgroundColor: '#fdf2f5',
                    padding: '3px 12px',
                    borderRadius: '12px',
                    fontSize: '13px'
                  }}>
                    📦 {occasion.items}
                  </span>
                </td>
                <td style={{ padding: '15px 20px', textAlign: 'center' }}>
                  <button
                    onClick={() => toggleStatus(occasion._id)}
                    style={{
                      padding: '4px 14px',
                      backgroundColor: occasion.completed ? '#e8f5e9' : '#ffebee',
                      color: occasion.completed ? '#2e7d32' : '#c62828',
                      border: 'none',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '600',
                      cursor: 'pointer'
                    }}
                  >
                    {occasion.completed ? '✅ Active' : '❌ Inactive'}
                  </button>
                </td>
                <td style={{ padding: '15px 20px', textAlign: 'center' }}>
                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                    <button
                      onClick={() => handleEdit(occasion)}
                      style={{
                        padding: '6px 14px',
                        backgroundColor: '#e3f2fd',
                        color: '#0d47a1',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => handleDelete(occasion._id)}
                      style={{
                        padding: '6px 14px',
                        backgroundColor: '#ffebee',
                        color: '#b71c1c',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            padding: '35px',
            maxWidth: '600px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <h2 style={{ fontSize: '24px', color: '#4a1a2a', fontWeight: 'bold' }}>
                {editingOccasion ? '✏️ Edit Occasion' : '➕ Add New Occasion'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'grid', gap: '18px' }}>
              <div>
                <label style={{ fontSize: '14px', fontWeight: '600', color: '#4a1a2a' }}>Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g., Birthday, Wedding"
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    marginTop: '5px'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '14px', fontWeight: '600', color: '#4a1a2a' }}>Icon</label>
                <div style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '8px',
                  padding: '10px',
                  backgroundColor: '#fdf2f5',
                  borderRadius: '10px',
                  marginTop: '5px'
                }}>
                  {iconOptions.map(icon => (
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

              <div>
                <label style={{ fontSize: '14px', fontWeight: '600', color: '#4a1a2a' }}>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe this occasion..."
                  rows="3"
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    resize: 'vertical',
                    marginTop: '5px'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '14px', fontWeight: '600', color: '#4a1a2a' }}>Color Theme</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '5px' }}>
                  {colorOptions.map(color => (
                    <button
                      key={color}
                      onClick={() => setFormData({ ...formData, color })}
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        backgroundColor: color,
                        border: formData.color === color ? '3px solid #1a1a2e' : '3px solid transparent',
                        cursor: 'pointer'
                      }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label style={{ fontSize: '14px', fontWeight: '600', color: '#4a1a2a' }}>Items Count</label>
                <input
                  type="number"
                  name="items"
                  value={formData.items}
                  onChange={handleInputChange}
                  min="0"
                  style={{
                    width: '100%',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    border: '1px solid #fce4ec',
                    fontSize: '14px',
                    outline: 'none',
                    marginTop: '5px'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    name="completed"
                    checked={formData.completed}
                    onChange={handleInputChange}
                    style={{ width: '18px', height: '18px', accentColor: '#d81b60' }}
                  />
                  <span style={{ fontSize: '14px', fontWeight: '500', color: '#4a1a2a' }}>
                    Active (show on frontend)
                  </span>
                </label>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button
                  onClick={() => setShowModal(false)}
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
                    backgroundColor: '#d81b60',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '10px',
                    fontSize: '15px',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                  }}
                >
                  💾 Save Occasion
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminOccasions;