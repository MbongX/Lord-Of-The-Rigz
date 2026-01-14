import {useShoppingCartContext} from "./ShoppingCartContext.jsx";
import { useAuth0 } from "@auth0/auth0-react";
import { useAuthLegacy } from "./AuthContext.jsx";
import toast from "react-hot-toast";
import {shoppingCartServices} from "../services/api/ShoppingCarts/shoppingCartServices.js";

/**
 * CartManager (Hook)
 *
 * High-level abstraction for cart operations
 * Handles error notifications, loading states, and user feedback
 *
 * Usage:
 * const { addToCart, removeFromCart, cartItems, getTotalItems } = useCartManager();
 */

export const useCartManager = () => {
    //const {user} = useAuth0();
    const {user, isAuthenticated} = useAuthLegacy();


    const {
        shoppingCarts,
        currentCart,
        currentCartItems,
        pendingOperations,
        loading,
        err,
        addProductToCart,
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
    } =  useShoppingCartContext();


    // initiallize cart for logged in user
    const initializeCart = async (walletId) => {
        try
        {
          //obtain existing cart
            const existingCart = await shoppingCartServices.getShoppingCartByWalletId(walletId);

            if (!existingCart)
            {   const newCart = await assignShoppingCart({
                WalletAccountID: walletId,
                CreatedDateTime: new Date().toISOString(),
            });

            if (!newCart)
            {
              toast.error("Failed to initialize shopping cart");
              return false;
            }
            }

            return true;
        }
        catch (error)
        {
            console.error("Error initializing cart:", error);
            toast.error("Failed to initialize shopping cart");
            return false;
        }
    };
    //Add product to cart with user feedback
    const addToCart = async (product, quantity = 1) => {
        // Commenting out to test cart without auth validation

        if (!user || !isAuthenticated) {
            toast.error("Please log in to add items to cart");
            return false;
        }

        if (product.StockQuantity === 0)
        {
          toast.error("This product is out of stock");
          return false;
        }

        try {
            const success = await addProductsToCart(product, quantity);

            if (success) {
                toast.success(`${product.productName} added to cart!`, {
                    duration: 2000,
                });
                return true;
            }
        }
        catch (error)
        {
          //setErr(error);
          console.error("Error adding to cart:", error);
          toast.error("Failed to add to cart");

          return false;
        }
    };

    // Update product quantity with validation
    const updateQuantity = async (productId, newQuantity) => {
        if (newQuantity < 1) return removeProductFromCartByProductId(productId);
        try {
            // implement or call existing provider method to update quantity
            const success = await addProductsToCart(currentCart.walletAccountID, {
                productID: productId,
                quantity: newQuantity,
                //stockQuantity: /* supply stock if needed */
            });
            if (!success) {
                toast.error("Failed to update quantity");
                return false;
            }
            return true;
        } catch (error) {
            console.error("Failed to update quantity", error);
            toast.error("Failed to update quantity");
            return false;
        }
    };


    //removing product from cart with confirmation

    const removeFromCart = async (productId) => {
        try {
            const success = await removeProductFromCartByProductId(productId);

            if (success) {
                toast.success("Item removed from cart", {duration: 1500});
                return true;
            }

            return true;
        } catch (error) {
            console.error("Error removing from cart:", error);
            toast.error("Failed to remove item from cart");
            return false;
        }
    };
        // Empty entire Cart with confirmation
        const emptyCart = async () =>
        {
          if (currentCartItems.length === 0) {
            toast.info("Cart is already empty");
            return true;
          }

            try
            {
                const success = await clearCart();

                if (success) {
                    toast.success("Cart cleared", { duration: 1500 });
                    return true;
                }

                return false;
            }
            catch (error)
            {
                console.error("Error clearing cart:", error);
                toast.error("Failed to clear cart");
                return false;
            }
        };
//Get total with tax calculations
    const getTotalWithTax = (taxRate = 0.15) => {
        return getTotalPrice() * (1 + taxRate);
    };

    return {
        // State
        cartItems: currentCartItems,
        currentCart,
        loading,
        error: err,
        isSyncing: pendingOperations > 0,

        // Calculations
        getTotalPrice,
        getTotalItems,
        getTotalWithTax,

        // Methods
        addToCart,
        removeFromCart,
        updateQuantity,
        emptyCart,
        initializeCart,
    };
};