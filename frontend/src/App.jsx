import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import Homepage from './pages/Homepage';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Customize from './pages/Customize';
import Recommendations from './pages/Recommendations';
import Cart from './pages/Cart';
import TrackOrder from './pages/TrackOrder';
import Products from './pages/Products';
import Ingredients from './pages/Ingredients';
import Desserts from './pages/Desserts';
import Combos from './pages/Combos';
import Occasions from './pages/Occasions';
import Gifts from './pages/Gifts';
import About from './pages/About';
import Contact from './pages/Contact';
import MyOrders from './pages/MyOrders';
import BirthdayCakes from './pages/BirthdayCakes';
import WeddingCakes from './pages/WeddingCakes';
import AnniversaryCakes from './pages/AnniversaryCakes';
import GraduationCakes from './pages/GraduationCakes';
import PartyCakes from './pages/PartyCakes';
import Reminders from './pages/Reminders';
import SecretMenu from './pages/SecretMenu';
import CakeBattle from './pages/CakeBattle';
import MoodThemes from './pages/MoodThemes';
import Chatbot from './pages/Chatbot';
import Checkout from './pages/Checkout';
import Wishlist from './pages/Wishlist';
import PersonalityTest from './pages/PersonalityTest';
import Addresses from './pages/Addresses';
import Payments from './pages/Payments';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Navbar from './components/Navbar';
import FloatingCart from './components/FloatingCart';

// Admin Imports
import AdminLayout from './components/AdminLayout';
import AdminPanel from './pages/AdminPanel';
import AdminReports from './pages/AdminReports';
import AdminNotifications from './pages/AdminNotifications';
import AdminWebsiteSettings from './pages/AdminWebsiteSettings';
import AdminOrders from './pages/AdminOrders';
import AdminProducts from './pages/AdminProducts';
import AdminCategories from './pages/AdminCategories';
import AdminCustomers from './pages/AdminCustomers';
import AdminBackupRestore from './pages/AdminBackupRestore';
import AdminStaff from './pages/AdminStaff';
import AdminDelivery from './pages/AdminDelivery';
import AdminPaymentSettings from './pages/AdminPaymentSettings';
import AdminSystemLogs from './pages/AdminSystemLogs';
import AdminInventory from './pages/AdminInventory';
import AdminAIFeatures from './pages/AdminAIFeatures';
import AdminCoupons from './pages/AdminCoupons';
import AdminOccasions from './pages/AdminOccasions';
import AdminReviews from './pages/AdminReviews';

// ✅ Protected Route Component - FIXED
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  // Log for debugging
  console.log('🔒 ProtectedRoute Check:', { token: !!token, user, adminOnly });
  
  // If no token, redirect to login
  if (!token) {
    console.log('❌ No token found, redirecting to login');
    return <Navigate to="/login" replace />;
  }
  
  // If admin only and user is not admin
  if (adminOnly && user.role !== 'admin') {
    console.log('❌ Not admin, redirecting to dashboard');
    return <Navigate to="/dashboard" replace />;
  }
  
  console.log('✅ Access granted!');
  return children;
};

function AppContent() {
  const location = useLocation();
  const hideNavbar = location.pathname === '/login' || location.pathname === '/register' || location.pathname === '/';
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  // ✅ For debugging - log current path
  console.log('📍 Current Path:', location.pathname);

  return (
    <div>
      {/* ✅ Show Navbar only on non-auth and non-admin pages */}
      {!isAuthPage && !isAdminRoute && <Navbar />}
      
      <Routes>
        {/* ✅ PUBLIC ROUTES - No login needed */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* ✅ HOME PAGE - Protected (requires login) */}
        <Route path="/" element={
          <ProtectedRoute>
            <Homepage />
          </ProtectedRoute>
        } />
        
        {/* ✅ PROTECTED ROUTES - Login required */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        
        <Route path="/products" element={
          <ProtectedRoute>
            <Products />
          </ProtectedRoute>
        } />
        
        <Route path="/cart" element={
          <ProtectedRoute>
            <Cart />
          </ProtectedRoute>
        } />
        
        <Route path="/checkout" element={
          <ProtectedRoute>
            <Checkout />
          </ProtectedRoute>
        } />
        
        <Route path="/customize" element={
          <ProtectedRoute>
            <Customize />
          </ProtectedRoute>
        } />
        
        <Route path="/recommendations" element={
          <ProtectedRoute>
            <Recommendations />
          </ProtectedRoute>
        } />
        
        <Route path="/my-orders" element={
          <ProtectedRoute>
            <MyOrders />
          </ProtectedRoute>
        } />
        
        <Route path="/wishlist" element={
          <ProtectedRoute>
            <Wishlist />
          </ProtectedRoute>
        } />
        
        <Route path="/profile" element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } />
        
        <Route path="/settings" element={
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        } />
        
        <Route path="/track/:id" element={
          <ProtectedRoute>
            <TrackOrder />
          </ProtectedRoute>
        } />
        
        <Route path="/addresses" element={
          <ProtectedRoute>
            <Addresses />
          </ProtectedRoute>
        } />
        
        <Route path="/payments" element={
          <ProtectedRoute>
            <Payments />
          </ProtectedRoute>
        } />
        
        {/* ✅ ADMIN ROUTES - Admin login required */}
        <Route path="/admin" element={
          <ProtectedRoute adminOnly={true}>
            <AdminLayout />
          </ProtectedRoute>
        }>
          <Route index element={<AdminPanel />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="settings" element={<AdminWebsiteSettings />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="logs" element={<AdminSystemLogs />} />
          <Route path="backup" element={<AdminBackupRestore />} />
          <Route path="payments" element={<AdminPaymentSettings />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="staff" element={<AdminStaff />} />
          <Route path="delivery" element={<AdminDelivery />} />
          <Route path="notifications" element={<AdminNotifications />} />
          <Route path="ai" element={<AdminAIFeatures />} />
          <Route path="inventory" element={<AdminInventory />} />
          <Route path="coupons" element={<AdminCoupons />} />
          <Route path="occasions" element={<AdminOccasions />} />
          <Route path="reviews" element={<AdminReviews />} />
        </Route>
        
        {/* ✅ PUBLIC PAGES - No login needed (informational) */}
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/birthday-cakes" element={<BirthdayCakes />} />
        <Route path="/wedding-cakes" element={<WeddingCakes />} />
        <Route path="/anniversary-cakes" element={<AnniversaryCakes />} />
        <Route path="/graduation-cakes" element={<GraduationCakes />} />
        <Route path="/party-cakes" element={<PartyCakes />} />
        <Route path="/desserts" element={<Desserts />} />
        <Route path="/combos" element={<Combos />} />
        <Route path="/occasions" element={<Occasions />} />
        <Route path="/gifts" element={<Gifts />} />
        <Route path="/ingredients" element={<Ingredients />} />
        <Route path="/reminders" element={<Reminders />} />
        <Route path="/secret-menu" element={<SecretMenu />} />
        <Route path="/cake-battle" element={<CakeBattle />} />
        <Route path="/mood-themes" element={<MoodThemes />} />
        <Route path="/chatbot" element={<Chatbot />} />
        <Route path="/personality-test" element={<PersonalityTest />} />
      </Routes>
      
      {/* ✅ Show FloatingCart only on non-auth and non-admin pages */}
      {!isAuthPage && !isAdminRoute && <FloatingCart />}
    </div>
  );
}

function App() {
  return (
    <CartProvider>
      <Router>
        <AppContent />
      </Router>
    </CartProvider>
  );
}

export default App;