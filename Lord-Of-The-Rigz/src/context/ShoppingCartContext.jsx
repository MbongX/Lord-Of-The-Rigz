import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { shoppingCartServices } from "../services/api/ShoppingCarts/shoppingCartServices.js";

// Define Context
const ShoppingCartContext = createContext();

// Shopping Cart Context Hook
export const useShoppingCartContext = () => {
  const context = useContext(ShoppingCartContext);
  if (!context) {
    throw new Error("useShoppingCartContext must be used within a ShoppingCartProvider.");
  }
  return context;
};

export const ShoppingCartProvider = ({ children }) => {
  // States
  const [shoppingCarts, setShoppingCarts] = useState([]);
  const [currentCartItems, setCurrentCartItems] = useState([]);
  const [currentCart, setCurrentCart] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);
  const [pendingOperations, setPendingOperations] = useState(0);

  // Load cart from LocalStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem("currentCart");
    if (savedCart) {
      try {
        setCurrentCartItems(JSON.parse(savedCart));
      } catch (error) {
        console.error("Error loading cart from localStorage:", error);
      }
    }
  }, []);

  // Save cart to LocalStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("currentCart", JSON.stringify(currentCartItems));
  }, [currentCartItems]);

  // Get all shopping carts
  const getAllShoppingCarts = useCallback(async () => {
    try {
      setLoading(true);
      setErr(null);
      const data = await shoppingCartServices.getAllShoppingCarts();
      setShoppingCarts(Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : []);
    } catch (error) {
      setErr(error.message || "Failed to fetch Shopping Carts");
      console.error("Error fetching shopping carts:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getAllShoppingCarts();
  }, [getAllShoppingCarts]);

  // Get cart by ID
  const getShoppingCartById = useCallback(async (id) => {
    try {
      setLoading(true);
      setErr(null);
      const data = await shoppingCartServices.getShoppingCartByCartId(id);
      return data;
    } catch (error) {
      setErr(error.message || `Failed to fetch shopping cart for id: ${id}`);
      console.error("Error fetching shopping cart:", error);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get cart by Wallet ID
  const getShoppingCartByWalletId = useCallback(async (id) => {
    try {
      setLoading(true);
      setErr(null);
      const data = await shoppingCartServices.getShoppingCartByWalletId(id);
      if (data?.items && Array.isArray(data.items)) {
        setCurrentCartItems(data.items);
      }
      return data;
    } catch (error) {
      setErr(error.message || `Failed to fetch cart linked to wallet: ${id}`);
      console.error("Error fetching wallet's cart:", error);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Assign cart to user's wallet
  const assignShoppingCart = useCallback(async (requestData) => {
    try {
      setErr(null);
      setPendingOperations((prev) => prev + 1);
      const data = await shoppingCartServices.assignShoppingCart(requestData);
      setShoppingCarts((prev) => [...prev, data]);
      setCurrentCart(data);
      setCurrentCartItems(data.items || []);
      return data;
    } catch (error) {
      setErr(error.message || "Failed to assign ShoppingCart to user's wallet");
      console.error("Error assigning cart to user:", error);
      return null;
    } finally {
      setPendingOperations((prev) => Math.max(0, prev - 1));
    }
  }, []);

  // Add products to cart
  const addProductsToCart = useCallback(async (id, requestData) => {
    try {
      /*
      * start
      * get walletID, ProductData
      * check if ProductData exists within Cart
      * *If present
      * *increment
      * else
      * put new product
      *
      * */
      setErr(null);
      setPendingOperations((prev) => prev + 1);

      let updatedItems;
      let currentDataItem = requestData; // update the state
//      const existingItem = currentDataItem.find(
//           (item) => item.productID === requestData.productID
//       );
      if (existingItem) {
        updatedItems = currentCartItems.map((item) =>
            item.productID === requestData.productID
                ? {
                  ...item,
                  quantity: Math.min(
                      item.quantity + (requestData.quantity || 1),
                      requestData.stockQuantity
                  ),
                }
                : item
        );
      } else {
        updatedItems = [
          ...currentCartItems,
          {
            productID: requestData.productID,
            productName: requestData.productName,
            price: requestData.price,
            productImage: requestData.productImage,
            categoryID: requestData.categoryID,
            stockQuantity: requestData.stockQuantity,
            quantity: Math.min(requestData.quantity || 1, requestData.stockQuantity),
          },
        ];
      }
      console.log("Log updated items in cart:", updatedItems);
      setCurrentCartItems(updatedItems);

      await shoppingCartServices.updateCartByWalletId(currentCart.walletAccountID, {
        cartItems: updatedItems,
      });
      return true;
    } catch (error) {
      if (currentCart) {
        await getShoppingCartByWalletId(currentCart.walletAccountID);
      }
      setErr(error.message || "Failed to update product quantity");
      console.error("Error updating quantity:", error);
      return false;
    } finally {
      setPendingOperations((prev) => Math.max(0, prev - 1));
    }
  }, [currentCart, currentCartItems, getShoppingCartByWalletId]);

  // Remove product from cart
  const removeProductFromCartByProductId = useCallback(async (productId, requestData) => {
    if (!currentCart) {
      setErr("No shopping cart assigned to user");
      console.error("No cart assigned");
      return false;
    }

    try {
      setErr(null);
      setPendingOperations((prev) => prev + 1);

      const updatedItems = currentCartItems.filter((item) => item.productID !== productId);
      setCurrentCartItems(updatedItems);

      await shoppingCartServices.removeProductFromCart(currentCart.walletAccountID, {
        productId,
        ...requestData,
      });
      return true;
    } catch (error) {
      await getShoppingCartByWalletId(currentCart.walletAccountID);
      setErr(error.message || "Failed to remove product from cart");
      console.error("Error removing product:", error);
      return false;
    } finally {
      setPendingOperations((prev) => Math.max(0, prev - 1));
    }
  }, [currentCart, currentCartItems, getShoppingCartByWalletId]);

  // Clear entire cart
  const clearCart = useCallback(async () => {
    if (!currentCart) {
      setCurrentCartItems([]);
      return true;
    }

    try {
      setErr(null);
      setPendingOperations((prev) => prev + 1);
      setCurrentCartItems([]);

      await shoppingCartServices.updateCartByWalletId(currentCart.walletAccountID, {
        cartItems: [],
      });
      return true;
    } catch (error) {
      await getShoppingCartByWalletId(currentCart.walletAccountID);
      setErr(error.message || "Failed to clear cart");
      console.error("Error clearing cart:", error);
      return false;
    } finally {
      setPendingOperations((prev) => Math.max(0, prev - 1));
    }
  }, [currentCart, getShoppingCartByWalletId]);

  // Calculate Totals
  const getTotalPrice = useCallback(() => {
    return currentCartItems.reduce(
        (total, item) => total + (item.price || 0) * (item.quantity || 0),
        0
    );
  }, [currentCartItems]);

  const getTotalItems = useCallback(() => {
    return currentCartItems.reduce((total, item) => total + (item.quantity || 0), 0);
  }, [currentCartItems]);

  const removeCartById = useCallback(async (id) => {
    try {
      setErr(null);
      await shoppingCartServices.removeShoppingCartById(id);
      setShoppingCarts((prev) => prev.filter((sc) => sc.shoppingCartID !== id));
      return true;
    } catch (error) {
      setErr(error.message || "Failed to remove cart");
      console.error("Error removing cart:", error);
      return false;
    }
  }, []);

  const value = {
    shoppingCarts,
    currentCart,
    currentCartItems,
    pendingOperations,
    loading,
    err,
    getAllShoppingCarts,
    getShoppingCartById,
    getShoppingCartByWalletId,
    assignShoppingCart,
    addProductsToCart,
    removeProductFromCartByProductId,
    removeCartById,
    clearCart,
    getTotalPrice,
    getTotalItems,
  };

  return (
      <ShoppingCartContext.Provider value={value}>
        {children}
      </ShoppingCartContext.Provider>
  );
};
