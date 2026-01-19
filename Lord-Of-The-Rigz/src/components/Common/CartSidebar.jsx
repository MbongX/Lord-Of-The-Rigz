import { useNavigate } from "react-router-dom";
import { useCartManager } from "../../context/useCartManager";
import CartItem from "./CartItem";
import toast from "react-hot-toast";
import { PrimeIcons } from 'primereact/api';


export default function CartSidebar({ isOpen, onClose }) {
    const navigate = useNavigate();

    const {
        items,
        clearCart,
        getTotalItems,
        getTotalPrice,
        checkout
    } = useCartManager();

    const isEmpty = !items || items.length === 0;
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

    const handleClearCart = async () => {
        if (window.confirm('Are you sure you want to clear your cart?')) {
            await clearCart()
            toast.success('Cart cleared!')
        }
    }

    return (
        <>
            {isOpen && <div className="cart-backdrop" onClick={onClose} />}

            <aside className={`cart-sidebar ${isOpen ? "open" : ""}`}>
                {/* Header */}
                <div className="cart-header">
                    <h2>Shopping Cart ({getTotalItems()})</h2>
                    <button onClick={onClose} aria-label="Close cart"  >
                    x
                    </button>
                </div>

                {isEmpty ? (
                    <div className="cart-empty">
                        <i className="pi pi-shopping-cart"></i>
                        Your cart is empty
                        <p className="empty-hint">Add products to get started!</p>
                    </div>
                ) : (
                    <>
                        <div className="cart-items">
                            {items.map(item => (
                                <CartItem
                                    key={item.productId}
                                    item={item}
                                />
                            ))}
                        </div>

                        <div className="cart-foooter">
                            <div className="cart-summary">
                                <div className="summary-row">
                                    <span>Subtotal</span>
                                    <span>R{subtotal || 0}</span>
                                </div>

                                <div className="summary-row">
                                    <span>Tax (15%)</span>
                                    <span>R{tax || 0}</span>
                                </div>

                                <div className="summary-row total">
                                    <span>Total</span>
                                    <span>R{total}</span>
                                </div>

                            </div>


                            <button
                                className="btn btn-checkout"
                                onClick={handleCheckout}
                                >
                                Checkout
                            </button>

                            <button
                                className="btn btn-continue"
                                onClick={onClose}>
                                Continue Shopping
                            </button>

                            <button
                                className="btn btn-clear"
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
