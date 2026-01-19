// src/services/walletAccountService.js
import api from "../api.js";

// GET /api/wallets/user/{userId}
export const getWalletByUserId = async (userId) => {
    const response = await api.get(`/wallets/user/${userId}`);
    return response.data;
};

// GET /api/wallets/{walletId}
export const getWalletById = async (walletId) => {
    const response = await api.get(`/wallets/${walletId}`);
    return response.data;
};

// POST /api/wallets
export const createWalletForUser = async (userId) => {
    const response = await api.post('/wallets', { userId });
    return response.data;
};

// GET /api/wallets/{walletId}/transactions
export const getWalletTransactions = async (walletId) => {
    const response = await api.get(`/wallets/${walletId}/transactions`);
    return response.data;
};

// POST /api/wallets/{walletId}/debit
export const debitWallet = async (walletId, amount, reference) => {
    const response = await api.post(`/wallets/${walletId}/debit`, {
        amount,
        reference
    });
    return response.data;
};

// POST /api/wallets/{walletId}/credit
export const creditWallet = async (walletId, amount, reference) => {
    const response = await api.post(`/wallets/${walletId}/credit`, {
        amount,
        reference
    });
    return response.data;
};