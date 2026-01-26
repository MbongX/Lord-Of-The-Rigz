import React, { useState, useEffect } from 'react';
import { Icon } from "../../../assets/icons/SiteIcons.jsx";
import api from "../../../services/api/api.js";
import './AdminBackorder.css';

const AdminBackorder = () => {
    const [users, setUsers] = useState([]);
    const [products, setProducts] = useState([]);
    const [selectedUser, setSelectedUser] = useState('');
    const [selectedProduct, setSelectedProduct] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [usersRes, productsRes] = await Promise.all([
                api.get('/users'),
                api.get('/products')
            ]);
            setUsers(usersRes.data);
            setProducts(productsRes.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const handleBackorder = async (e) => {
        e.preventDefault();
        
        if (!selectedUser || !selectedProduct) {
            return alert('Please select both user and product');
        }

        const product = products.find(p => p.id === parseInt(selectedProduct));
        const user = users.find(u => u.id === parseInt(selectedUser));
        
        if (!product || !user) return;

        const totalAmount = product.price * quantity;

        try {
            setLoading(true);

            const orderData = {
                userId: user.id,
                orderItems: [{
                    productId: product.id,
                    quantity: quantity,
                    price: product.price
                }],
                totalAmount: totalAmount,
                paymentMethod: 'Wallet',
                orderStatus: 'Pending'
            };

            await api.post('/orders', orderData);
            
            await api.post(`/wallets/user/${user.id}/debit`, {
                amount: totalAmount,
                reference: `Admin Backorder: ${product.name} x${quantity}`
            });

            alert('Backorder placed successfully!');
            setSelectedUser('');
            setSelectedProduct('');
            setQuantity(1);
        } catch (error) {
            alert(error.response?.data?.message || 'Backorder failed');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-backorder">
            <div className="page-header">
                <h1>
                    <Icon name="Package" size={36} />
                    Admin Backorder
                </h1>
                <p>Place orders on behalf of users using their wallet balance</p>
            </div>

            <div className="backorder-form-container">
                <form onSubmit={handleBackorder} className="backorder-form">
                    <div className="form-group">
                        <label>
                            <Icon name="User" size={18} />
                            Select User
                        </label>
                        <select
                            value={selectedUser}
                            onChange={(e) => setSelectedUser(e.target.value)}
                            required
                        >
                            <option value="">Choose a user...</option>
                            {users.map(user => (
                                <option key={user.id} value={user.id}>
                                    {user.firstName} {user.lastName} ({user.email})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>
                            <Icon name="Package" size={18} />
                            Select Product
                        </label>
                        <select
                            value={selectedProduct}
                            onChange={(e) => setSelectedProduct(e.target.value)}
                            required
                        >
                            <option value="">Choose a product...</option>
                            {products.map(product => (
                                <option key={product.id} value={product.id}>
                                    {product.name} - R{product.price?.toFixed(2)}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>
                            <Icon name="Stack" size={18} />
                            Quantity
                        </label>
                        <input
                            type="number"
                            value={quantity}
                            onChange={(e) => setQuantity(parseInt(e.target.value))}
                            min="1"
                            required
                        />
                    </div>

                    {selectedProduct && (
                        <div className="order-summary">
                            <h3>Order Summary</h3>
                            <div className="summary-row">
                                <span>Product:</span>
                                <span>{products.find(p => p.id === parseInt(selectedProduct))?.name}</span>
                            </div>
                            <div className="summary-row">
                                <span>Unit Price:</span>
                                <span>R {products.find(p => p.id === parseInt(selectedProduct))?.price?.toFixed(2)}</span>
                            </div>
                            <div className="summary-row">
                                <span>Quantity:</span>
                                <span>{quantity}</span>
                            </div>
                            <div className="summary-row total">
                                <span>Total Amount:</span>
                                <span>R {(products.find(p => p.id === parseInt(selectedProduct))?.price * quantity).toFixed(2)}</span>
                            </div>
                        </div>
                    )}

                    <button type="submit" disabled={loading} className="btn-submit">
                        {loading ? (
                            <>
                                <div className="spinner-small" />
                                Processing...
                            </>
                        ) : (
                            <>
                                <Icon name="CheckCircle" size={20} />
                                Place Backorder
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AdminBackorder;
