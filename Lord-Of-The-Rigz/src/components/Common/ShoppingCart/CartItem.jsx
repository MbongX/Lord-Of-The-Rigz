import React, { useState } from 'react';
import {useShoppingCartContext} from "../../../context/ShoppingCartContext";
import './CartItem.css';

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useShoppingCartContext();
  const [isUpdating, setIsUpdating] = useState(false);

  const handleQuantityChange = async (newQuantity) => {
    if (newQuantity < 0) return;
    
    setIsUpdating(true);
    try {
      const result = await updateQuantity(item.shoppingCartItemID, newQuantity);
      if (!result.success) {
        alert(result.error || 'Failed to update quantity');
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRemove = async () => {
    if (!window.confirm('Remove this item from cart?')) return;
    
    setIsUpdating(true);
    try {
      const result = await removeFromCart(item.shoppingCartItemID);
      if (!result.success) {
        alert(result.error || 'Failed to remove item');
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const itemTotal = (item.unitPrice * item.quantity).toFixed(2);

  return (
    <div className="cartitem-container">
      <div className="cartitem-image">
        <img src={item.product?.productImage || '/placeholder.png'} alt={item.product?.productName} />
      </div>
      
      <div className="cartitem-details">
        <h4 className="cartitem-name">{item.product?.productName}</h4>
        <p className="cartitem-price">R {item.unitPrice.toFixed(2)}</p>
        
        <div className="cartitem-quantity">
          <button 
            className="cyberpunk-btn cartitem-qty-btn"
            onClick={() => handleQuantityChange(item.quantity - 1)}
            disabled={isUpdating}
          >
            -
          </button>
          <span className="cartitem-qty-value">{item.quantity}</span>
          <button 
            className="cyberpunk-btn cartitem-qty-btn"
            onClick={() => handleQuantityChange(item.quantity + 1)}
            disabled={isUpdating || item.quantity >= item.product?.stockQuantity}
          >
            +
          </button>
        </div>
        
        <p className="cartitem-stock">
          {item.product?.stockQuantity - item.quantity} remaining in stock
        </p>
      </div>
      
      <div className="cartitem-actions">
        <p className="cartitem-total">R {itemTotal}</p>
        <button 
          className="cyberpunk-btn-danger cartitem-remove"
          onClick={handleRemove}
          disabled={isUpdating}
        >
          Remove
        </button>
      </div>
    </div>
  );
};

export default CartItem;
