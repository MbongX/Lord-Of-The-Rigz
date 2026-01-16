import { useShoppingCartProvider } from "../../context/ShoppingCartContext.jsx";
import { useAuthLegacy } from "../../context/AuthContext.jsx";
import toast from "react-hot-toast";
import {useNavigate} from "react-router-dom";
import {shoppingCartServices} from "../../services/api/ShoppingCarts/shoppingCartServices.js";

export default function CheckoutPage() {
    const {cart,refreshCart} = useShoppingCartProvider;
    const {wallet} = useAuthLegacy();
    const navigate = useNavigate();

    if (!cart || cart.items.length === 0)
    {
        return <p> Your cart is empty!</p>;
    }

    const total = cart.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

    const handleCheckout = async () => {
        try {
            await shoppingCartServices.checkout(wallet.walletID);
            toast.success("Checkout successful");
            await refreshCart();
            navigate("/orders"); //need to create the order component
        }
        catch (error)
        {
            toast.error(error.response?.data || "Checkout failed");
        }
    };

    return (
        <div classname="checkout-page">
            <h1>Checkout</h1>

            {cart.items.map(item => (
                <div key={item.productID}>
                    {item.productName} x {item.quantity}
                </div>
            ))}

            <h3>Total: R{total.toFixed(2)}</h3>

            <button className="btn btn-primary" onClick={handleCheckout}>
                Confirm Checkout
            </button>
        </div>
    );
}