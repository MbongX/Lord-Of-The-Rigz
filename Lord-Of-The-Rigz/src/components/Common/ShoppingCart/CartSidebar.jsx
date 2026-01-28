import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useShoppingCartContext } from '../../../context/ShoppingCartContext';
import CartItem from './CartItem';
import CheckoutPage from './CheckoutPage';
import './CartSidebar.css';

const CartSidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { items, getTotalItems, getTotalPrice, loading } = useShoppingCartContext();
  const [showCheckout, setShowCheckout] = useState(false);

  const totalItems = getTotalItems();
  const totalPrice = getTotalPrice();

  const handleCheckout = () => {
    setShowCheckout(true);
  };

  const handleCheckoutClose = () => {
    setShowCheckout(false);
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="cartsidebar-overlay" onClick={onClose} />
      <div className={`cartsidebar-container ${isOpen ? 'cartsidebar-open' : ''}`}>
        <div className="cartsidebar-header">
          <h2>Shopping Cart</h2>
          {totalItems > 0 && <span className="cartsidebar-badge">{totalItems}</span>}
          <button className="cartsidebar-close" onClick={onClose}>×</button>
        </div>

        <div className="cartsidebar-content">
          {loading && <div className="cartsidebar-loading">Loading...</div>}
          
          {!loading && items.length === 0 && (
            <div className="cartsidebar-empty"><p>Your cart is empty</p></div>
          )}

          {!loading && items.length > 0 && (
            <>
              <div className="cartsidebar-items">
                {items.map(item => <CartItem key={item.shoppingCartItemID} item={item} />)}
              </div>

              <div className="cartsidebar-footer">
                <div className="cartsidebar-total">
                  <span>Subtotal:</span>
                  <span className="cartsidebar-total-amount">R {totalPrice.toFixed(2)}</span>
                </div>
                <button className="cyberpunk-btn cartsidebar-checkout-btn" onClick={handleCheckout}>Proceed to Checkout</button>
              </div>
            </>
          )}
        </div>
      </div>

      {showCheckout && (
        <CheckoutPage 
          isOpen={showCheckout} 
          onClose={handleCheckoutClose} 
          onSuccess={() => { handleCheckoutClose(); onClose(); }} 
        />
      )}
    </>
  );
};

export default CartSidebar;
