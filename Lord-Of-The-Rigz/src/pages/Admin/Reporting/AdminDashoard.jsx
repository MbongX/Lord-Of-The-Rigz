import React, { useState, useEffect } from 'react';
import { Icon } from "../../../assets/icons/SiteIcons.jsx";
import api from '../../../services/api/api.js';
import './AdminDashboard.css';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        totalRevenue: 0,
        totalOrders: 0,
        totalUsers: 0,
        totalProducts: 0,
        pendingOrders: 0,
        activeUsers: 0
    });
    const [recentOrders, setRecentOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [ordersRes, usersRes, productsRes] = await Promise.all([
                api.get('/orders'),
                api.get('/users'),
                api.get('/products')
            ]);

            const orders = ordersRes.data;
            const users = usersRes.data;
            const products = productsRes.data;

            setStats({
                totalRevenue: orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0),
                totalOrders: orders.length,
                totalUsers: users.length,
                totalProducts: products.length,
                pendingOrders: orders.filter(o => o.orderStatus === 'Pending').length,
                activeUsers: users.filter(u => u.isActive).length
            });

            setRecentOrders(orders.slice(0, 5));
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner" />
                <p>Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div className="admin-dashboard">
            <div className="dashboard-header">
                <h1>
                    <Icon name="ChartLine" size={36} />
                    Dashboard
                </h1>
                <button onClick={fetchDashboardData} className="btn-refresh">
                    <Icon name="ArrowClockwise" size={18} />
                    Refresh
                </button>
            </div>

            <div className="stats-grid">
                <div className="stat-card revenue">
                    <Icon name="CurrencyDollar" size={40} weight="duotone" />
                    <div className="stat-info">
                        <span className="stat-label">Total Revenue</span>
                        <span className="stat-value">R {stats.totalRevenue.toFixed(2)}</span>
                    </div>
                </div>

                <div className="stat-card orders">
                    <Icon name="Package" size={40} weight="duotone" />
                    <div className="stat-info">
                        <span className="stat-label">Total Orders</span>
                        <span className="stat-value">{stats.totalOrders}</span>
                    </div>
                </div>

                <div className="stat-card users">
                    <Icon name="Users" size={40} weight="duotone" />
                    <div className="stat-info">
                        <span className="stat-label">Total Users</span>
                        <span className="stat-value">{stats.totalUsers}</span>
                    </div>
                </div>

                <div className="stat-card products">
                    <Icon name="Cube" size={40} weight="duotone" />
                    <div className="stat-info">
                        <span className="stat-label">Total Products</span>
                        <span className="stat-value">{stats.totalProducts}</span>
                    </div>
                </div>

                <div className="stat-card pending">
                    <Icon name="Clock" size={40} weight="duotone" />
                    <div className="stat-info">
                        <span className="stat-label">Pending Orders</span>
                        <span className="stat-value">{stats.pendingOrders}</span>
                    </div>
                </div>

                <div className="stat-card active">
                    <Icon name="UserCircle" size={40} weight="duotone" />
                    <div className="stat-info">
                        <span className="stat-label">Active Users</span>
                        <span className="stat-value">{stats.activeUsers}</span>
                    </div>
                </div>
            </div>

            <div className="recent-orders-section">
                <h2>Recent Orders</h2>
                <div className="orders-table">
                    <table>
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Customer</th>
                                <th>Total</th>
                                <th>Status</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentOrders.map(order => (
                                <tr key={order.id}>
                                    <td>#{order.id}</td>
                                    <td>{order.user?.username || 'N/A'}</td>
                                    <td>R {order.totalAmount?.toFixed(2)}</td>
                                    <td>
                                        <span className={`status-badge ${order.orderStatus?.toLowerCase()}`}>
                                            {order.orderStatus}
                                        </span>
                                    </td>
                                    <td>{new Date(order.orderDate).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
