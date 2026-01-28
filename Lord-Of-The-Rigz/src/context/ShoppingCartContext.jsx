import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuthLegacy } from './AuthContext';
import  shoppingCartService  from "../services/api/ShoppingCarts/shoppingCartServices"
import { checkoutServices } from '../services/api/Checkout/checkoutServices';
import toast from 'react-hot-toast';

const ShoppingCartContext = createContext();

export const useShoppingCartContext = () => {
  const context = useContext(ShoppingCartContext);
  if (!context) {
    throw new Error('useShoppingCartContext must be used within ShoppingCartProvider');
  }
  return context;
};

export const ShoppingCartProvider = ({ children }) => {
  const { isAuthenticated, wallet } = useAuthLegacy();
  const [cart, setCart] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const walletId = wallet?.WalletID ?? null;

  // Fetch cart from backend
  const refreshCart = useCallback(async () => {
    if (!isAuthenticated || !walletId) {
      setCart(null);
      setItems([]);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const cartData = await shoppingCartServices.getCartByWallet(walletId);
      setCart(cartData);
      setItems(cartData?.items || []);
    } catch (err) {
      console.error('Error fetching cart:', err);
      setError(err.message || 'Failed to load cart');
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, walletId]);

  // Add item to cart
  const addToCart = async (productId, quantity = 1) => {
    if (!isAuthenticated) {
      toast.error("You must be logged in");
      return { success: false };
    }

    try {
      setLoading(true);
      await shoppingCartServices.addItemToCart(walletId, productId, quantity);
      await refreshCart();
      toast.success("Item added to cart");
      return { success: true };
    } catch (err) {
      console.error('Error adding to cart:', err);
      toast.error("Failed to add item");
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  // Update item quantity
  const updateItemQuantity = async (cartItemId, quantity) => {
    if (!cartItemId || quantity <= 0) return { success: false };

    try {
      setLoading(true);
      await shoppingCartServices.updateCartItemQuantity(cartItemId, { quantity });
      await refreshCart();
      return { success: true };
    } catch (err) {
      console.error('Error updating quantity:', err);
      toast.error("Failed to update quantity");
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  // Remove item from cart
  const removeItem = async (cartItemId) => {
    if (!cartItemId) return { success: false };

    try {
      setLoading(true);
      await shoppingCartServices.removeItemFromCart(cartItemId);
      await refreshCart();
      toast.success("Item removed");
      return { success: true };
    } catch (err) {
      console.error('Error removing item:', err);
      toast.error("Failed to remove item");
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  // Clear cart
  const clearCart = async () => {
    if (!walletId) return { success: false };

    try {
      setLoading(true);
      await shoppingCartServices.clearCart(walletId);
      await refreshCart();
      toast.success("Cart cleared");
      return { success: true };
    } catch (err) {
      console.error('Error clearing cart:', err);
      toast.error("Failed to clear cart");
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  // Checkout
  const checkout = async (deliveryOption = 'PICKUP') => {
    if (!wallet?.WalletID) {
      toast.error("Wallet not found");
      throw new Error("Wallet not found");
    }

    try {
      setLoading(true);
      const response = await checkoutServices.checkout(wallet.WalletID, deliveryOption);
      await refreshCart(); // Cart is now empty after checkout
      toast.success("Order placed successfully!");
      return response.data.orderId;
    } catch (error) {
      console.error('Checkout error:', error);
      const errorMsg = error.response?.data?.message || "Checkout failed";
      toast.error(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Calculate totals
  const getTotalItems = () => {
    return Array.isArray(items) ? items.reduce((sum, i) => sum + i.quantity, 0) : 0;
  };

  const getTotalPrice = () => {
    return Array.isArray(items) ? items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0) : 0;
  };

  // Fetch cart on mount and when auth/wallet changes
  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const value = {
    cart,
    items,
    cartItems: items, // Alias for compatibility
    cartItemCount: getTotalItems(),
    cartSubtotal: getTotalPrice(),
    cartTotal: getTotalPrice(),
    loading,
    error,
    addToCart,
    updateItemQuantity,
    updateQuantity: updateItemQuantity, // Alias
    removeItem,
    removeFromCart: removeItem, // Alias
    clearCart,
    refreshCart,
    checkout,
    getTotalItems,
    getTotalPrice
  };

  return (
    <ShoppingCartContext.Provider value={value}>
      {children}
    </ShoppingCartContext.Provider>
  );
};

export default ShoppingCartContext;
