import { createContext, useContext, useState, useCallback } from 'react';
import ordersService from "../services/api/Orders/orderServices.js"

const OrderContext = createContext();

export const useOrderContext = () => {
    const context = useContext(OrderContext);
    if (!context) {
        throw new Error('useOrderContext must be used within an OrderProvider');
    }
    return context;
};

export const OrderProvider = ({ children }) => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState(null);

    // Get all orders (for admin)
    const getAllOrders = useCallback(async () => {
        try {
            setLoading(true);
            setErr(null);
            const data = await ordersService.getAllOrders();
            console.log('getAllOrders result:', data);
            console.log('RAW API RESPONSE:', data);
            console.log('data.data:', data.data);
            console.log('Array.isArray(data):', Array.isArray(data));
            console.log('Array.isArray(data.data):', Array.isArray(data.data));

            // Handle response structure similar to products
            setOrders(Array.isArray(data) ? data : Array.isArray(data.data) ? data.data : []);
        } catch (err) {
            setErr(err.message || 'Failed to fetch orders');
            console.error('Error fetching orders:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    // Get order by ID
    const getOrderById = useCallback(async (id) => {
        try {
            setLoading(true);
            setErr(null);
            const data = await ordersService.getOrderById(id);
            return data;
        } catch (err) {
            setErr(err.message || 'Failed to fetch order');
            console.error('Error fetching order:', err);
            return null;
        } finally {
            setLoading(false);
        }
    }, []);

    // Get orders by wallet ID (for user order history)
    const getOrdersByWalletId = useCallback(async (walletAccountId) => {
        try {
            setLoading(true);
            setErr(null);
            const data = await ordersService.getOrdersByWalletId(walletAccountId);
            console.log('getOrdersByWalletId result:', data);

            // Handle response structure
            const ordersList = Array.isArray(data) ? data : Array.isArray(data.data) ? data.data : [];
            setOrders(ordersList);
            return ordersList;
        } catch (err) {
            setErr(err.message || 'Failed to fetch user orders');
            console.error('Error fetching user orders:', err);
            return [];
        } finally {
            setLoading(false);
        }
    }, []);

    // Checkout - create order from cart
    const checkout = useCallback(async (walletAccountId) => {
        try {
            setErr(null);
            setLoading(true);
            const data = await ordersService.checkout(walletAccountId);

            // Add new order to state
            setOrders((prevOrders) => [data, ...prevOrders]);
            return data;
        } catch (err) {
            setErr(err.response?.data?.message || err.message || 'Failed to checkout');
            console.error('Error during checkout:', err);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    // Cancel order
    const cancelOrder = useCallback(
        async (orderId) => {
            try {
                setErr(null);
                await ordersService.cancelOrder(orderId);

                // Update order status in state
                setOrders((prevOrders) =>
                    prevOrders.map((order) =>
                        order.orderID === orderId ? { ...order, status: 'Cancelled' } : order
                    )
                );
                return true;
            } catch (err) {
                setErr(err.response?.data?.message || err.message || 'Failed to cancel order');
                console.error('Error cancelling order:', err);
                throw err;
            }
        },
        []
    );

    // Update order status (admin)
    const updateOrderStatus = useCallback(
        async (orderId, status) => {
            try {
                setErr(null);
                await ordersService.updateOrderStatus(orderId, status);

                // Update order status in state
                setOrders((prevOrders) =>
                    prevOrders.map((order) =>
                        order.orderID === orderId ? { ...order, status } : order
                    )
                );
                return true;
            } catch (err) {
                setErr(err.response?.data?.message || err.message || 'Failed to update order status');
                console.error('Error updating order status:', err);
                throw err;
            }
        },
        []
    );

    const value = {
        orders,
        loading,
        err,
        getAllOrders,
        getOrderById,
        getOrdersByWalletId,
        checkout,
        cancelOrder,
        updateOrderStatus,
    };

    return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
};
