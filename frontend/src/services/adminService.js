import API from './api';

// ===== ADMIN API CALLS =====
export const getAllUsers = () => API.get('/admin/users');
export const getAllOrders = () => API.get('/admin/orders');
export const deleteUser = (userId) => API.delete(`/admin/users/${userId}`);
export const updateUserRole = (userId, role) => API.put(`/admin/users/${userId}/role`, { role });
export const updateOrderStatus = (orderId, status) => API.put(`/admin/orders/${orderId}/status`, { status });