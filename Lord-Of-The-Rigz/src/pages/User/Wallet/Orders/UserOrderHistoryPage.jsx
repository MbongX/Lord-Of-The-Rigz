import React, { useState, useEffect } from 'react';
import { useOrderContext } from '../contexts/OrderContext';
import { useWalletContext } from '../contexts/WalletContext';
import OrderDetailsModal from '../components/Admin/OrderDetailsModal';
import './UserOrderHistoryPage.css';
import { Package, Eye, RefreshCw, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';

const UserOrderHistoryPage = () => {
    const { orders, loading, err, getOrdersByWalletId, getOrderById } = useOrderContext();
    const { wallet } = useWalletContext(); // need to implement => Done
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [statusFilter, setStatusFilter] = useState('All');

    useEffect(() => {
        console.log('UserOrderHistoryPage mounted');
        if (wallet?.walletAccountID) {
            fetchUserOrders();
        }
    }, [wallet]);

    const fetchUserOrders = async () => {
        if (!wallet?.walletAccountID) {
            toast.error('No wallet found');
            return;
        }

        try {
            await getOrdersByWalletId(wallet.walletAccountID);
        } catch (error) {
            console.error('Error fetching user orders:', error);
        }
    };

    const handleViewDetails = async (orderId) => {
        try {
            const orderDetails = await getOrderById(orderId);
            setSelectedOrder(orderDetails);
            setShowModal(true);
        } catch (error) {
            console.error('Error fetching order details:', error);
            toast.error('Failed to load order details');
        }
    };

    // Filter orders by status
    const filteredOrders = orders.filter((order) => {
        return statusFilter === 'All' || order.status === statusFilter;
    });

    const getStatusBadgeClass = (status) => {
        const statusMap = {
            Paid: 'status-paid',
            Processing: 'status-processing',
            Shipped: 'status-shipped',
            Delivered: 'status-delivered',
            Cancelled: 'status-cancelled',
        };
        return statusMap[status] || 'status-default';
    };

    if (loading && orders.length === 0) {
        return (
            <div className="loading-container">
                <RefreshCw className="spin" size={48} />
                <p>Loading your orders...</p>
            </div>
        );
    }

    return (
        <div className="user-order-history-page">
            <div className="page-header">
                <div className="header-left">
                    <ShoppingBag size={32} />
                    <div>
                        <h1>My Orders</h1>
                        <p className="subtitle">Track and view your order history</p>
                    </div>
                </div>
                <button className="btn-refresh" onClick={fetchUserOrders} disabled={loading}>
                    <RefreshCw size={18} className={loading ? 'spin' : ''} />
                    Refresh
                </button>
            </div>

            {/* Status Filter */}
            <div className="order-filters">
                <div className="filter-tabs">
                    {['All', 'Paid', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((status) => (
                        <button
                            key={status}
                            className={`filter-tab ${statusFilter === status ? 'active' : ''}`}
                            onClick={() => setStatusFilter(status)}
                        >
                            {status}
                            {status === 'All' && (
                                <span className="count">({orders.length})</span>
                            )}
                            {status !== 'All' && (
                                <span className="count">
                                    ({orders.filter((o) => o.status === status).length})
                                </span>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Error Message */}
            {err && (
                <div className="error-banner">
                    <p>{err}</p>
                </div>
            )}

            {/* Orders List */}
            <div className="orders-list">
                {filteredOrders.length === 0 ? (
                    <div className="no-orders">
                        <Package size={64} />
                        <h3>No orders found</h3>
                        <p>You haven't placed any orders yet.</p>
                    </div>
                ) : (
                    filteredOrders.map((order) => (
                        <div key={order.orderID} className="order-card">
                            <div className="order-card-header">
                                <div className="order-id-section">
                                    <span className="order-label">Order</span>
                                    <span className="order-id">#{order.orderID}</span>
                                </div>
                                <span className={`status-badge ${getStatusBadgeClass(order.status)}`}>
                                    {order.status}
                                </span>
                            </div>

                            <div className="order-card-body">
                                <div className="order-info">
                                    <div className="info-row">
                                        <span className="info-label">Date:</span>
                                        <span className="info-value">
                                            {new Date(order.createdDateTime).toLocaleDateString('en-ZA', {
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric',
                                            })}
                                        </span>
                                    </div>
                                    <div className="info-row">
                                        <span className="info-label">Items:</span>
                                        <span className="info-value">{order.itemCount} items</span>
                                    </div>
                                    <div className="info-row">
                                        <span className="info-label">Total:</span>
                                        <span className="info-value total-amount">
                                            R{order.totalAmount.toFixed(2)}
                                        </span>
                                    </div>
                                </div>

                                <button
                                    className="btn-view-order"
                                    onClick={() => handleViewDetails(order.orderID)}
                                >
                                    <Eye size={18} />
                                    View Details
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Order Details Modal */}
            {showModal && selectedOrder && (
                <OrderDetailsModal
                    order={selectedOrder}
                    onClose={() => {
                        setShowModal(false);
                        setSelectedOrder(null);
                    }}
                    onStatusUpdate={null} // User cannot update status
                    onCancel={null} // User cannot cancel from modal
                />
            )}
        </div>
    );
};

export default UserOrderHistoryPage;