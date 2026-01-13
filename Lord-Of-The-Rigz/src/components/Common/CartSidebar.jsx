import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartManager } from "../../context/useCartManager.jsx"
import toast from 'react-hot-toast';
import './CartSidebar.css';
import {useShoppingCartContext} from "../../context/ShoppingCartContext.jsx";
import {useAuthLegacy} from "../../context/AuthContext.jsx";


const CartSidebar = ({ isOpen, onClose }) => {
    const navigate = useNavigate()
    const {
        token,
        user,
        wallet,
        loading,
        isAuthenticated,
        login,
        register,
        logout,
        refresh,
        topUp,
        setWallet
    } = useAuthLegacy();
    // ✅ Updated to use new context
    const {
        currentCartItems,
        cartTotal,
        itemCount,
        pendingOperations,
        removeFromCart,
        updateCartItemQuantity,
        clearCart,
        isCartEmpty
    } = useShoppingCartContext();


    const handleCheckout = () => {
        if (isCartEmpty) {
            toast.error('Your cart is empty!');
            return
        }
        onClose()
        navigate('/checkout')
    }

    const handleClearCart = async () => {
        if (window.confirm('Are you sure you want to clear your cart?')) {
            await clearCart()
            toast.success('Cart cleared!')
        }
    }

    // ✅ Calculate tax (15%)
    const taxAmount = cartTotal * 0.15;
    const totalWithTax = cartTotal + taxAmount;

    return (
        <>
            {/* Backdrop */}
            {isOpen && <div className="cart-backdrop" onClick={onClose}></div>}

            {/* Sidebar */}
            <aside className={`cart-sidebar ${isOpen ? 'open' : ''}`}>

                {/* Header */}
                <div className="cart-header">
                    <h2>Shopping Cart ({itemCount || 0})</h2>
                    <button
                        className="cart-close"
                        onClick={onClose}
                        disabled={pendingOperations > 0}
                        aria-label="Close cart"
                    >
                        ✕
                    </button>
                </div>

                {/* Empty State OR Cart Items */}
                {isCartEmpty ? (
                    <div className="cart-empty">
                        <p>🛒 Your cart is empty</p>
                        <p className="empty-hint">Add products to get started!</p>
                    </div>
                ) : (
                    <>
                        {/* Cart Items List */}
                        <div className="cart-items">
                            {currentCartItems.map((item) => (
                                <div
                                    key={item.productID}
                                    className="cart-item"
                                    style={{ opacity: pendingOperations > 0 ? 0.6 : 1 }}
                                >
                                    {/* Product Image */}
                                    {item.productImage && (
                                        <img
                                            src={item.productImage}
                                            alt={item.productName}
                                            className="item-image"
                                        />
                                    )}

                                    {/* Item Details */}
                                    <div className="item-details">
                                        <h4>{item.productName}</h4>

                                        {/* Category (NEW) */}
                                        {item.category && (
                                            <p className="item-category">{item.category}</p>
                                        )}

                                        <p className="item-price">
                                            R{(item.price || 0).toLocaleString()}
                                        </p>

                                        {/* Quantity Controls */}
                                        <div className="item-quantity">
                                            {/* Decrease Button */}
                                            <button
                                                className="qty-btn"
                                                onClick={() => {
                                                    const newQty = Math.max(1, (item.quantity || 1) - 1)
                                                    updateCartItemQuantity(item.productID, newQty)
                                                }}
                                                disabled={
                                                    pendingOperations > 0 ||
                                                    (item.quantity || 1) === 1
                                                }
                                                title="Decrease quantity"
                                            >
                                                −
                                            </button>

                                            {/* Quantity Display (CHANGED: was input, now span) */}
                                            <span className="qty-display">
                        {item.quantity || 1}
                      </span>

                                            {/* Increase Button */}
                                            <button
                                                className="qty-btn"
                                                onClick={() => {
                                                    const newQty = (item.quantity || 1) + 1
                                                    updateCartItemQuantity(item.productID, newQty)
                                                }}
                                                disabled={pendingOperations > 0}
                                                title="Increase quantity"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>

                                    {/* Item Actions */}
                                    <div className="item-actions">
                                        <p className="item-subtotal">
                                            R{((item.price || 0) * (item.quantity || 1)).toLocaleString()}
                                        </p>
                                        <button
                                            className="btn-remove"
                                            onClick={() => {
                                                removeFromCart(item.productID)
                                                toast.success('Item removed!')
                                            }}
                                            disabled={pendingOperations > 0}
                                            title="Remove from cart"
                                            aria-label={`Remove ${item.productName} from cart`}
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Cart Footer */}
                        <div className="cart-footer">
                            {/* Cart Summary */}
                            <div className="cart-summary">
                                <div className="summary-row">
                                    <span>Subtotal:</span>
                                    <span>R{cartTotal || 0.00}</span>
                                </div>

                                {/* Tax (15%) - NEW */}
                                <div className="summary-row">
                                    <span>Tax (15%):</span>
                                    <span>R{taxAmount || 0.00 }</span>
                                </div>

                                {/* Total with Tax */}
                                <div className="summary-row total">
                                    <span>Total:</span>
                                    <span>R{totalWithTax || 0.00}</span>
                                </div>

                                {/* Item Count - NEW */}
                                <div className="summary-row" style={{
                                    fontSize: '12px',
                                    color: 'rgba(0, 255, 0, 0.6)'
                                }}>
                                    <span>{itemCount || 0} item(s)</span>
                                </div>
                            </div>

                            {/* Loading Indicator - NEW */}
                            {pendingOperations > 0 && (
                                <div style={{
                                    textAlign: 'center',
                                    color: 'rgba(0, 255, 0, 0.6)',
                                    fontSize: '12px',
                                    marginBottom: '10px',
                                    animation: 'pulse 1s infinite'
                                }}>
                                    ⏳ Updating cart...
                                </div>
                            )}

                            {/* Checkout Button */}
                            <button
                                className="btn btn-checkout"
                                onClick={handleCheckout}
                                disabled={pendingOperations > 0}
                            >
                                Proceed to Checkout
                            </button>

                            {/* Continue Shopping Button */}
                            <button
                                className="btn btn-continue"
                                onClick={onClose}
                                disabled={pendingOperations > 0}
                            >
                                Continue Shopping
                            </button>

                            {/* Clear Cart Button - NEW */}
                            <button
                                className="btn btn-clear"
                                onClick={handleClearCart}
                                disabled={pendingOperations > 0}
                            >
                                Clear Cart
                            </button>
                        </div>
                    </>
                )}
            </aside>
        </>
    )
}

export default CartSidebar
