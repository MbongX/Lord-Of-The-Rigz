import toast from "react-hot-toast";
import { useShoppingCartContext } from "./ShoppingCartContext";
import { shoppingCartServices } from "../services/api/ShoppingCarts/shoppingCartServices";
import { useAuthLegacy } from "./AuthContext";
import { checkoutServices } from "../services/api/Checkout/checkoutServices";

export const useCartManager = () => {
    const { cart, items, refreshCart } = useShoppingCartContext();
    const { isAuthenticated, wallet } = useAuthLegacy();

    const walletId = wallet?.WalletID ?? null;

    const addToCart = async (productId, quantity = 1) => {
        if (!isAuthenticated || !walletId) {
            toast.error("You must be logged in");
            return;
        }

        try {
            await shoppingCartServices.addItemToCart({
                walletAccountId: walletId,
                productId,
                quantity,
            });

            await refreshCart();
            toast.success("Item added to cart");
        } catch {
            toast.error("Failed to add item");
        }
    };

    const updateItemQuantity = async (cartItemId, quantity) => {
        if (!cartItemId || quantity <= 0) return;

        try {
            await shoppingCartServices.updateCartItemQuantity(cartItemId, { quantity });
            await refreshCart();
        } catch {
            toast.error("Failed to update quantity");
        }
    };

    const removeItem = async (cartItemId) => {
        if (!cartItemId) return;

        try {
            await shoppingCartServices.removeItemFromCart(cartItemId);
            await refreshCart();
            toast.success("Item removed");
        } catch {
            toast.error("Failed to remove item");
        }
    };

    const clearCart = async () => {
        if (!walletId) return;

        try {
            await shoppingCartServices.clearCart(walletId);
            await refreshCart();
            toast.success("Cart cleared");
        } catch {
            toast.error("Failed to clear cart");
        }
    };

    const checkout = async () => {
        if (!wallet?.WalletID) {
            toast.error("Wallet not found");
            return null;
        }

        try {
            const response = await checkoutServices.checkout(wallet.WalletID);
            await refreshCart(); //cart is now empty after checkout
            return response.data.orderId;
        }
        catch (error) {
            toast.error(error.response?.data ?? "Checkout failed");
            return null;
        }
    };

    const getTotalItems = () =>
        Array.isArray(items) ? items.reduce((sum, i) => sum + i.quantity, 0) : 0;

    const getTotalPrice = () =>
        Array.isArray(items) ? items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0) : 0;


    return {
        cart,
        items,
        addToCart,
        updateItemQuantity,
        removeItem,
        clearCart,
        getTotalItems,
        getTotalPrice,
        checkout
    };
};
