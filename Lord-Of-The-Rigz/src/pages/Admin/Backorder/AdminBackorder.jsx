import React, { useState, useEffect } from 'react';
import { Icon } from "../../../assets/icons/SiteIcons.jsx";
import api from "../../../services/api/api.js";
import {useProductContext} from "../../../context/ProductContext.jsx";
import {useUsersContext} from "../../../context/UsersContext.jsx";
import {useWalletContext} from "../../../context/WalletContext.jsx";
import {useOrderContext} from "../../../context/OrderContext.jsx";
import {useShoppingCartContext} from "../../../context/ShoppingCartContext.jsx";

import './AdminBackorder.css';

const AdminBackorder = () => {

    const {
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        getTotal,
        getItemCount,
    } = useShoppingCartContext();

    const {
        orders,
        getAllOrders,
        getOrderById,
        getOrdersByWalletId,
        checkout,
        cancelOrder,
        updateOrderStatus,
    } = useOrderContext();

    const {
        products:globalProducts,
        getAllProducts,
        getProductById: getProductsById,
        registerNewProduct: registerProduct,
        updateProduct,
        deleteProduct: deleteProductByID,
    } = useProductContext();

    const {
        users:globalUsers,
        error,
        getAllUsers,
        getUserById,
        getUserByEmail,
        loginUser,
        registerUser,
        updateUserById,
        updateAccountStatus
    } = useUsersContext();

    const {
        wallet: authWallet,
        transactions,
        refreshWallet,
        loadTransactions,
        topUp,
        debit,
        getAllWallets,
        getWalletByUserId,
        getWalletTransactionsByWalletId,
        getWalletById,
        createNewUserWallet
    } = useWalletContext();

    const [users, setUsers] = useState([]);
    const [products, setProducts] = useState([]);
    const [selectedUser, setSelectedUser] = useState('');
    const [selectedProduct, setSelectedProduct] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(false);

    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-ZA', {
            style: 'currency',
            currency: 'ZAR',
        }).format(price);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {

            const usersRes = await getAllUsers();
            const productsRes = await getAllProducts();

           /* const [usersRes, productsRes] = await Promise.all([
                api.get('/users'),
                api.get('/products')
            ]); */
            console.log("DEBUG :: -=:Dumping Products from Admin Back Order Component:=-");
            console.log(productsRes)
            //normalizing the data
            const normalizedUsers =
                Array.isArray(usersRes) ? usersRes :
                    Array.isArray(usersRes?.data) ? usersRes.data :
                        [];

            const normalizedProducts =
                Array.isArray(productsRes) ? productsRes :
                    Array.isArray(productsRes?.data) ? productsRes.data :
                        [];

            console.log("-=: Dumping the Users from AdminBackOrder :=-");
            console.log(normalizedUsers);

            setUsers(normalizedUsers);

            console.log("-=: Dumping the Products from AdminBackOrder :=-");
            console.log(normalizedProducts);

            setProducts(normalizedProducts);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const handleBackorder = async (e) => {
        e.preventDefault();
        
        if (!selectedUser || !selectedProduct) {
            return alert('Please select both user and product');
        }

        const product = products.find(p => p.productID === parseInt(selectedProduct)?.productID);
        const user = users.find(u => u.userID === parseInt(selectedUser)?.userID);
        
        if (!product || !user) return;

        const totalAmount = product.price * quantity;

        try {
            setLoading(true);

            //check wallet balance
            const selectedUserWallet = await getWalletByUserId(selectedUser.userID);
            console.log("DEBUG : -=: Dumping selected User's wallet data :=-");
            console.log(selectedUserWallet);

            if(!selectedUserWallet) return `No Wallet found for ${selectedUser.username}`;

            const userWalletBalance = selectedUserWallet.balance;

            if (userWalletBalance < totalAmount) return alert('Insufficient Funds! Kindly top-up');

            const orderData = {
                userId: user.userID,
                orderItems: [{
                    productId: product.productID,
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
                    <Icon name="PackageIcon" size={36} />
                    Admin Backorder
                </h1>
                <p>Place orders on behalf of users using their wallet balance</p>
            </div>

            <div className="backorder-form-container">
                <form onSubmit={handleBackorder} className="backorder-form">
                    <div className="form-group">
                        <label>
                            <Icon name="UserIcon" size={18} />
                            Select User
                        </label>
                        <select
                            value={selectedUser}
                            onChange={(e) => setSelectedUser(e.target.value)}
                            required
                        >
                            <option value="">Choose a user...</option>
                            {users.map(user => (
                                <option key={user.userID} value={user.userID}>
                                    {user.firstname} {user.lastname} ({user.emailAddress})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>
                            <Icon name="PackageIcon" size={18} />
                            Select Product
                        </label>
                        <select
                            value={selectedProduct}
                            onChange={(e) => setSelectedProduct(e.target.value)}
                            required
                        >
                            <option value="">Choose a product...</option>
                            {products.map(product => (
                                <option key={product.productID} value={product.productID}>
                                    {product.productName} - R{product.price?.toFixed(2)}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>
                            <Icon name="StackIcon" size={18} />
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
                                <span>{products.find(p => p.productID === parseInt(selectedProduct))?.productName}</span>
                            </div>
                            <div className="summary-row">
                                <span>Unit Price:</span>
                                <span>R {products.find(p => p.productID === parseInt(selectedProduct))?.price?.toFixed(2)}</span>
                            </div>
                            <div className="summary-row">
                                <span>Quantity:</span>
                                <span>{quantity}</span>
                            </div>
                            <div className="summary-row total">
                                <span>Total Amount:</span>
                                <span> {  formatPrice((products.find(p => p.productID === parseInt(selectedProduct))?.price * quantity).toFixed(2)) }</span>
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
                                <Icon name="CheckCircleIcon" size={20} />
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
