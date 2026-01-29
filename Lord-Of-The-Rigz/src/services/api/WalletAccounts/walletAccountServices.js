// src/services/walletAccountService.js
import api from "../api.js";

export const walletAccountService = {
    //Gets
    //Get all wallets
    getAllWallets: async () => {
        const response = await api.get('/wallets');
        return response.data;
    },

    // Get wallet by wallet ID
    getWalletById: async (walletId) => {
        const response = await api.get(`/wallets/${walletId}`);
        return response.data;
    },
    // GET /api/wallets/user/{userId}
    getWalletByUserId: async (userId) => {
        const response = await api.get(`/wallets/user/${userId}`);
        return response.data;
    },

    // GET /api/wallets/{walletId}/transactions => get wallet transactions
    getWalletTransactions: async (walletId) => {
        const response = await api.get(`/wallets/${walletId}/transactions`);
        return response.data;
    },

    //POSTS
    // POST /api/wallets - Wallet Creation
    createWalletForUser: async (userId) => {
        const response = await api.post('/wallets', { userId });
        return response.data;
    },

    // POST /api/wallets/{walletId}/debit - Debit user's wallet account
    debitWallet: async (walletId, amount, reference) => {
        const response = await api.post(`/wallets/${walletId}/debit`, {
            amount,
            reference
        });
        return response.data;
    },

    // POST /api/wallets/{walletId}/credit - credit user's account
    creditWallet: async (walletId, requestData) => {
        const response = await api.post(`/wallets/${walletId}/credit`, requestData);
        return response.data;
    },

    // POST /api/wallets/{walletId}/topup - Top up user's wallet account
    topUp: async (walletId, requestData) => {
        const response = await api.post(`/wallets/${walletId}/topup`, requestData);
        return response.data;
    },

    // PUT /api/wallets/{id} => Update user's wallet account -> this will be used for correction on transactions??
    updateUserWallet: async (walletId) => {
        const response = await api.put(`/wallets/${walletId}`);
        return response.data;
    },

    // DELETE /api/wallets/{id} - remove/delete user wallet (should not be used)
    deleteWalletById: async (walletId) => {
        const response = await api.delete(`/wallets/${walletId}`)
        return response.data;
    },
};

// Alias for backward compatibility
export const walletServices = walletAccountService;

export default walletAccountService;