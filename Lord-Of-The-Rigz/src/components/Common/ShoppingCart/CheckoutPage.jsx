import React, { useState, useEffect } from 'react';
import {useShoppingCartContext} from "../../../context/ShoppingCartContext";
import { useWalletContext } from '../../../context/WalletContext';
import Modal from '../Modal';
import './CheckoutPage.css';

const CheckoutPage = ({ isOpen, onClose, onSuccess }) => {
  const { cart, cartItems, cartSubtotal, checkout } = useShoppingCartContext();
  const { wallet, refreshWallet } = useWalletContext();
  const [deliveryOption, setDeliveryOption] = useState('PICKUP');
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);

  const getDeliveryFee = () => {
    if (deliveryOption === 'PICKUP') return 0;
    return cartSubtotal >= 5000 ? 250 : 75;
  };

  const deliveryFee = getDeliveryFee();
  const totalAmount = cartSubtotal + deliveryFee;
  const hasSufficientBalance = wallet?.balance >= totalAmount;

  useEffect(() => {
    if (isOpen) {
      setShowDeliveryModal(true);
    }
  }, [isOpen]);

  const handleDeliveryConfirm = () => {
    setShowDeliveryModal(false);
  };

  const handleCheckout = async () => {
    if (!hasSufficientBalance) {
      setError('Insufficient wallet balance. Please top up your wallet.');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      await checkout(deliveryOption);
      await refreshWallet();
      alert(`Order placed successfully!`);
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error('Checkout error:', err);
      setError(err.message || 'Checkout failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <Modal isOpen={showDeliveryModal} onClose={() => setShowDeliveryModal(false)}>
        <div className="checkoutpage-delivery-modal">
          <h2>Select Delivery Option</h2>
          <div className="checkoutpage-delivery-options">
            <label className={`checkoutpage-delivery-option ${deliveryOption === 'PICKUP' ? 'selected' : ''}`}>
              <input type="radio" name="delivery" value="PICKUP" checked={deliveryOption === 'PICKUP'} onChange={(e) => setDeliveryOption(e.target.value)} />
              <div className="checkoutpage-option-content">
                <h3>Pick-up / Collection</h3>
                                <p>Free - Collect from our store</p>
              </div>
            </label>
            <label className={`checkoutpage-delivery-option ${deliveryOption === 'DELIVERY' ? 'selected' : ''}`}>
              <input type="radio" name="delivery" value="DELIVERY" checked={deliveryOption === 'DELIVERY'} onChange={(e) => setDeliveryOption(e.target.value)} />
              <div className="checkoutpage-option-content">
                <h3>Delivery</h3>
                <p>{cartSubtotal >= 5000 ? 'R 250.00 - Includes delivery insurance for high-value orders' : 'R 75.00 - Standard delivery'}</p>
              </div>
            </label>
          </div>
          <button className="cyberpunk-btn checkoutpage-confirm-btn" onClick={handleDeliveryConfirm}>Confirm Selection</button>
        </div>
      </Modal>

      <div className="checkoutpage-overlay" onClick={onClose} />
      <div className="checkoutpage-container">
        <div className="checkoutpage-header">
          <h2>Checkout</h2>
          <button className="checkoutpage-close" onClick={onClose}>×</button>
        </div>
        <div className="checkoutpage-content">
          <div className="checkoutpage-section">
            <h3>Order Summary</h3>
            <div className="checkoutpage-items">
              {cartItems.map(item => (
                <div key={item.shoppingCartItemID} className="checkoutpage-item">
                  <span>{item.product?.productName} x {item.quantity}</span>
                  <span>R {(item.unitPrice * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="checkoutpage-section">
            <h3>Delivery Information</h3>
            <div className="checkoutpage-delivery-info">
              <div className="checkoutpage-info-row">
                <span>Delivery Method:</span>
                <span className="checkoutpage-delivery-method">{deliveryOption === 'PICKUP' ? 'Pick-up / Collection' : 'Delivery'}</span>
              </div>
              <button className="cyberpunk-btn-secondary checkoutpage-change-btn" onClick={() => setShowDeliveryModal(true)}>Change Delivery Option</button>
            </div>
          </div>
          <div className="checkoutpage-section">
            <h3>Payment Summary</h3>
            <div className="checkoutpage-payment">
              <div className="checkoutpage-payment-row"><span>Subtotal:</span><span>R {cartSubtotal.toFixed(2)}</span></div>
              <div className="checkoutpage-payment-row"><span>Delivery Fee:</span><span>R {deliveryFee.toFixed(2)}</span></div>
              <div className="checkoutpage-payment-row checkoutpage-total"><span>Total:</span><span>R {totalAmount.toFixed(2)}</span></div>
              <div className="checkoutpage-payment-row checkoutpage-balance">
                <span>Wallet Balance:</span>
                <span className={hasSufficientBalance ? 'sufficient' : 'insufficient'}>R {wallet?.balance?.toFixed(2) || '0.00'}</span>
              </div>
            </div>
          </div>
          {error && <div className="checkoutpage-error">{error}</div>}
          <div className="checkoutpage-actions">
            <button className="cyberpunk-btn-secondary" onClick={onClose} disabled={isProcessing}>Cancel</button>
            <button className="cyberpunk-btn" onClick={handleCheckout} disabled={isProcessing || !hasSufficientBalance}>{isProcessing ? 'Processing...' : 'Complete Order'}</button>
          </div>
        </div>
      </div>
    </>
  );
};

export default CheckoutPage;
