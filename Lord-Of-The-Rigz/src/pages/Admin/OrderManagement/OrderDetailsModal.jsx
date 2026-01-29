import React, { useState } from 'react';
import './OrderDetailsModal.css';
import { X, Package, DollarSign, Calendar, User } from 'lucide-react';

const OrderDetailsModal = ({ order, onClose, onStatusUpdate, onCancel }) => {
    const [selectedStatus, setSelectedStatus] = useState(order.status);

    const handleStatusChange = async () => {
        if (selectedStatus === order.status) {
            return;
        }
        await onStatusUpdate(order.orderID, selectedStatus);
    };

    const handleCancel = async () => {
        await onCancel(order.orderID);
    };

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

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="modal-header">
                    <h2>Order Details</h2>
                    <button className="btn-close" onClick={onClose}>
                        <X size={24} />
                    </button>
                </div>

                {/* Body */}
                <div className="modal-body">
                    {/* Order Info */}
                    <div className="order-info-grid">
                        <div className="info-item">
                            <Package size={20} />
                            <div>
                                <span className="info-label">Order ID</span>
                                <span className="info-value">#{order.orderID}</span>
                            </div>
                        </div>

                        <div className="info-item">
                            <User size={20} />
                            <div>
                                <span className="info-label">Wallet ID</span>
                                <span className="info-value">#{order.walletAccountID}</span>
                            </div>
                        </div>

                        <div className="info-item">
                            <DollarSign size={20} />
                            <div>
                                <span className="info-label">Total Amount</span>
                                <span className="info-value">R{order.totalAmount.toFixed(2)}</span>
                            </div>
                        </div>

                        <div className="info-item">
                            <Calendar size={20} />
                            <div>
                                <span className="info-label">Date</span>
                                <span className="info-value">
                                    {new Date(order.createdDateTime).toLocaleString('en-ZA')}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Status Management */}
                    <div className="status-section">
                        <h3>Order Status</h3>
                        <div className="status-controls">
                            <span className={`status-badge ${getStatusBadgeClass(order.status)}`}>
                                {order.status}
                            </span>

                            {order.status !== 'Cancelled' && order.status !== 'Delivered' && (
                                <div className="status-update">
                                    <select
                                        value={selectedStatus}
                                        onChange={(e) => setSelectedStatus(e.target.value)}
                                        disabled={order.status === 'Cancelled'}
                                    >
                                        <option value="Paid">Paid</option>
                                        <option value="Processing">Processing</option>
                                        <option value="Shipped">Shipped</option>
                                        <option value="Delivered">Delivered</option>
                                    </select>
                                    <button
                                        className="btn-primary"
                                        onClick={handleStatusChange}
                                        disabled={selectedStatus === order.status}
                                    >
                                        Update Status
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Order Items */}
                    <div className="items-section">
                        <h3>Order Items</h3>
                        <table className="items-table">
                            <thead>
                            <tr>
                                <th>Product</th>
                                <th>Unit Price</th>
                                <th>Quantity</th>
                                <th>Line Total</th>
                            </tr>
                            </thead>
                            <tbody>
                            {order.items.map((item) => (
                                <tr key={item.orderItemID}>
                                    <td className="product-name">{item.productName}</td>
                                    <td>R{item.unitPrice.toFixed(2)}</td>
                                    <td>{item.quantity}</td>
                                    <td className="line-total">R{item.lineTotal.toFixed(2)}</td>
                                </tr>
                            ))}
                            </tbody>
                            <tfoot>
                            <tr>
                                <td colSpan="3" className="total-label">
                                    <strong>Total</strong>
                                </td>
                                <td className="total-amount">
                                    <strong>R{order.totalAmount.toFixed(2)}</strong>
                                </td>
                            </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>

                {/* Footer */}
                <div className="modal-footer">
                    {order.status !== 'Cancelled' && order.status !== 'Delivered' && (
                        <button className="btn-danger" onClick={handleCancel}>
                            Cancel Order & Refund
                        </button>
                    )}
                    <button className="btn-secondary" onClick={onClose}>
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default OrderDetailsModal;
