import React, { useState, useEffect } from 'react';
import { useOrderContext } from '../../contexts/OrderContext';
import OrderDetailsModal from '../../components/Admin/OrderDetailsModal';
import './AdminOrdersPage.css';
import { Package, Search, Eye, XCircle, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminOrdersPage = () => {
    const { orders, loading, err, getAllOrders, getOrderById, cancelOrder, updateOrderStatus } = useOrderContext();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        console.log('AdminOrdersPage mounted');
        getAllOrders();
    }, [getAllOrders]);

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

    const handleCancelOrder = async (orderId) => {
        if (!window.confirm('Are you sure you want to cancel this order? This will refund the wallet.')) {
            return;
        }

        try {
            await cancelOrder(orderId);
            toast.success('Order cancelled successfully and wallet refunded');
            getAllOrders(); // Refresh list

            // Update modal if open
            if (selectedOrder?.orderID === orderId) {
                const updatedOrder = await getOrderById(orderId);
                setSelectedOrder(updatedOrder);
            }
        } catch (error) {
            toast.error(err || 'Failed to cancel order');
        }
    };

    const handleStatusUpdate = async (orderId, newStatus) => {
        try {
            await updateOrderStatus(orderId, newStatus);
            toast.success(`Order status updated to ${newStatus}`);
            getAllOrders(); // Refresh list

            // Update modal if open
            if (selectedOrder?.orderID === orderId) {
                const updatedOrder = await getOrderById(orderId);
                setSelectedOrder(updatedOrder);
            }
        } catch (error) {
            toast.error(err || 'Failed to update status');
        }
    };

    // Filter orders
    const filteredOrders = orders.filter((order) => {
        const matchesSearch =
            order.orderID.toString().includes(searchTerm) ||
            order.walletAccountID.toString().includes(searchTerm);
        const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
        return matchesSearch && matchesStatus;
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
                <p>Loading orders...</p>
            </div>
        );
    }

    return (
        <div className="admin-orders-page">
            <div className="page-header">
                <div className="header-left">
                    <Package size={32} />
                    <h1>Order Management</h1>
                </div>
                <button className="btn-refresh" onClick={getAllOrders} disabled={loading}>
                    <RefreshCw size={18} className={loading ? 'spin' : ''} />
                    Refresh
                </button>
            </div>

            {/* Filters */}
            <div className="orders-filters">
                <div className="search-box">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search by Order ID or Wallet ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="filter-group">
                    <label>Status:</label>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="All">All</option>
                        <option value="Paid">Paid</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                    </select>
                </div>
            </div>

            {/* Error Message */}
            {err && (
                <div className="error-banner">
                    <p>{err}</p>
                </div>
            )}

            {/* Orders Table */}
            <div className="orders-table-container">
                {filteredOrders.length === 0 ? (
                    <div className="no-orders">
                        <Package size={64} />
                        <p>No orders found</p>
                    </div>
                ) : (
                    <table className="orders-table">
                        <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Wallet ID</th>
                            <th>Items</th>
                            <th>Total Amount</th>
                            <th>Status</th>
                            <th>Date</th>
                            <th>Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {filteredOrders.map((order) => (
                            <tr key={order.orderID}>
                                <td className="order-id">#{order.orderID}</td>
                                <td>#{order.walletAccountID}</td>
                                <td>{order.itemCount} items</td>
                                <td className="amount">R{order.totalAmount.toFixed(2)}</td>
                                <td>
                                        <span
                                            className={`status-badge ${getStatusBadgeClass(
                                                order.status
                                            )}`}
                                        >
                                            {order.status}
                                        </span>
                                </td>
                                <td className="date">
                                    {new Date(order.createdDateTime).toLocaleString('en-ZA', {
                                        year: 'numeric',
                                        month: 'short',
                                        day: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit',
                                    })}
                                </td>
                                <td>
                                    <div className="action-buttons">
                                        <button
                                            className="btn-icon btn-view"
                                            onClick={() => handleViewDetails(order.orderID)}
                                            title="View Details"
                                        >
                                            <Eye size={18} />
                                        </button>
                                        {order.status !== 'Cancelled' && order.status !== 'Delivered' && (
                                            <button
                                                className="btn-icon btn-cancel"
                                                onClick={() => handleCancelOrder(order.orderID)}
                                                title="Cancel Order"
                                            >
                                                <XCircle size={18} />
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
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
                    onStatusUpdate={handleStatusUpdate}
                    onCancel={handleCancelOrder}
                />
            )}
        </div>
    );
};

export default AdminOrdersPage;
