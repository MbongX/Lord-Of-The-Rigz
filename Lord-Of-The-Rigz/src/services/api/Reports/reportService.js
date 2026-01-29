import api from './api';

const reportService = {
    getSalesReport: async (startDate, endDate) => {
        const response = await api.get('/report/sales', { 
            params: { startDate, endDate } 
        });
        return response.data;
    },

    getRevenueReport: async (startDate, endDate) => {
        const response = await api.get('/report/revenue', { 
            params: { startDate, endDate } 
        });
        return response.data;
    },

    getTopProducts: async (limit = 10) => {
        const response = await api.get('/report/top-products', { 
            params: { limit } 
        });
        return response.data;
    },

    getTopCustomers: async (limit = 10) => {
        const response = await api.get('/report/top-customers', { 
            params: { limit } 
        });
        return response.data;
    },

    getOrderStatusSummary: async () => {
        const response = await api.get('/report/order-status-summary');
        return response.data;
    }
};

export default reportService;
