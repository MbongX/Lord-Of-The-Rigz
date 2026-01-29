import { createContext, useContext, useState, useCallback } from "react";

const CartContext = createContext();

export const useCartContext = () => {
    const context = useContext(CartContext);

    if (!context) 
    {
      throw new Error('useCartContext must be used within a CartProvider');
    }
    return context;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);

  const addToCart = useCallback((product) => {
    setCart(prevCart => {
      const exisitingItem = prevCart.find(item => item.productID === product.productID);

      if (exisitingItem) 
      {
      //if prod exists in cart => increase quantity
      return prevCart.map(item => 
        item.productID === product.productID
        ? { ...item, quantity: item.quantity + (product.quantity || 1) }
        : item
        )
      }
      else
      {
        // else not present add new prod to cart
        return [...prevCart, {...product, quantity: product.quantity || 1}];   
      }
    });
  }, []);

  const removeFromCart = useCallback((ProductID) => {
    setCart(prevCart => prevCart.filter(item => item.productID !== ProductID))
  }, []);

  const updateQuantity = useCallback((ProductID, quantity)  => {
    if (quantity <= 0)
    {
      removeFromCart(ProductID);
    }
    else
    {
      setCart(prevCart => 
        prevCart.map(item =>
          item.productID === ProductID
            ? { ...item, quantity }
            : item
        )
      )
    }
  }, [removeFromCart]);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const getCartTotal = useCallback(() => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0)
  }, [cart]);

  const getCartItemCount = useCallback(() => {
    return cart.reduce((count, item) => count + item.quantity, 0);
  }, [cart]);

  //const values
  const value = {
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartItemCount
  };

  return (
    <CartContext.Provider value={value}>
        {children}
    </CartContext.Provider>
  );
};

export default CartProvider;