import { createContext, useState, useContext } from 'react';

// Create Cart Context
const CartContext = createContext();

// Cart Provider component
export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);

  // Add item to cart
  const addToCart = (cake, customization = {}) => {
    setCartItems(prevItems => {
      // Check if item already exists (by id and customization)
      const existingIndex = prevItems.findIndex(item => 
        item.id === cake.id && 
        JSON.stringify(item.customization) === JSON.stringify(customization)
      );

      if (existingIndex >= 0) {
        // If exists, increase quantity
        const updated = [...prevItems];
        updated[existingIndex].quantity += 1;
        return updated;
      } else {
        // If new, add to cart
        return [...prevItems, {
          id: cake.id,
          name: cake.name,
          price: cake.price || cake.basePrice || 0,
          image: cake.image || '/images/cakes/default.jpg',
          quantity: 1,
          customization: customization || {
            size: '2lb',
            flavor: 'Chocolate',
            message: '',
            toppings: []
          }
        }];
      }
    });
  };

  // Remove item from cart
  const removeFromCart = (id) => {
    setCartItems(prevItems => prevItems.filter(item => item.id !== id));
  };

  // Update quantity
  const updateQuantity = (id, newQuantity) => {
    if (newQuantity < 1) return;
    setCartItems(prevItems =>
      prevItems.map(item =>
        item.id === id ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  // Clear cart
  const clearCart = () => {
    setCartItems([]);
  };

  // Get total items count
  const getTotalItems = () => {
    return cartItems.reduce((sum, item) => sum + item.quantity, 0);
  };

  // Get subtotal
  const getSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getTotalItems,
      getSubtotal
    }}>
      {children}
    </CartContext.Provider>
  );
}

// Custom hook to use cart
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}