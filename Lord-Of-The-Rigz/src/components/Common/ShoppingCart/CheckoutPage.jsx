import React, { useState } from 'react';
import { useShoppingCart } from '../context/ShoppingCartContext';
import { useWallet } from '../context/WalletContext';
import { useAuthLegacy } from '../context/AuthContext';
import { Icon } from '../components/common/SiteIcons';
import { useNavigate } from 'react-router-dom';
import api from '../services/api/api';
import './CheckoutPage.css';

const CheckoutPage = () => {
    const { items, getTotal, clearCart } = useShoppingCart();
    const { wallet, debit } = useWallet();
    const { user } = useAuthLegacy();
    const navigate = useNavigate();
    const [paymentMethod, setPaymentMethod] = useState('wallet');
    const [loading, setLoading] = useState(false);

    const total = getTotal();
    const canPayWithWallet = wallet && wallet.balance >= total;

    const handleCheckout = async () => {
        if (paymentMethod === 'wallet' && !canPayWithWallet) {
            alert(`Insufficient wallet balance. You need R${(total - wallet.balance).toFixed(2)} more.`);
            return;
        }

        try {
            setLoading(true);

            const orderData = {
                userId: user.userId || user.sub,
                orderItems: items.map(item => ({
                    productId: item.id,
                    quantity: item.quantity,
                    price: item.price
                })),
                totalAmount: total,
                paymentMethod: paymentMethod === 'wallet' ? 'Wallet' : 'Card',
                orderStatus: 'Pending'
            };

            const response = await api.post('/orders', orderData);

            if (paymentMethod === 'wallet') {
                await debit(total, `Order #${response.data.id} - ${items.length} items`);
            }

            clearCart();
            alert('Order placed successfully!');
            navigate('/orders');
        } catch (error) {
            console.error('Checkout error:', error);
            alert(error.response?.data?.message || 'Checkout failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="checkout-page">
            <h1>
                <Icon name="ShoppingCart" size={32} weight="duotone" />
                Checkout
            </h1>

            <div className="checkout-content">
                <div className="order-summary">
                    <h2>Order Summary</h2>
                    {items.map(item => (
                        <div key={item.id} className="summary-item">
                            <span>{item.name} x{item.quantity}</span>
                            <span>R {(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                    ))}
                    <div className="summary-total">
                        <span>Total:</span>
                        <span>R {total.toFixed(2)}</span>
                    </div>
                </div>

                <div className="payment-section">
                    <h2>Payment Method</h2>
                    
                    <div className="payment-options">
                        <label className={`payment-option ${paymentMethod === 'wallet' ? 'active' : ''}`}>
                            <input
                                type="radio"
                                value="wallet"
                                checked={paymentMethod === 'wallet'}
                                onChange={() => setPaymentMethod('wallet')}
                            />
                            <Icon name="Wallet" size={24} />
                            <div>
                                <span>Wallet Balance</span>
                                <span className="balance">R {wallet?.balance?.toFixed(2) || '0.00'}</span>
                            </div>
                            {!canPayWithWallet && (
                                <span className="insufficient">Insufficient balance</span>
                            )}
                        </label>

                        <label className={`payment-option ${paymentMethod === 'card' ? 'active' : ''}`}>
                            <input
                                type="radio"
                                value="card"
                                checked={paymentMethod === 'card'}
                                onChange={() => setPaymentMethod('card')}
                            />
                            <Icon name="CreditCard" size={24} />
                            <span>Credit/Debit Card</span>
                        </label>
                    </div>

                    <button 
                        onClick={handleCheckout} 
                        disabled={loading || (paymentMethod === 'wallet' && !canPayWithWallet)}
                        className="btn-place-order"
                    >
                        {loading ? (
                            <>
                                <div className="spinner-small" />
                                Processing...
                            </>
                        ) : (
                            <>
                                <Icon name="CheckCircle" size={20} />
                                Place Order - R {total.toFixed(2)}
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CheckoutPage;
