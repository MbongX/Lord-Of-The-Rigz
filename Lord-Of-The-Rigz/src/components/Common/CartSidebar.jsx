import { useNavigate } from "react-router-dom";
import { useCartManager } from "../../context/useCartManager";
import CartItem from "./CartItem";
import toast from "react-hot-toast";

export default function CartSidebar({ isOpen, onClose }) {
    const navigate = useNavigate();

    const {
        items,
        clearCart,
        getTotalItems,
        getTotalPrice,
        checkout
    } = useCartManager();

    const isEmpty = items.length === 0;
    const subtotal = getTotalPrice();
    const tax = subtotal * 0.15;
    const total = subtotal + tax;

    const handleCheckout = async () => {
        if (isEmpty) {
            toast.error("Your cart is empty");
            return;
        }

        const orderId = await checkout();

        if(orderId){
        onClose();
        navigate(`/orders/${orderId}`);
        toast.success("Order placed successfully");
        }
    };

    return (
        <>
            {isOpen && <div className="cart-backdrop" onClick={onClose} />}

            <aside className={`cart-sidebar ${isOpen ? "open" : ""}`}>
                <div className="cart-header">
                    <h2>Shopping Cart ({getTotalItems()})</h2>
                    <button onClick={onClose}>✕</button>
                </div>

                {isEmpty ? (
                    <div className="cart-empty">
                        🛒 Your cart is empty
                    </div>
                ) : (
                    <>
                        <div className="cart-items">
                            {items.map(item => (
                                <CartItem
                                    key={item.cartItemId}
                                    item={item}
                                />
                            ))}
                        </div>

                        <div className="cart-footer">
                            <div className="summary-row">
                                <span>Subtotal</span>
                                <span>R{subtotal}</span>
                            </div>

                            <div className="summary-row">
                                <span>Tax (15%)</span>
                                <span>R{tax}</span>
                            </div>

                            <div className="summary-row total">
                                <span>Total</span>
                                <span>R{total}</span>
                            </div>

                            <button onClick={handleCheckout} disabled={pendingOperations > 0}>
                                Checkout
                            </button>

                            <button onClick={onClose}>
                                Continue Shopping
                            </button>

                            <button
                                className="btn-clear"
                                onClick={clearCart}
                            >
                                Clear Cart
                            </button>
                        </div>
                    </>
                )}
            </aside>
        </>
    );
}
