// frontend/src/context/CartContext.jsx

import React, { createContext, useState, useEffect, useContext } from 'react';
import API from '../services/api';

// ===== CREATE CONTEXT =====
export const CartContext = createContext();

// ===== CART PROVIDER =====
export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [cartTotal, setCartTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ===== UPDATE CART STATS =====
  const updateCartStats = (cartItems) => {
    const items = Array.isArray(cartItems) ? cartItems : [];
    
    const count = items.reduce((sum, item) => {
      const qty = typeof item.quantity === 'number' ? item.quantity : 1;
      return sum + qty;
    }, 0);
    
    const total = items.reduce((sum, item) => {
      const price = typeof item.price === 'number' ? item.price : 0;
      const qty = typeof item.quantity === 'number' ? item.quantity : 1;
      return sum + (price * qty);
    }, 0);
    
    console.log('📊 Updating stats:', { count, total, itemsCount: items.length });
    
    setCartCount(count);
    setCartTotal(total);
  };

  // ===== LOAD FROM LOCAL STORAGE =====
  const loadCartFromLocalStorage = () => {
    try {
      const savedCart = localStorage.getItem('cart');
      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);
        if (Array.isArray(parsedCart)) {
          setCart(parsedCart);
          updateCartStats(parsedCart);
        } else {
          setCart([]);
          updateCartStats([]);
        }
      } else {
        setCart([]);
        updateCartStats([]);
      }
    } catch (error) {
      console.error('Error loading cart from localStorage:', error);
      setCart([]);
      updateCartStats([]);
    }
  };

  // ===== SAVE TO LOCAL STORAGE =====
  const saveCartToLocalStorage = (cartItems) => {
    try {
      const items = Array.isArray(cartItems) ? cartItems : [];
      localStorage.setItem('cart', JSON.stringify(items));
    } catch (error) {
      console.error('Error saving cart to localStorage:', error);
    }
  };

  // ===== FETCH CART =====
  const fetchCart = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        loadCartFromLocalStorage();
        setLoading(false);
        return;
      }
      
      const response = await API.get('/cart');
      console.log('📦 Cart API Response:', response.data);
      
      let cartData = [];
      if (response.data) {
        if (response.data.data && response.data.data.items) {
          cartData = response.data.data.items;
        } else if (response.data.items) {
          cartData = response.data.items;
        } else if (Array.isArray(response.data)) {
          cartData = response.data;
        }
      }
      
      cartData = Array.isArray(cartData) ? cartData : [];
      
      setCart(cartData);
      updateCartStats(cartData);
      saveCartToLocalStorage(cartData);
      
    } catch (error) {
      console.error('❌ Error fetching cart:', error);
      loadCartFromLocalStorage();
    } finally {
      setLoading(false);
    }
  };

  // ===== ✅ COMPLETE FIXED: ADD TO CART =====
  const addToCart = async (product, quantity = 1) => {
    try {
      setLoading(true);
      
      const productId = product._id || product.id;
      if (!productId) {
        console.error('❌ Product ID is missing!');
        return { success: false, error: 'Product ID is required' };
      }
      
      // ✅ Check if it's a custom item (custom cake or dessert box)
      const isCustom = productId.toString().startsWith('custom_') ||
                       productId.toString().startsWith('dessertbox_') ||
                       productId.toString().startsWith('premade_');
      
      // ✅ Get customization data
      const customizationData = product.customization || product.customizations || {};
      
      // ✅ Prepare cart item
      const cartItem = {
        productId: productId,
        quantity: quantity,
        name: product.name || 'Product',
        price: product.price || 0,
        image: product.image || '',
        customizations: customizationData,
        // ✅ Store both formats for compatibility
        customization: customizationData
      };
      
      console.log('📦 Adding to cart:', cartItem);
      
      // ✅ Try API first
      try {
        const response = await API.post('/cart/add', cartItem);
        console.log('✅ API Add to Cart Response:', response.data);
        
        let cartData = [];
        if (response.data && response.data.data && response.data.data.items) {
          cartData = response.data.data.items;
        } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
          cartData = response.data.data;
        }
        
        cartData = Array.isArray(cartData) ? cartData : [];
        setCart(cartData);
        updateCartStats(cartData);
        saveCartToLocalStorage(cartData);
        
        return { success: true, data: cartData };
      } catch (apiError) {
        console.log('⚠️ API add to cart failed, using local storage:', apiError.message);
        return addToCartLocal(product, quantity);
      }
    } catch (error) {
      console.error('❌ Error adding to cart:', error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  // ===== ✅ COMPLETE FIXED: ADD TO CART LOCAL =====
  const addToCartLocal = (product, quantity = 1) => {
    try {
      const productId = product._id || product.id;
      
      // ✅ Get customization data
      const customizationData = product.customization || product.customizations || {};
      
      // ✅ Check if item already exists
      const existingIndex = cart.findIndex(item => 
        (item._id || item.id) === productId
      );
      
      let updatedCart = [...cart];
      
      // ✅ Prepare item for cart
      const newItem = {
        _id: productId,
        id: productId,
        name: product.name || 'Product',
        price: product.price || 0,
        quantity: quantity || 1,
        image: product.image || '',
        // ✅ Store both formats for compatibility
        customization: customizationData,
        customizations: customizationData,
        // ✅ Store items for dessert boxes
        items: product.items || [],
        description: product.description || '',
        // ✅ Store all additional data
        ...(product.customization || {})
      };
      
      if (existingIndex !== -1) {
        updatedCart[existingIndex] = {
          ...updatedCart[existingIndex],
          quantity: (updatedCart[existingIndex].quantity || 0) + quantity,
          // ✅ Update customization if new one is provided
          customization: customizationData,
          customizations: customizationData,
          items: product.items || updatedCart[existingIndex].items || []
        };
      } else {
        updatedCart.push(newItem);
      }
      
      setCart(updatedCart);
      updateCartStats(updatedCart);
      saveCartToLocalStorage(updatedCart);
      
      console.log('✅ Added to cart locally:', updatedCart);
      
      return { success: true, data: updatedCart };
    } catch (error) {
      console.error('❌ Error adding to cart locally:', error);
      return { success: false, error: error.message };
    }
  };

  // ===== REMOVE FROM CART =====
  const removeFromCart = async (productId) => {
    try {
      setLoading(true);
      
      // Try API first
      try {
        await API.delete(`/cart/remove/${productId}`);
      } catch (apiError) {
        console.log('⚠️ API remove failed:', apiError.message);
      }
      
      // Update local state
      const updatedCart = cart.filter(item => 
        (item._id || item.id) !== productId
      );
      
      setCart(updatedCart);
      updateCartStats(updatedCart);
      saveCartToLocalStorage(updatedCart);
      
      return { success: true };
    } catch (error) {
      console.error('❌ Error removing from cart:', error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  // ===== UPDATE QUANTITY =====
  const updateQuantity = async (productId, quantity) => {
    try {
      setLoading(true);
      
      if (quantity <= 0) {
        return removeFromCart(productId);
      }
      
      // Try API first
      try {
        await API.put(`/cart/update/${productId}`, { quantity });
      } catch (apiError) {
        console.log('⚠️ API update failed:', apiError.message);
      }
      
      // Update local state
      const updatedCart = cart.map(item =>
        (item._id || item.id) === productId
          ? { ...item, quantity: quantity }
          : item
      );
      
      setCart(updatedCart);
      updateCartStats(updatedCart);
      saveCartToLocalStorage(updatedCart);
      
      return { success: true };
    } catch (error) {
      console.error('❌ Error updating quantity:', error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  // ===== CLEAR CART =====
  const clearCart = async () => {
    try {
      setLoading(true);
      
      // Try API first
      try {
        await API.delete('/cart/clear');
      } catch (apiError) {
        console.log('⚠️ API clear failed:', apiError.message);
      }
      
      // Clear local state
      setCart([]);
      setCartCount(0);
      setCartTotal(0);
      saveCartToLocalStorage([]);
      
      return { success: true };
    } catch (error) {
      console.error('❌ Error clearing cart:', error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  // ===== GET CART TOTAL =====
  const getCartTotal = () => {
    return typeof cartTotal === 'number' ? cartTotal : 0;
  };

  // ===== GET CART COUNT =====
  const getCartCount = () => {
    return typeof cartCount === 'number' ? cartCount : 0;
  };

  // ===== IS IN CART =====
  const isInCart = (productId) => {
    return cart.some(item => (item._id || item.id) === productId);
  };

  // ===== GET ITEM QUANTITY =====
  const getItemQuantity = (productId) => {
    const item = cart.find(item => (item._id || item.id) === productId);
    return item ? (item.quantity || 0) : 0;
  };

  // ===== LOG CART STATE =====
  const logCartState = () => {
    console.log('📊 Cart State:');
    console.log('  - cart:', cart);
    console.log('  - cartCount:', cartCount, '(type:', typeof cartCount, ')');
    console.log('  - cartTotal:', cartTotal, '(type:', typeof cartTotal, ')');
    console.log('  - getCartCount():', getCartCount());
    console.log('  - getCartTotal():', getCartTotal());
  };

  // ===== LOAD CART ON MOUNT =====
  useEffect(() => {
    fetchCart();
  }, []);

  // ===== CONTEXT VALUE =====
  const value = {
    cart,
    cartCount: typeof cartCount === 'number' ? cartCount : 0,
    cartTotal: typeof cartTotal === 'number' ? cartTotal : 0,
    loading,
    error,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartCount,
    isInCart,
    getItemQuantity,
    refreshCart: fetchCart,
    logCartState
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

// ===== CUSTOM HOOK =====
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};