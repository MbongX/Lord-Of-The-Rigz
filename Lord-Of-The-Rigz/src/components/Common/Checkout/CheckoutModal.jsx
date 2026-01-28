import React, { useState } from 'react';
import { useShoppingCartContext } from '../../../context/ShoppingCartContext.jsx';
import { useAuthLegacy } from '../../../context/AuthContext.jsx';
import './CheckoutModal.css';

export default function CheckoutModal({ isOpen, onClose, onCheckoutComplete }) {
    const { getTotal, checkout, pendingOperations } = useShoppingCartContext();
    const { wallet } = useAuthLegacy();
    
    const [deliveryOption, setDeliveryOption] = useState('pickup');
    const [isProcessing, setIsProcessing] = useState(false);
    
    const subtotal = getTotal();
    // UI-only delivery cost display (authoritative calc is in context)
    const deliveryCost = deliveryOption === 'delivery' ? (subtotal > 5000 ? 250 : 75) : 0;
    const total = subtotal + deliveryCost;
    
    const handleCheckout = async () => {
        if (pendingOperations > 0) {
            return;
        }
        
        // Validate wallet balance
        if (wallet?.Balance < total) {
            alert(`Insufficient balance. You need R${total.toFixed(2)} but only have R${wallet?.Balance?.toFixed(2) || '0.00'}`);
            return;
        }
        
        setIsProcessing(true);
        try {
            const result = await checkout(deliveryOption);
            if (result) {
                onCheckoutComplete(result);
                onClose();
            }
        } catch (error) {
            console.error('Checkout failed:', error);
        } finally {
            setIsProcessing(false);
        }
    };
    
    if (!isOpen) return null;
    
    return (
        <div className="checkout-modal-overlay">
            <div className="checkout-modal">
                <div className="checkout-modal-header">
                    <h2>Checkout</h2>
                    <button onClick={onClose} className="close-btn">×</button>
                </div>
                
                <div className="checkout-modal-content">
                    {/* Order Summary */}
                    <div className="order-summary">
                        <h3>Order Summary</h3>
                        <div className="summary-row">
                            <span>Subtotal:</span>
                            <span>R{subtotal.toFixed(2)}</span>
                        </div>
                        
                        {/* Delivery Options */}
                        <div className="delivery-options">
                            <h4>Delivery Options</h4>
                            <label className="delivery-option">
                                <input
                                    type="radio"
                                    name="delivery"
                                    value="pickup"
                                    checked={deliveryOption === 'pickup'}
                                    onChange={(e) => setDeliveryOption(e.target.value)}
                                />
                                <div className="option-details">
                                    <span className="option-name">Pickup/Collection</span>
                                    <span className="option-cost">Free</span>
                                </div>
                            </label>
                            
                            <label className="delivery-option">
                                <input
                                    type="radio"
                                    name="delivery"
                                    value="delivery"
                                    checked={deliveryOption === 'delivery'}
                                    onChange={(e) => setDeliveryOption(e.target.value)}
                                />
                                <div className="option-details">
                                    <span className="option-name">Delivery</span>
                                    <span className="option-cost">
                                        R{deliveryCost.toFixed(2)}
                                        {subtotal > 5000 && (
                                            <small className="delivery-note">
                                                (Includes delivery insurance)
                                            </small>
                                        )}
                                    </span>
                                </div>
                            </label>
                        </div>
                        
                        <div className="summary-row delivery-row">
                            <span>Delivery:</span>
                            <span>R{deliveryCost.toFixed(2)}</span>
                        </div>
                        
                        <div className="summary-row total-row">
                            <span>Total:</span>
                            <span>R{total.toFixed(2)}</span>
                        </div>
                    </div>
                    
                    {/* Wallet Balance */}
                    <div className="wallet-balance">
                        <h4>Wallet Balance</h4>
                        <div className="balance-display">
                            <span className="balance-amount">R{wallet?.Balance?.toFixed(2) || '0.00'}</span>
                            {wallet?.Balance < total && (
                                <span className="insufficient-funds">
                                    Insufficient funds
                                </span>
                            )}
                        </div>
                    </div>
                </div>
                
                <div className="checkout-modal-footer">
                    <button
                        onClick={onClose}
                        className="btn-cancel"
                        disabled={isProcessing}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleCheckout}
                        className="btn-checkout"
                        disabled={isProcessing || pendingOperations > 0 || wallet?.Balance < total}
                    >
                        {isProcessing ? 'Processing...' : 'Complete Checkout'}
                    </button>
                </div>
            </div>
        </div>
    );
}
