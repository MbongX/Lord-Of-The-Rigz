import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuthLegacy } from './AuthContext';

const ShoppingCartContext = createContext();

export const ShoppingCartProvider = ({ children }) => {
  const { user, cartId } = useAuthLegacy();
  const [items, setItems] = useState([]);

  // Load cart from localStorage on mount
  useEffect(() => {
    const loadCart = () => {
      try {
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
          const parsed = JSON.parse(savedCart);
          setItems(Array.isArray(parsed) ? parsed : []);
          console.log('Cart loaded from localStorage:', parsed);
        }
      } catch (error) {
        console.error('Error loading cart from localStorage:', error);
        setItems([]);
      }
    };

    loadCart();
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('cart', JSON.stringify(items));
      console.log('Cart saved to localStorage:', items);
    } catch (error) {
      console.error('Error saving cart to localStorage:', error);
    }
  }, [items]);

  const addItem = useCallback((product, quantity = 1) => {
    setItems(prevItems => {
      const existingItemIndex = prevItems.findIndex(item => item.id === product.id);

      if (existingItemIndex !== -1) {
        // Update quantity of existing item
        const updatedItems = [...prevItems];
        updatedItems[existingItemIndex] = {
          ...updatedItems[existingItemIndex],
          quantity: updatedItems[existingItemIndex].quantity + quantity
        };
        console.log(`Updated ${product.name} quantity in cart`);
        return updatedItems;
      } else {
        // Add new item
        console.log(`Added ${product.name} to cart`);
        return [...prevItems, { ...product, quantity }];
      }
    });
  }, []);

  const removeItem = useCallback((productId) => {
    setItems(prevItems => {
      const item = prevItems.find(i => i.id === productId);
      if (item) {
        console.log(`Removed ${item.name} from cart`);
      }
      return prevItems.filter(item => item.id !== productId);
    });
  }, []);

  const updateQuantity = useCallback((productId, quantity) => {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }

    setItems(prevItems => {
      return prevItems.map(item =>
          item.id === productId ? { ...item, quantity } : item
      );
    });
  }, [removeItem]);

  const clearCart = useCallback(() => {
    setItems([]);
    localStorage.removeItem('cart');
    console.log('Cart cleared');
  }, []);

  const getTotal = useCallback(() => {
    return items.reduce((total, item) => {
      const price = item.price || 0;
      const quantity = item.quantity || 0;
      return total + (price * quantity);
    }, 0);
  }, [items]);

  const getItemCount = useCallback(() => {
    return items.reduce((count, item) => count + (item.quantity || 0), 0);
  }, [items]);

  const value = {
    items,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    getTotal,
    getItemCount
  };

  return (
      <ShoppingCartContext.Provider value={value}>
        {children}
      </ShoppingCartContext.Provider>
  );
};

export const useShoppingCartContext = () => {
  const context = useContext(ShoppingCartContext);
  if (!context) {
    throw new Error('useShoppingCart must be used within ShoppingCartProvider');
  }
  return context;
};

export default ShoppingCartContext;
