import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuthLegacy } from './AuthContext';
import { shoppingCartServices } from '../services/api/ShoppingCarts/shoppingCartServices';
import { checkoutServices } from '../services/api/Checkout/checkoutServices';
import { useProductContext } from './ProductContext';
import toast from 'react-hot-toast';

const ShoppingCartContext = createContext();

export const ShoppingCartProvider = ({ children }) => {
  const { user, wallet, isAuthenticated } = useAuthLegacy();
  const { getAllProducts } = useProductContext();
  const [cart, setCart] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pendingOperations, setPendingOperations] = useState(0);

  const walletId = wallet?.WalletAccountID || wallet?.WalletID || wallet?.id || null;

  // Load cart from server when user is authenticated
  const refreshCart = useCallback(async () => {
    if (!isAuthenticated || !walletId) {
      setCart(null);
      setItems([]);
      return;
    }

    setLoading(true);
    try {
      const cartData = await shoppingCartServices.getCartByWalletId(walletId);
      setCart(cartData);
      setItems(cartData?.items || []);
      
      // Save to localStorage as fallback
      localStorage.setItem('cart', JSON.stringify({
        cart: cartData,
        items: cartData?.items || [],
        lastUpdated: new Date().toISOString()
      }));
    } catch (error) {
      console.error('Error loading cart from server:', error);
      // Try to load from localStorage as fallback
      try {
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
          const parsed = JSON.parse(savedCart);
          setCart(parsed.cart);
          setItems(parsed.items || []);
        }
      } catch (fallbackError) {
        console.error('Error loading cart from localStorage:', fallbackError);
        setCart(null);
        setItems([]);
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, walletId, getAllProducts]);

  // Initial load and when auth state changes
  useEffect(() => {
    if (isAuthenticated && walletId) {
      refreshCart();
    } else {
      setCart(null);
      setItems([]);
    }
  }, [isAuthenticated, walletId, refreshCart]);

  // Add item to cart
  const addItem = useCallback(async (productId, quantity = 1) => {
    if (!isAuthenticated) {
      toast.error("You must be logged in");
      return false;
    }

    if (!walletId) {
      toast.error("Wallet not found");
      return false;
    }

    setPendingOperations(prev => prev + 1);
    try {
      await shoppingCartServices.addItemToCart(walletId, productId, quantity);
      await Promise.all([refreshCart(), getAllProducts()]); // Refresh cart and products for live stock
      toast.success("Item added to cart");
      return true;
    } catch (error) {
      console.error('Error adding item to cart:', error);
      toast.error(error.response?.data?.message || "Failed to add item");
      return false;
    } finally {
      setPendingOperations(prev => prev - 1);
    }
  }, [isAuthenticated, walletId, refreshCart, getAllProducts]);

  // Update item quantity
  const updateItemQuantity = useCallback(async (cartItemId, quantity) => {
    if (!cartItemId || quantity <= 0) return false;

    setPendingOperations(prev => prev + 1);
    try {
      await shoppingCartServices.updateCartItemQuantity(cartItemId, { quantity });
      await Promise.all([refreshCart(), getAllProducts()]); // Refresh cart and products for live stock
      toast.success("Quantity updated");
      return true;
    } catch (error) {
      console.error('Error updating item quantity:', error);
      toast.error(error.response?.data?.message || "Failed to update quantity");
      return false;
    } finally {
      setPendingOperations(prev => prev - 1);
    }
  }, [refreshCart, getAllProducts]);

  // Remove item from cart
  const removeItem = useCallback(async (cartItemId) => {
    if (!cartItemId) return false;

    setPendingOperations(prev => prev + 1);
    try {
      await shoppingCartServices.removeItemFromCart(cartItemId);
      await Promise.all([refreshCart(), getAllProducts()]); // Refresh cart and products for live stock
      toast.success("Item removed from cart");
      return true;
    } catch (error) {
      console.error('Error removing item from cart:', error);
      toast.error(error.response?.data?.message || "Failed to remove item");
      return false;
    } finally {
      setPendingOperations(prev => prev - 1);
    }
  }, [refreshCart, getAllProducts]);

  // Clear cart
  const clearCart = useCallback(async () => {
    if (!walletId) return false;

    setPendingOperations(prev => prev + 1);
    try {
      await shoppingCartServices.clearCart(walletId);
      await refreshCart();
      toast.success("Cart cleared");
      return true;
    } catch (error) {
      console.error('Error clearing cart:', error);
      toast.error(error.response?.data?.message || "Failed to clear cart");
      return false;
    } finally {
      setPendingOperations(prev => prev - 1);
    }
  }, [walletId, refreshCart]);

  // Checkout with delivery options
  const checkout = useCallback(async (deliveryOption = 'pickup') => {
    if (!wallet?.WalletAccountID && !wallet?.WalletID) {
      toast.error("Wallet not found");
      return null;
    }

    setPendingOperations(prev => prev + 1);
    try {
      // Calculate delivery cost
      const total = getTotal();
      let deliveryCost = 0;
      
      if (deliveryOption === 'delivery') {
        deliveryCost = total > 5000 ? 250 : 75;
      }

      const response = await checkoutServices.checkout(wallet.WalletAccountID || wallet.WalletID);
      
      // Create new cart after successful checkout
      await refreshCart();
      
      toast.success(`Order placed successfully! Delivery cost: R${deliveryCost}`);
      return {
        orderId: response.data?.orderId || response.data?.orderID,
        deliveryCost,
        total: total + deliveryCost
      };
    } catch (error) {
      console.error('Error during checkout:', error);
      toast.error(error.response?.data?.message || "Checkout failed");
      return null;
    } finally {
      setPendingOperations(prev => prev - 1);
    }
  }, [wallet, refreshCart]);

  // Get total price
  const getTotal = useCallback(() => {
    return items.reduce((total, item) => {
      const price = item.unitPrice || item.price || 0;
      const quantity = item.quantity || 0;
      return total + (price * quantity);
    }, 0);
  }, [items]);

  // Get item count
  const getItemCount = useCallback(() => {
    return items.reduce((count, item) => count + (item.quantity || 0), 0);
  }, [items]);

  // Check if item is in cart
  const isInCart = useCallback((productId) => {
    return items.some(item => item.productID === productId || item.ProductID === productId);
  }, [items]);

  // Get item quantity
  const getItemQuantity = useCallback((productId) => {
    const item = items.find(item => 
      item.productID === productId || item.ProductID === productId
    );
    return item?.quantity || 0;
  }, [items]);

  const value = {
    cart,
    items,
    loading,
    pendingOperations,
    refreshCart,
    addItem,
    updateItemQuantity,
    removeItem,
    clearCart,
    checkout,
    getTotal,
    getItemCount,
    isInCart,
    getItemQuantity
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
