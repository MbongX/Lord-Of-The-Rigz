import api from '../api';

const ordersService = {
    // Admin: Get all orders
    getAllOrders: async () => {
        try {
            const response = await api.get('/orders');
            return response.data;
        } catch (error) {
            console.error('getAllOrders error:', error);
            throw error;
        }
    },

    // Get order by ID
    getOrderById: async (orderId) => {
        try {
            const response = await api.get(`/orders/${orderId}`);
            return response.data;
        } catch (error) {
            console.error('getOrderById error:', error);
            throw error;
        }
    },

    // Get orders by wallet ID (for user order history)
    getOrdersByWalletId: async (walletAccountId) => {
        try {
            const response = await api.get(`/orders/wallet/${walletAccountId}`);
            return response.data;
        } catch (error) {
            console.error('getOrdersByWalletId error:', error);
            throw error;
        }
    },

    // Checkout: Create order from cart
    checkout: async (walletAccountId) => {
        try {
            const response = await api.post(`/orders/checkout/${walletAccountId}`);
            return response.data;
        } catch (error) {
            console.error('checkout error:', error);
            throw error;
        }
    },

    // Cancel order
    cancelOrder: async (orderId) => {
        try {
            const response = await api.put(`/orders/${orderId}/cancel`);
            return response.data;
        } catch (error) {
            console.error('cancelOrder error:', error);
            throw error;
        }
    },

    // Update order status (admin only)
    updateOrderStatus: async (orderId, status) => {
        try {
            const response = await api.put(`/orders/${orderId}/status`, JSON.stringify(status), {
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            return response.data;
        } catch (error) {
            console.error('updateOrderStatus error:', error);
            throw error;
        }
    },
};

export default ordersService;
