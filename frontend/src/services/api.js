import axios from 'axios';

// ===== CREATE AXIOS INSTANCE =====
const API = axios.create({
    baseURL: 'http://localhost:5000/api',
    headers: {
        'Content-Type': 'application/json'
    },
    timeout: 30000 // 30 second timeout
});

// ===== ADD TOKEN TO EVERY REQUEST =====
API.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        console.log('🔑 Token from localStorage:', token ? 'Present ✅' : 'Not Found ❌');
        
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
            console.log('✅ Token added to request headers');
        } else {
            console.log('❌ No token found in localStorage');
        }
        
        // Log request details for debugging
        console.log(`📡 ${config.method.toUpperCase()} ${config.url}`);
        return config;
    },
    (error) => {
        console.error('❌ Request Interceptor Error:', error);
        return Promise.reject(error);
    }
);

// ===== RESPONSE INTERCEPTOR =====
API.interceptors.response.use(
    (response) => {
        console.log(`✅ Response from ${response.config.url}:`, response.status);
        return response;
    },
    (error) => {
        // Handle network errors
        if (!error.response) {
            console.error('🌐 Network Error - Check if server is running');
            console.error('Error:', error.message);
            return Promise.reject(error);
        }

        // Handle 401 Unauthorized
        if (error.response.status === 401) {
            console.log('🔒 Unauthorized - Redirecting to login');
            
            // Only redirect if not already on login page
            if (!window.location.pathname.includes('/login') && 
                !window.location.pathname.includes('/register')) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                localStorage.removeItem('userRole');
                window.location.href = '/login';
            }
        }

        // Handle 403 Forbidden
        if (error.response.status === 403) {
            console.log('⛔ Forbidden - Insufficient permissions');
        }

        // Handle 404 Not Found
        if (error.response.status === 404) {
            console.log('❌ API endpoint not found:', error.config.url);
        }

        // Handle 500 Server Error
        if (error.response.status >= 500) {
            console.log('🔥 Server Error:', error.response.data);
        }

        console.error('❌ API Error:', error.response?.data?.message || error.message);
        return Promise.reject(error);
    }
);

// ============================================
// ===== AUTH API CALLS =====
// ============================================
export const registerUser = (userData) => API.post('/auth/register', userData);
export const loginUser = (userData) => API.post('/auth/login', userData);
export const logoutUser = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('userRole');
    return API.post('/auth/logout');
};
export const forgotPassword = (email) => API.post('/auth/forgot-password', { email });
export const resetPassword = (data) => API.post('/auth/reset-password', data);
export const verifyEmail = (token) => API.get(`/auth/verify-email/${token}`);
export const getCurrentUser = () => API.get('/auth/me');

// ============================================
// ===== DASHBOARD API CALLS =====
// ============================================
export const getDashboardStats = () => API.get('/dashboard/stats');
export const getUserProfile = () => API.get('/dashboard/profile');
export const updateUserProfile = (data) => API.put('/dashboard/profile', data);
export const getUserOrders = () => API.get('/dashboard/orders');
export const getOrderById = (orderId) => API.get(`/dashboard/orders/${orderId}`);
export const getDashboardCharts = () => API.get('/dashboard/charts');
export const getRecentActivities = () => API.get('/dashboard/activities');

// ============================================
// ===== ORDER API CALLS =====
// ============================================
export const placeOrder = (orderData) => API.post('/orders', orderData);
export const getAllOrders = () => API.get('/orders');
export const getOrderDetails = (id) => API.get(`/orders/${id}`);
export const cancelOrder = (id) => API.put(`/orders/${id}/cancel`);
export const trackOrder = (id) => API.get(`/orders/${id}/track`);
export const getOrderStatus = (id) => API.get(`/orders/${id}/status`);

// ============================================
// ===== ADMIN ORDER API CALLS =====
// ============================================
export const adminGetAllOrders = (params) => API.get('/admin/orders', { params });
export const adminGetOrderById = (id) => API.get(`/admin/orders/${id}`);
export const adminUpdateOrderStatus = (id, status) => API.put(`/admin/orders/${id}/status`, { status });
export const adminUpdateOrder = (id, data) => API.put(`/admin/orders/${id}`, data);
export const adminDeleteOrder = (id) => API.delete(`/admin/orders/${id}`);
export const adminGetOrderStats = () => API.get('/admin/orders/stats/summary');
export const adminGetOrderAnalytics = (period) => API.get(`/admin/orders/analytics/${period}`);

// ============================================
// ===== PRODUCT API CALLS =====
// ============================================
export const getAllProducts = (params) => API.get('/products', { params });
export const getProductById = (id) => API.get(`/products/${id}`);
export const getProductsByCategory = (category) => API.get(`/products/category/${category}`);
export const searchProducts = (query) => API.get(`/products/search?q=${query}`);
export const getFeaturedProducts = () => API.get('/products/featured');
export const getRelatedProducts = (id) => API.get(`/products/${id}/related`);

// ============================================
// ===== ADMIN PRODUCT API CALLS =====
// ============================================
export const adminGetAllProducts = (params) => API.get('/admin/products', { params });
export const adminCreateProduct = (data) => API.post('/admin/products', data);
export const adminUpdateProduct = (id, data) => API.put(`/admin/products/${id}`, data);
export const adminDeleteProduct = (id) => API.delete(`/admin/products/${id}`);
export const adminUpdateProductStock = (id, stock) => API.put(`/admin/products/${id}/stock`, { stock });
export const adminUpdateProductStatus = (id, isActive) => API.put(`/admin/products/${id}/status`, { isActive });
export const adminGetProductStats = () => API.get('/admin/products/stats');
export const adminUploadProductImage = (id, formData) => API.post(`/admin/products/${id}/upload`, formData);

// ============================================
// ===== CATEGORY API CALLS =====
// ============================================
export const getAllCategories = () => API.get('/categories');
export const getCategoryById = (id) => API.get(`/categories/${id}`);
export const getCategoriesWithProducts = () => API.get('/categories/with-products');

// ============================================
// ===== ADMIN CATEGORY API CALLS =====
// ============================================
export const adminGetAllCategories = () => API.get('/admin/categories');
export const adminCreateCategory = (data) => API.post('/admin/categories', data);
export const adminUpdateCategory = (id, data) => API.put(`/admin/categories/${id}`, data);
export const adminDeleteCategory = (id) => API.delete(`/admin/categories/${id}`);
export const adminGetCategoryStats = () => API.get('/admin/categories/stats');

// ============================================
// ===== CUSTOMER API CALLS =====
// ============================================
export const adminGetAllCustomers = (params) => API.get('/admin/customers', { params });
export const adminGetCustomerById = (id) => API.get(`/admin/customers/${id}`);
export const adminGetCustomerStats = () => API.get('/admin/customers/stats');
export const adminDeleteCustomer = (id) => API.delete(`/admin/customers/${id}`);
export const adminUpdateCustomer = (id, data) => API.put(`/admin/customers/${id}`, data);
export const adminGetCustomerOrders = (id) => API.get(`/admin/customers/${id}/orders`);

// ============================================
// ===== STAFF API CALLS =====
// ============================================
export const adminGetAllStaff = (params) => API.get('/admin/staff', { params });
export const adminCreateStaff = (data) => API.post('/admin/staff', data);
export const adminUpdateStaff = (id, data) => API.put(`/admin/staff/${id}`, data);
export const adminDeleteStaff = (id) => API.delete(`/admin/staff/${id}`);
export const adminGetStaffStats = () => API.get('/admin/staff/stats');
export const adminGetStaffRoles = () => API.get('/admin/staff/roles');

// ============================================
// ===== DELIVERY API CALLS =====
// ============================================
export const adminGetAllDeliveries = (params) => API.get('/admin/deliveries', { params });
export const adminUpdateDeliveryStatus = (id, status) => API.put(`/admin/deliveries/${id}/status`, { status });
export const adminAssignDelivery = (id, staffId) => API.put(`/admin/deliveries/${id}/assign`, { staffId });
export const adminGetDeliveryStats = () => API.get('/admin/deliveries/stats/summary');
export const adminGetDeliveryStaff = () => API.get('/admin/deliveries/staff');
export const adminCreateDeliveryFromOrder = (data) => API.post('/admin/deliveries/create-from-order', data);
export const adminGetDeliveryTracking = (id) => API.get(`/admin/deliveries/${id}/tracking`);
export const adminGetTodayDeliveries = () => API.get('/admin/deliveries/today');
export const adminUpdateDeliveryLocation = (id, location) => API.put(`/admin/deliveries/${id}/location`, location);

// ============================================
// ===== INVENTORY API CALLS =====
// ============================================
export const adminGetAllInventory = (params) => API.get('/admin/inventory', { params });
export const adminUpdateInventory = (id, data) => API.put(`/admin/inventory/${id}`, data);
export const adminGetInventoryStats = () => API.get('/admin/inventory/stats');
export const adminGetLowStockItems = () => API.get('/admin/inventory/low-stock');
export const adminAddInventoryItem = (data) => API.post('/admin/inventory', data);
export const adminDeleteInventoryItem = (id) => API.delete(`/admin/inventory/${id}`);
export const adminGetInventoryHistory = (id) => API.get(`/admin/inventory/${id}/history`);

// ============================================
// ===== COUPON API CALLS =====
// ============================================
export const adminGetAllCoupons = (params) => API.get('/admin/coupons', { params });
export const adminCreateCoupon = (data) => API.post('/admin/coupons', data);
export const adminUpdateCoupon = (id, data) => API.put(`/admin/coupons/${id}`, data);
export const adminDeleteCoupon = (id) => API.delete(`/admin/coupons/${id}`);
export const adminValidateCoupon = (code) => API.get(`/admin/coupons/validate/${code}`);
export const adminGetCouponStats = () => API.get('/admin/coupons/stats');

// ============================================
// ===== OCCASION API CALLS =====
// ============================================
export const adminGetAllOccasions = () => API.get('/admin/occasions');
export const adminCreateOccasion = (data) => API.post('/admin/occasions', data);
export const adminUpdateOccasion = (id, data) => API.put(`/admin/occasions/${id}`, data);
export const adminDeleteOccasion = (id) => API.delete(`/admin/occasions/${id}`);
export const adminSeedOccasions = () => API.post('/admin/occasions/seed');
export const adminGetOccasionProducts = (id) => API.get(`/admin/occasions/${id}/products`);

// ============================================
// ===== REVIEW API CALLS =====
// ============================================
export const adminGetAllReviews = (params) => API.get('/admin/reviews', { params });
export const adminUpdateReview = (id, data) => API.put(`/admin/reviews/${id}`, data);
export const adminDeleteReview = (id) => API.delete(`/admin/reviews/${id}`);
export const adminGetReviewStats = () => API.get('/admin/reviews/stats');
export const adminGetProductReviews = (productId) => API.get(`/admin/reviews/product/${productId}`);

// ============================================
// ===== AI FEATURES API CALLS =====
// ============================================
export const adminGetAISettings = () => API.get('/admin/ai/settings');
export const adminUpdateAIRecommendations = (data) => API.post('/admin/ai/recommendations', data);
export const adminUpdateAIChatbot = (data) => API.post('/admin/ai/chatbot', data);
export const adminUpdateAIMoodThemes = (data) => API.post('/admin/ai/mood-themes', data);
export const adminUpdateAIPersonalityTest = (data) => API.post('/admin/ai/personality-test', data);
export const adminRetrainAIModels = (modelType) => API.post('/admin/ai/retrain-models', { modelType });
export const adminGetAIAnalytics = () => API.get('/admin/ai/analytics');
export const adminGetAIRecommendations = (userId) => API.get(`/admin/ai/recommendations/${userId}`);

// ============================================
// ===== REPORT API CALLS =====
// ============================================
export const adminGetReports = (params) => API.get('/admin/reports', { params });
export const adminGetSalesReport = (params) => API.get('/admin/reports/sales', { params });
export const adminGetProductReport = (params) => API.get('/admin/reports/products', { params });
export const adminGetCustomerReport = (params) => API.get('/admin/reports/customers', { params });
export const adminGetInventoryReport = (params) => API.get('/admin/reports/inventory', { params });
export const adminGetFinancialReport = (params) => API.get('/admin/reports/financial', { params });
export const adminExportReport = (data) => API.post('/admin/reports/export', data);
export const adminGetReportAnalytics = (params) => API.get('/admin/reports/analytics', { params });

// ============================================
// ===== NOTIFICATION API CALLS =====
// ============================================
export const adminGetAllNotifications = (params) => API.get('/admin/notifications', { params });
export const adminSendNotification = (data) => API.post('/admin/notifications', data);
export const adminDeleteNotification = (id) => API.delete(`/admin/notifications/${id}`);
export const adminGetNotificationTemplates = () => API.get('/admin/notifications/templates');
export const adminCreateNotificationTemplate = (data) => API.post('/admin/notifications/templates', data);
export const adminUpdateNotificationTemplate = (id, data) => API.put(`/admin/notifications/templates/${id}`, data);
export const adminDeleteNotificationTemplate = (id) => API.delete(`/admin/notifications/templates/${id}`);
export const adminGetNotificationAnalytics = (params) => API.get('/admin/notifications/analytics', { params });
export const adminUpdateNotificationSettings = (data) => API.put('/admin/notifications/settings', data);
export const adminGetNotificationStats = () => API.get('/admin/notifications/stats/summary');
export const adminMarkNotificationRead = (id) => API.put(`/admin/notifications/${id}/read`);
export const adminBulkSendNotifications = (data) => API.post('/admin/notifications/bulk', data);

// ============================================
// ===== WEBSITE SETTINGS API CALLS =====
// ============================================
export const adminGetSettings = () => API.get('/admin/settings');
export const adminUpdateGeneralSettings = (data) => API.put('/admin/settings/general', data);
export const adminUpdateAppearanceSettings = (data) => API.put('/admin/settings/appearance', data);
export const adminUpdateHeaderFooterSettings = (data) => API.put('/admin/settings/header-footer', data);
export const adminUpdateHomepageSettings = (data) => API.put('/admin/settings/homepage', data);
export const adminUpdateSeoSettings = (data) => API.put('/admin/settings/seo', data);
export const adminUpdateSocialSettings = (data) => API.put('/admin/settings/social', data);
export const adminUpdateSecuritySettings = (data) => API.put('/admin/settings/security', data);
export const adminUploadLogo = (formData) => API.post('/admin/settings/upload-logo', formData);
export const adminResetSettings = () => API.post('/admin/settings/reset');
export const adminGetSettingsHistory = () => API.get('/admin/settings/history');

// ============================================
// ===== PAYMENT SETTINGS API CALLS =====
// ============================================
// Get all payment settings
export const adminGetPaymentSettings = () => API.get('/admin/payments');

// Payment Gateways
export const adminGetPaymentGateways = () => API.get('/admin/payments/gateways');
export const adminUpdatePaymentGateways = (data) => API.put('/admin/payments/gateways', data);

// Payment Settings
export const adminGetPaymentSettingsOnly = () => API.get('/admin/payments/settings');
export const adminUpdatePaymentSettings = (data) => API.put('/admin/payments/settings', data);

// Transactions
export const adminGetTransactions = (params) => API.get('/admin/payments/transactions', { params });
export const adminCreateTransaction = (data) => API.post('/admin/payments/transactions', data);
export const adminUpdateTransactionStatus = (id, status) => API.put(`/admin/payments/transactions/${id}/status`, { status });
export const adminDeleteTransaction = (id) => API.delete(`/admin/payments/transactions/${id}`);
export const adminGetTransactionDetails = (id) => API.get(`/admin/payments/transactions/${id}`);

// Payment Stats
export const adminGetPaymentStats = (period) => API.get(`/admin/payments/stats/${period || 'monthly'}`);

// Reset Payment Settings
export const adminResetPaymentSettings = () => API.post('/admin/payments/reset');

// ============================================
// ===== SYSTEM LOGS API CALLS =====
// ============================================
export const adminGetSystemLogs = (params) => API.get('/admin/logs', { params });
export const adminClearSystemLogs = () => API.delete('/admin/logs');
export const adminDeleteSystemLog = (id) => API.delete(`/admin/logs/${id}`);
export const adminExportSystemLogs = (params) => API.get('/admin/logs/export', { params });
export const adminGetLogStats = () => API.get('/admin/logs/stats');
export const adminGetLogTypes = () => API.get('/admin/logs/types');

// ============================================
// ===== BACKUP & RESTORE API CALLS =====
// ============================================
export const adminCreateBackup = (type) => API.post('/admin/backup', { type });
export const adminGetBackups = (params) => API.get('/admin/backup/list', { params });
export const adminRestoreBackup = (id) => API.post(`/admin/backup/restore/${id}`);
export const adminDeleteBackup = (id) => API.delete(`/admin/backup/${id}`);
export const adminUploadBackup = (formData) => API.post('/admin/backup/upload', formData);
export const adminScheduleBackup = (data) => API.post('/admin/backup/schedule', data);
export const adminGetBackupStatus = () => API.get('/admin/backup/status');
export const adminGetBackupStats = () => API.get('/admin/backup/stats');

// ============================================
// ===== CAKE API CALLS (Public) =====
// ============================================
export const getAllCakes = (params) => API.get('/cakes', { params });
export const getCakeById = (id) => API.get(`/cakes/${id}`);
export const getFeaturedCakes = () => API.get('/cakes/featured');
export const getCakesByCategory = (category) => API.get(`/cakes/category/${category}`);
export const searchCakes = (query) => API.get(`/cakes/search?q=${query}`);

// ============================================
// ===== CUSTOMIZATION API CALLS =====
// ============================================
export const saveCustomCake = (data) => API.post('/customize', data);
export const getCustomCakeOptions = () => API.get('/customize/options');
export const getCustomCake = (id) => API.get(`/customize/${id}`);
export const updateCustomCake = (id, data) => API.put(`/customize/${id}`, data);
export const deleteCustomCake = (id) => API.delete(`/customize/${id}`);

// ============================================
// ===== RECOMMENDATION API CALLS =====
// ============================================
export const getRecommendations = (params) => API.get('/recommendations', { params });
export const getPersonalizedRecommendations = (userId) => API.get(`/recommendations/personalized/${userId}`);
export const getPopularProducts = () => API.get('/recommendations/popular');
export const getTrendingProducts = () => API.get('/recommendations/trending');

// ============================================
// ===== WISHLIST API CALLS =====
// ============================================
export const getWishlist = () => API.get('/wishlist');
export const addToWishlist = (productId) => API.post('/wishlist', { productId });
export const removeFromWishlist = (productId) => API.delete(`/wishlist/${productId}`);
export const clearWishlist = () => API.delete('/wishlist');
export const moveToCart = (productId) => API.post(`/wishlist/${productId}/move-to-cart`);

// ============================================
// ===== CART API CALLS =====
// ============================================
export const getCart = () => API.get('/cart');
export const addToCart = (data) => API.post('/cart/items', data);
export const updateCartItem = (itemId, quantity) => API.put(`/cart/items/${itemId}`, { quantity });
export const removeFromCart = (itemId) => API.delete(`/cart/items/${itemId}`);
export const clearCart = () => API.delete('/cart');
export const applyCoupon = (code) => API.post('/cart/coupon', { code });
export const removeCoupon = () => API.delete('/cart/coupon');
export const getCartCount = () => API.get('/cart/count');

// ============================================
// ===== FORGOT PASSWORD / RESET PASSWORD =====
// ============================================
export const requestPasswordReset = (email) => API.post('/auth/forgot-password', { email });
export const confirmPasswordReset = (token, password) => API.post('/auth/reset-password', { token, password });

export default API;