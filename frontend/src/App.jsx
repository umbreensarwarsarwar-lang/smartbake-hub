import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import Homepage from './pages/Homepage';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Customize from './pages/Customize';
import Recommendations from './pages/Recommendations';
import Cart from './pages/Cart';
import TrackOrder from './pages/TrackOrder';
import AllCakes from './pages/AllCakes';
import Ingredients from './pages/Ingredients';
import Desserts from './pages/Desserts';
import Combos from './pages/Combos';
import Occasions from './pages/Occasions';
import Gifts from './pages/Gifts';
import About from './pages/About';
import Contact from './pages/Contact';
import Navbar from './components/Navbar'; 
import MyOrders from './pages/MyOrders'; // ← IMPORTANT!

function AppContent() {
  const location = useLocation();
  
  // Hide Navbar on login and register pages
  const hideNavbar = location.pathname === '/login' || location.pathname === '/register';

  return (
    <div>
      {!hideNavbar && <Navbar />}
      <Routes>
        {/* Main Pages */}
        <Route path="/" element={<Homepage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        
        {/* Cake Related */}
        <Route path="/customize" element={<Customize />} />
        <Route path="/recommendations" element={<Recommendations />} />
        <Route path="/all-cakes" element={<AllCakes />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/track/:id" element={<TrackOrder />} />
        <Route path="/ingredients" element={<Ingredients />} />
        
        {/* New Pages */}
        <Route path="/desserts" element={<Desserts />} />
        <Route path="/combos" element={<Combos />} />
        <Route path="/occasions" element={<Occasions />} />
        <Route path="/gifts" element={<Gifts />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/my-orders" element={<MyOrders />} />
      </Routes>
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