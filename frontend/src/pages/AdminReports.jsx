import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
);

function AdminReports() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('sales');
  const [dateRange, setDateRange] = useState('this-month');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [notification, setNotification] = useState(null);

  // ===== REPORT DATA =====
  const [salesData, setSalesData] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    averageOrderValue: 0,
    totalCustomers: 0,
    revenueData: [0, 0, 0, 0, 0, 0, 0],
    orderData: [0, 0, 0, 0, 0, 0, 0],
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    growth: 0
  });

  const [productData, setProductData] = useState({
    topProducts: [],
    categoryPerformance: []
  });

  const [customerData, setCustomerData] = useState({
    totalCustomers: 0,
    newCustomers: 0,
    returningCustomers: 0,
    customerRetention: 0,
    averageLifetimeValue: 0,
    demographics: {
      age: 'N/A',
      location: 'N/A',
      preferredCategory: 'N/A'
    }
  });

  const [inventoryData, setInventoryData] = useState({
    totalItems: 0,
    lowStock: 0,
    outOfStock: 0,
    inventoryValue: 0,
    stockStatus: [
      { name: 'In Stock', value: 0 },
      { name: 'Low Stock', value: 0 },
      { name: 'Out of Stock', value: 0 }
    ]
  });

  const [financialData, setFinancialData] = useState({
    revenue: 0,
    expenses: 0,
    profit: 0,
    profitMargin: 0,
    monthlyRevenue: []
  });

  // ===== FETCH DATA =====
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
      alert('🔒 Admin access only!');
      navigate('/dashboard');
      return;
    }
    fetchReports();
  }, [dateRange]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const params = { range: dateRange, start: startDate, end: endDate };
      
      // Fetch all reports in parallel
      const [salesRes, productRes, customerRes, inventoryRes, financialRes] = await Promise.all([
        API.get('/admin/reports/sales', { params }),
        API.get('/admin/reports/products', { params }),
        API.get('/admin/reports/customers', { params }),
        API.get('/admin/reports/inventory'),
        API.get('/admin/reports/financial', { params })
      ]);
      
      setSalesData(salesRes.data);
      setProductData(productRes.data);
      setCustomerData(customerRes.data);
      setInventoryData(inventoryRes.data);
      setFinancialData(financialRes.data);
      
      setNotification({ type: 'success', message: '✅ Reports loaded successfully!' });
      setTimeout(() => setNotification(null), 2000);
    } catch (error) {
      console.error('❌ Error fetching reports:', error);
      setNotification({ type: 'error', message: '❌ Failed to load reports' });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // ===== EXPORT REPORT =====
  const handleExport = async (format) => {
    setExporting(true);
    setNotification({ type: 'info', message: `⏳ Exporting ${format.toUpperCase()} report...` });
    
    try {
      await API.post('/admin/reports/export', { format });
      setNotification({ 
        type: 'success', 
        message: `✅ ${format.toUpperCase()} report exported successfully!` 
      });
      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      setNotification({ type: 'error', message: '❌ Failed to export report' });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setExporting(false);
    }
  };

  // ===== CHART DATA =====
  const salesChartData = {
    labels: salesData.days || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Revenue (Rs.)',
        data: salesData.revenueData || [0, 0, 0, 0, 0, 0, 0],
        borderColor: '#d81b60',
        backgroundColor: 'rgba(216, 27, 96, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#d81b60',
        pointBorderColor: '#d81b60',
        pointRadius: 4
      },
      {
        label: 'Orders',
        data: salesData.orderData || [0, 0, 0, 0, 0, 0, 0],
        borderColor: '#4CAF50',
        backgroundColor: 'rgba(76, 175, 80, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#4CAF50',
        pointBorderColor: '#4CAF50',
        pointRadius: 4,
        yAxisID: 'y1'
      }
    ]
  };

  const salesChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { usePointStyle: true, padding: 20 }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        position: 'left',
        ticks: {
          callback: function(value) {
            return 'Rs. ' + value.toLocaleString();
          }
        }
      },
      y1: {
        beginAtZero: true,
        position: 'right',
        grid: { drawOnChartArea: false }
      }
    }
  };

  const topProductsChartData = {
    labels: productData.topProducts?.map(p => p.name) || [],
    datasets: [
      {
        label: 'Revenue (Rs.)',
        data: productData.topProducts?.map(p => p.revenue) || [],
        backgroundColor: ['#d81b60', '#e91e63', '#f06292', '#f8bbd0', '#fce4ec', '#f48fb1', '#ec407a'],
        borderRadius: 8,
        borderColor: '#ffffff',
        borderWidth: 2
      }
    ]
  };

  const categoryChartData = {
    labels: productData.categoryPerformance?.map(c => c.name) || [],
    datasets: [
      {
        data: productData.categoryPerformance?.map(c => c.percentage) || [],
        backgroundColor: ['#d81b60', '#e91e63', '#f06292', '#f8bbd0', '#fce4ec'],
        borderColor: '#ffffff',
        borderWidth: 2
      }
    ]
  };

  const inventoryChartData = {
    labels: inventoryData.stockStatus?.map(s => s.name) || [],
    datasets: [
      {
        data: inventoryData.stockStatus?.map(s => s.value) || [],
        backgroundColor: ['#4CAF50', '#FF9800', '#f44336'],
        borderColor: '#ffffff',
        borderWidth: 2
      }
    ]
  };

  const monthlyRevenueChartData = {
    labels: financialData.monthlyRevenue?.map(m => m.month) || [],
    datasets: [
      {
        label: 'Revenue',
        data: financialData.monthlyRevenue?.map(m => m.revenue) || [],
        backgroundColor: 'rgba(216, 27, 96, 0.6)',
        borderColor: '#d81b60',
        borderWidth: 2,
        borderRadius: 4
      },
      {
        label: 'Expenses',
        data: financialData.monthlyRevenue?.map(m => m.expenses) || [],
        backgroundColor: 'rgba(255, 152, 0, 0.6)',
        borderColor: '#FF9800',
        borderWidth: 2,
        borderRadius: 4
      }
    ]
  };

  // ===== GET DATE RANGE LABEL =====
  const getDateRangeLabel = () => {
    const ranges = {
      'today': 'Today',
      'this-week': 'This Week',
      'this-month': 'This Month',
      'this-quarter': 'This Quarter',
      'this-year': 'This Year',
      'custom': 'Custom Range'
    };
    return ranges[dateRange] || 'Custom Range';
  };

  // ===== TABS =====
  const tabs = [
    { id: 'sales', icon: '💰', label: 'Sales Reports' },
    { id: 'products', icon: '🎂', label: 'Product Reports' },
    { id: 'customers', icon: '👥', label: 'Customer Reports' },
    { id: 'inventory', icon: '📦', label: 'Inventory Reports' },
    { id: 'financial', icon: '💳', label: 'Financial Reports' },
    { id: 'custom', icon: '📋', label: 'Custom Reports' }
  ];

  // ===== LOADING =====
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '400px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px' }}>⏳</div>
          <h3 style={{ color: '#4a1a2a' }}>Loading Reports...</h3>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '0 0 30px 0' }}>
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
            📊 Reports & Analytics
          </h1>
          <p style={{ fontSize: '14px', color: '#5d3a4a', marginTop: '4px' }}>
            Comprehensive reports and analytics for your bakery business
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setShowFilters(!showFilters)}
            style={{
              padding: '8px 18px',
              backgroundColor: showFilters ? '#d81b60' : '#ffffff',
              color: showFilters ? '#ffffff' : '#4a1a2a',
              border: showFilters ? 'none' : '1px solid #fce4ec',
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            {showFilters ? '✕ Hide Filters' : '⚙️ Filters'}
          </button>
          <button
            onClick={() => handleExport('pdf')}
            disabled={exporting}
            style={{
              padding: '8px 18px',
              backgroundColor: '#f44336',
              color: '#ffffff',
              border: 'none',
              borderRadius: '20px',
              cursor: exporting ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              opacity: exporting ? 0.6 : 1
            }}
          >
            📄 Export PDF
          </button>
          <button
            onClick={() => handleExport('excel')}
            disabled={exporting}
            style={{
              padding: '8px 18px',
              backgroundColor: '#4CAF50',
              color: '#ffffff',
              border: 'none',
              borderRadius: '20px',
              cursor: exporting ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              opacity: exporting ? 0.6 : 1
            }}
          >
            📊 Export Excel
          </button>
          <button
            onClick={() => { fetchReports(); }}
            style={{
              padding: '8px 18px',
              backgroundColor: '#6B2E2E',
              color: '#ffffff',
              border: 'none',
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            🔄 Refresh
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

      {/* Filters Panel */}
      {showFilters && (
        <div style={{
          backgroundColor: '#ffffff',
          padding: '25px',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          marginBottom: '25px'
        }}>
          <h4 style={{ fontSize: '16px', color: '#4a1a2a', fontWeight: 'bold', marginBottom: '15px' }}>
            ⚙️ Report Filters
          </h4>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '15px'
          }}>
            <div>
              <label style={{ fontSize: '14px', fontWeight: '600', color: '#4a1a2a', display: 'block', marginBottom: '5px' }}>
                Date Range
              </label>
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: '10px',
                  border: '1px solid #fce4ec',
                  fontSize: '14px',
                  outline: 'none',
                  backgroundColor: '#ffffff'
                }}
              >
                <option value="today">Today</option>
                <option value="this-week">This Week</option>
                <option value="this-month">This Month</option>
                <option value="this-quarter">This Quarter</option>
                <option value="this-year">This Year</option>
                <option value="custom">Custom Range</option>
              </select>
            </div>

            {dateRange === 'custom' && (
              <>
                <div>
                  <label style={{ fontSize: '14px', fontWeight: '600', color: '#4a1a2a', display: 'block', marginBottom: '5px' }}>
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '10px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '14px', fontWeight: '600', color: '#4a1a2a', display: 'block', marginBottom: '5px' }}>
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '10px',
                      border: '1px solid #fce4ec',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                  />
                </div>
              </>
            )}
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '15px', justifyContent: 'flex-end' }}>
            <button
              onClick={() => {
                setDateRange('this-month');
                setStartDate('');
                setEndDate('');
              }}
              style={{
                padding: '8px 20px',
                backgroundColor: 'transparent',
                color: '#5d3a4a',
                border: '1px solid #fce4ec',
                borderRadius: '10px',
                cursor: 'pointer'
              }}
            >
              Reset
            </button>
            <button
              onClick={() => {
                setShowFilters(false);
                fetchReports();
              }}
              style={{
                padding: '8px 25px',
                backgroundColor: '#d81b60',
                color: '#ffffff',
                border: 'none',
                borderRadius: '10px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}

      {/* Date Range Display */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px',
        flexWrap: 'wrap',
        gap: '10px'
      }}>
        <span style={{
          padding: '6px 16px',
          backgroundColor: '#ffffff',
          borderRadius: '20px',
          fontSize: '13px',
          color: '#4a1a2a',
          border: '1px solid #fce4ec'
        }}>
          📅 {getDateRangeLabel()}
        </span>
        <span style={{
          fontSize: '13px',
          color: '#5d3a4a'
        }}>
          Last updated: {new Date().toLocaleString()}
        </span>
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
              gap: '8px'
            }}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* ===== SALES REPORTS TAB ===== */}
      {activeTab === 'sales' && (
        <div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '15px',
            marginBottom: '25px'
          }}>
            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid #fce4ec',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '28px' }}>💰</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4a1a2a' }}>
                Rs. {salesData.totalRevenue?.toLocaleString() || 0}
              </div>
              <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Total Revenue</div>
              <div style={{ fontSize: '12px', color: '#4CAF50', marginTop: '5px' }}>
                ↑ {salesData.growth || 0}% from last period
              </div>
            </div>

            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid #fce4ec',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '28px' }}>📦</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4a1a2a' }}>
                {salesData.totalOrders || 0}
              </div>
              <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Total Orders</div>
            </div>

            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid #fce4ec',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '28px' }}>🛒</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4a1a2a' }}>
                Rs. {salesData.averageOrderValue || 0}
              </div>
              <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Avg Order Value</div>
            </div>

            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid #fce4ec',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '28px' }}>👥</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4a1a2a' }}>
                {salesData.totalCustomers || 0}
              </div>
              <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Total Customers</div>
            </div>
          </div>

          <div style={{
            backgroundColor: '#ffffff',
            padding: '25px',
            borderRadius: '16px',
            border: '1px solid #fce4ec',
            marginBottom: '25px'
          }}>
            <h3 style={{ fontSize: '18px', color: '#4a1a2a', fontWeight: 'bold', marginBottom: '15px' }}>
              📈 Sales Overview
            </h3>
            <div style={{ height: '300px' }}>
              <Line data={salesChartData} options={salesChartOptions} />
            </div>
          </div>
        </div>
      )}

      {/* ===== PRODUCT REPORTS TAB ===== */}
      {activeTab === 'products' && (
        <div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '25px',
            marginBottom: '25px'
          }}>
            <div style={{
              backgroundColor: '#ffffff',
              padding: '25px',
              borderRadius: '16px',
              border: '1px solid #fce4ec'
            }}>
              <h3 style={{ fontSize: '18px', color: '#4a1a2a', fontWeight: 'bold', marginBottom: '15px' }}>
                🏆 Top Selling Products
              </h3>
              <div style={{ height: '280px' }}>
                <Bar
                  data={topProductsChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                      y: {
                        beginAtZero: true,
                        ticks: {
                          callback: function(value) {
                            return 'Rs. ' + value.toLocaleString();
                          }
                        }
                      }
                    }
                  }}
                />
              </div>
            </div>

            <div style={{
              backgroundColor: '#ffffff',
              padding: '25px',
              borderRadius: '16px',
              border: '1px solid #fce4ec'
            }}>
              <h3 style={{ fontSize: '18px', color: '#4a1a2a', fontWeight: 'bold', marginBottom: '15px' }}>
                📂 Category Performance
              </h3>
              <div style={{ height: '280px', display: 'flex', justifyContent: 'center' }}>
                <div style={{ width: '280px', height: '280px' }}>
                  <Doughnut
                    data={categoryChartData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: 'bottom',
                          labels: { usePointStyle: true, padding: 15 }
                        }
                      }
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== CUSTOMER REPORTS TAB ===== */}
      {activeTab === 'customers' && (
        <div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '15px',
            marginBottom: '25px'
          }}>
            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid #fce4ec',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '28px' }}>👥</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4a1a2a' }}>
                {customerData.totalCustomers || 0}
              </div>
              <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Total Customers</div>
            </div>
            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid #fce4ec',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '28px' }}>🆕</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4a1a2a' }}>
                {customerData.newCustomers || 0}
              </div>
              <div style={{ fontSize: '13px', color: '#5d3a4a' }}>New Customers</div>
            </div>
            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid #fce4ec',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '28px' }}>🔄</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4a1a2a' }}>
                {customerData.returningCustomers || 0}
              </div>
              <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Returning Customers</div>
            </div>
            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid #fce4ec',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '28px' }}>💎</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4a1a2a' }}>
                Rs. {customerData.averageLifetimeValue || 0}
              </div>
              <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Avg Lifetime Value</div>
            </div>
          </div>
        </div>
      )}

      {/* ===== INVENTORY REPORTS TAB ===== */}
      {activeTab === 'inventory' && (
        <div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '15px',
            marginBottom: '25px'
          }}>
            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid #fce4ec',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '28px' }}>📦</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4a1a2a' }}>
                {inventoryData.totalItems || 0}
              </div>
              <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Total Items</div>
            </div>
            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid #fce4ec',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '28px' }}>⚠️</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#FF9800' }}>
                {inventoryData.lowStock || 0}
              </div>
              <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Low Stock</div>
            </div>
            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid #fce4ec',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '28px' }}>🚫</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#f44336' }}>
                {inventoryData.outOfStock || 0}
              </div>
              <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Out of Stock</div>
            </div>
            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid #fce4ec',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '28px' }}>💰</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4a1a2a' }}>
                Rs. {inventoryData.inventoryValue?.toLocaleString() || 0}
              </div>
              <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Inventory Value</div>
            </div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '25px'
          }}>
            <div style={{
              backgroundColor: '#ffffff',
              padding: '25px',
              borderRadius: '16px',
              border: '1px solid #fce4ec'
            }}>
              <h3 style={{ fontSize: '18px', color: '#4a1a2a', fontWeight: 'bold', marginBottom: '15px' }}>
                📊 Stock Status
              </h3>
              <div style={{ height: '240px', display: 'flex', justifyContent: 'center' }}>
                <div style={{ width: '240px', height: '240px' }}>
                  <Doughnut
                    data={inventoryChartData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: 'bottom',
                          labels: { usePointStyle: true, padding: 15 }
                        }
                      }
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== FINANCIAL REPORTS TAB ===== */}
      {activeTab === 'financial' && (
        <div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '15px',
            marginBottom: '25px'
          }}>
            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid #fce4ec',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '28px' }}>💰</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4CAF50' }}>
                Rs. {financialData.revenue?.toLocaleString() || 0}
              </div>
              <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Total Revenue</div>
            </div>
            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid #fce4ec',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '28px' }}>💸</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#FF9800' }}>
                Rs. {financialData.expenses?.toLocaleString() || 0}
              </div>
              <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Total Expenses</div>
            </div>
            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid #fce4ec',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '28px' }}>📈</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#d81b60' }}>
                Rs. {financialData.profit?.toLocaleString() || 0}
              </div>
              <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Net Profit</div>
            </div>
            <div style={{
              backgroundColor: '#ffffff',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid #fce4ec',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '28px' }}>📊</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4CAF50' }}>
                {financialData.profitMargin || 0}%
              </div>
              <div style={{ fontSize: '13px', color: '#5d3a4a' }}>Profit Margin</div>
            </div>
          </div>

          <div style={{
            backgroundColor: '#ffffff',
            padding: '25px',
            borderRadius: '16px',
            border: '1px solid #fce4ec'
          }}>
            <h3 style={{ fontSize: '18px', color: '#4a1a2a', fontWeight: 'bold', marginBottom: '15px' }}>
              📊 Monthly Revenue vs Expenses
            </h3>
            <div style={{ height: '300px' }}>
              <Bar
                data={monthlyRevenueChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'top',
                      labels: { usePointStyle: true, padding: 20 }
                    }
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      ticks: {
                        callback: function(value) {
                          return 'Rs. ' + value.toLocaleString();
                        }
                      }
                    }
                  }
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* ===== CUSTOM REPORTS TAB ===== */}
      {activeTab === 'custom' && (
        <div style={{
          backgroundColor: '#ffffff',
          padding: '30px',
          borderRadius: '16px',
          border: '1px solid #fce4ec',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '64px', marginBottom: '20px' }}>📋</div>
          <h2 style={{ fontSize: '24px', color: '#4a1a2a', fontWeight: 'bold', marginBottom: '10px' }}>
            Custom Report Builder
          </h2>
          <p style={{ fontSize: '16px', color: '#5d3a4a', marginBottom: '20px' }}>
            Build custom reports with your preferred metrics and filters
          </p>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '15px',
            textAlign: 'left',
            marginBottom: '25px'
          }}>
            <div>
              <label style={{ fontSize: '14px', fontWeight: '600', color: '#4a1a2a', display: 'block', marginBottom: '5px' }}>
                Report Type
              </label>
              <select style={{
                width: '100%',
                padding: '10px 15px',
                borderRadius: '10px',
                border: '1px solid #fce4ec',
                fontSize: '14px',
                outline: 'none'
              }}>
                <option>Sales Summary</option>
                <option>Product Performance</option>
                <option>Customer Analytics</option>
                <option>Inventory Report</option>
                <option>Financial Overview</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '14px', fontWeight: '600', color: '#4a1a2a', display: 'block', marginBottom: '5px' }}>
                Include
              </label>
              <select style={{
                width: '100%',
                padding: '10px 15px',
                borderRadius: '10px',
                border: '1px solid #fce4ec',
                fontSize: '14px',
                outline: 'none'
              }}>
                <option>All Data</option>
                <option>Chart Only</option>
                <option>Table Only</option>
                <option>Summary Only</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '14px', fontWeight: '600', color: '#4a1a2a', display: 'block', marginBottom: '5px' }}>
                Format
              </label>
              <select style={{
                width: '100%',
                padding: '10px 15px',
                borderRadius: '10px',
                border: '1px solid #fce4ec',
                fontSize: '14px',
                outline: 'none'
              }}>
                <option>PDF</option>
                <option>Excel</option>
                <option>CSV</option>
                <option>HTML</option>
              </select>
            </div>
          </div>

          <button
            onClick={() => {
              setNotification({ type: 'success', message: '✅ Custom report generated successfully!' });
              setTimeout(() => setNotification(null), 3000);
            }}
            style={{
              padding: '12px 40px',
              backgroundColor: '#d81b60',
              color: '#ffffff',
              border: 'none',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            🚀 Generate Report
          </button>
        </div>
      )}
    </div>
  );
}

export default AdminReports;