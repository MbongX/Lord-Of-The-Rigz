import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useShoppingCartContext } from "../../../context/ShoppingCartContext.jsx";
import CartItem from "./CartItem.jsx";
import CheckoutModal from "../Checkout/CheckoutModal.jsx";
import toast from "react-hot-toast";
import "./CartSidebar.css"



export default function CartSidebar({ isOpen, onClose }) {
    const navigate = useNavigate();

    const {
        items,
        clearCart,
        getItemCount,
        getTotal,
        pendingOperations
    } = useShoppingCartContext();

    const [showCheckoutModal, setShowCheckoutModal] = useState(false);

    const isEmpty = !items || items.length === 0;
    const subtotal = getTotal();
    const tax = subtotal * 0.15;
    const total = subtotal + tax;

    const handleCheckoutComplete = (result) => {
        navigate(`/orders/${result.orderId}`);
        toast.success("Order placed successfully");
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
                    <h2>Shopping Cart ({getItemCount()})</h2>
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
                                onClick={() => setShowCheckoutModal(true)}
                                disabled={isEmpty || pendingOperations > 0}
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
                                onClick={handleClearCart}
                            >
                                Clear Cart
                            </button>
                        </div>
                    </>
                )}
            </aside>
            
            {/* Checkout Modal */}
            <CheckoutModal
                isOpen={showCheckoutModal}
                onClose={() => setShowCheckoutModal(false)}
                onCheckoutComplete={handleCheckoutComplete}
            />
        </>
    );
}
