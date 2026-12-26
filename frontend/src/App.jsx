// frontend/src/App.jsx

import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { AnimatePresence } from 'framer-motion';

// ===== COMPONENTS =====
import ScrollProgress from './components/ScrollProgress';
import BackToTop from './components/BackToTop';

// ===== PAGES =====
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
import ARViewer from './pages/ARViewer';
import Navbar from './components/Navbar';
import FloatingCart from './components/FloatingCart';

// ===== ✅ ORDER SUCCESS & FAILED PAGES =====
import OrderSuccess from './pages/OrderSuccess';
import OrderFailed from './pages/OrderFailed';

// ===== ADMIN IMPORTS =====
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

// ===== STAFF IMPORTS =====
import StaffLayout from './components/StaffLayout';
import StaffDashboard from './pages/staff/StaffDashboard';
import StaffOrders from './pages/staff/StaffOrders';
import StaffInventory from './pages/staff/StaffInventory';
import StaffDelivery from './pages/staff/StaffDelivery';
import StaffReviews from './pages/staff/StaffReviews';
import StaffNotifications from './pages/staff/StaffNotifications';
import StaffProfile from './pages/staff/StaffProfile';
import StaffSettings from './pages/staff/StaffSettings';

// ===== PAGE TRANSITION =====
const PageTransition = ({ children }) => {
  return (
    <div className="page-transition">
      {children}
    </div>
  );
};

// ===== PROTECTED ROUTE =====
const ProtectedRoute = ({ children, adminOnly = false, staffOnly = false }) => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }
  
  if (staffOnly && user.role !== 'staff' && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

// ===== APP CONTENT =====
function AppContent() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isStaffRoute = location.pathname.startsWith('/staff');
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';
  const hideNavbar = isAuthPage || isAdminRoute || isStaffRoute;

  return (
    <>
      {/* Global Components */}
      <ScrollProgress />
      <BackToTop />
      
      {/* Navbar */}
      {!hideNavbar && <Navbar />}
      
      {/* Routes with Transitions */}
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          
          {/* ===== PUBLIC ROUTES ===== */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* ===== ✅ ORDER SUCCESS / FAILED (PUBLIC) ===== */}
          <Route path="/order-success" element={<OrderSuccess />} />
          <Route path="/order-failed" element={<OrderFailed />} />
          
          {/* ===== HOME ===== */}
          <Route path="/" element={
            <ProtectedRoute>
              <PageTransition>
                <Homepage />
              </PageTransition>
            </ProtectedRoute>
          } />
          
          {/* ===== CUSTOMER ROUTES ===== */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <PageTransition>
                <Dashboard />
              </PageTransition>
            </ProtectedRoute>
          } />
          
          <Route path="/products" element={
            <ProtectedRoute>
              <PageTransition>
                <Products />
              </PageTransition>
            </ProtectedRoute>
          } />
          
          <Route path="/cart" element={
            <ProtectedRoute>
              <PageTransition>
                <Cart />
              </PageTransition>
            </ProtectedRoute>
          } />
          
          <Route path="/checkout" element={
            <ProtectedRoute>
              <PageTransition>
                <Checkout />
              </PageTransition>
            </ProtectedRoute>
          } />
          
          <Route path="/customize" element={
            <ProtectedRoute>
              <PageTransition>
                <Customize />
              </PageTransition>
            </ProtectedRoute>
          } />
          
          <Route path="/recommendations" element={
            <ProtectedRoute>
              <PageTransition>
                <Recommendations />
              </PageTransition>
            </ProtectedRoute>
          } />
          
          <Route path="/my-orders" element={
            <ProtectedRoute>
              <PageTransition>
                <MyOrders />
              </PageTransition>
            </ProtectedRoute>
          } />
          
          <Route path="/wishlist" element={
            <ProtectedRoute>
              <PageTransition>
                <Wishlist />
              </PageTransition>
            </ProtectedRoute>
          } />
          
          <Route path="/profile" element={
            <ProtectedRoute>
              <PageTransition>
                <Profile />
              </PageTransition>
            </ProtectedRoute>
          } />
          
          <Route path="/settings" element={
            <ProtectedRoute>
              <PageTransition>
                <Settings />
              </PageTransition>
            </ProtectedRoute>
          } />
          
          <Route path="/track/:id" element={
            <ProtectedRoute>
              <PageTransition>
                <TrackOrder />
              </PageTransition>
            </ProtectedRoute>
          } />
          
          <Route path="/addresses" element={
            <ProtectedRoute>
              <PageTransition>
                <Addresses />
              </PageTransition>
            </ProtectedRoute>
          } />
          
          <Route path="/payments" element={
            <ProtectedRoute>
              <PageTransition>
                <Payments />
              </PageTransition>
            </ProtectedRoute>
          } />
          
          <Route path="/ar-viewer" element={
            <ProtectedRoute>
              <PageTransition>
                <ARViewer />
              </PageTransition>
            </ProtectedRoute>
          } />
          
          {/* ===== ADMIN ROUTES ===== */}
          <Route path="/admin" element={
            <ProtectedRoute adminOnly={true}>
              <PageTransition>
                <AdminLayout />
              </PageTransition>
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
          
          {/* ===== STAFF ROUTES ===== */}
          <Route path="/staff" element={
            <ProtectedRoute staffOnly={true}>
              <PageTransition>
                <StaffLayout />
              </PageTransition>
            </ProtectedRoute>
          }>
            <Route index element={<StaffDashboard />} />
            <Route path="orders" element={<StaffOrders />} />
            <Route path="inventory" element={<StaffInventory />} />
            <Route path="delivery" element={<StaffDelivery />} />
            <Route path="reviews" element={<StaffReviews />} />
            <Route path="notifications" element={<StaffNotifications />} />
            <Route path="profile" element={<StaffProfile />} />
            <Route path="settings" element={<StaffSettings />} />
          </Route>
          
          {/* ===== PUBLIC PAGES ===== */}
          <Route path="/about" element={
            <PageTransition>
              <About />
            </PageTransition>
          } />
          
          <Route path="/contact" element={
            <PageTransition>
              <Contact />
            </PageTransition>
          } />
          
          <Route path="/birthday-cakes" element={
            <PageTransition>
              <BirthdayCakes />
            </PageTransition>
          } />
          
          <Route path="/wedding-cakes" element={
            <PageTransition>
              <WeddingCakes />
            </PageTransition>
          } />
          
          <Route path="/anniversary-cakes" element={
            <PageTransition>
              <AnniversaryCakes />
            </PageTransition>
          } />
          
          <Route path="/graduation-cakes" element={
            <PageTransition>
              <GraduationCakes />
            </PageTransition>
          } />
          
          <Route path="/party-cakes" element={
            <PageTransition>
              <PartyCakes />
            </PageTransition>
          } />
          
          <Route path="/desserts" element={
            <PageTransition>
              <Desserts />
            </PageTransition>
          } />
          
          <Route path="/combos" element={
            <PageTransition>
              <Combos />
            </PageTransition>
          } />
          
          <Route path="/occasions" element={
            <PageTransition>
              <Occasions />
            </PageTransition>
          } />
          
          <Route path="/gifts" element={
            <PageTransition>
              <Gifts />
            </PageTransition>
          } />
          
          <Route path="/ingredients" element={
            <PageTransition>
              <Ingredients />
            </PageTransition>
          } />
          
          <Route path="/reminders" element={
            <PageTransition>
              <Reminders />
            </PageTransition>
          } />
          
          <Route path="/secret-menu" element={
            <PageTransition>
              <SecretMenu />
            </PageTransition>
          } />
          
          <Route path="/cake-battle" element={
            <PageTransition>
              <CakeBattle />
            </PageTransition>
          } />
          
          <Route path="/mood-themes" element={
            <PageTransition>
              <MoodThemes />
            </PageTransition>
          } />
          
          <Route path="/chatbot" element={
            <PageTransition>
              <Chatbot />
            </PageTransition>
          } />
          
          <Route path="/personality-test" element={
            <PageTransition>
              <PersonalityTest />
            </PageTransition>
          } />
          
        </Routes>
      </AnimatePresence>
      
      {/* Floating Cart */}
      {!isAuthPage && !isAdminRoute && !isStaffRoute && <FloatingCart />}
    </>
  );
}

// ===== APP =====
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