
import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import api from '../services/api/api';
import { useAuthLegacy } from './AuthContext';

const WalletContext = createContext();

export const WalletProvider = ({ children }) => {
    const { wallet: authWallet, updateWallet: updateAuthWallet, user } = useAuthLegacy();
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Load transactions when wallet is available
    useEffect(() => {
        if (authWallet?.id) {
            loadTransactions();
        }
    }, [authWallet?.id]);

    const loadTransactions = useCallback(async () => {
        if (!authWallet?.id) return;

        setLoading(true);
        setError(null);

        try {
            const response = await api.get(`/wallets/${authWallet.id}/transactions`);
            setTransactions(response.data || []);
        } catch (err) {
            console.error('Error loading transactions:', err);
            setError(err.response?.data?.message || 'Failed to load transactions');
        } finally {
            setLoading(false);
        }
    }, [authWallet?.id]);

    const refreshWallet = useCallback(async () => {
        if (!authWallet?.id) return null;

        setLoading(true);
        setError(null);

        try {
            const response = await api.get(`/wallets/${authWallet.id}`);
            updateAuthWallet(response.data);
            return response.data;
        } catch (err) {
            console.error('Error refreshing wallet:', err);
            setError(err.response?.data?.message || 'Failed to refresh wallet');
            return null;
        } finally {
            setLoading(false);
        }
    }, [authWallet?.id, updateAuthWallet]);

    const topUp = useCallback(async (amount, reference = null) => {
        if (!authWallet?.id) {
            throw new Error('No wallet available');
        }

        if (amount <= 0) {
            throw new Error('Amount must be greater than zero');
        }

        setLoading(true);
        setError(null);

        try {
            const response = await api.post(`/wallets/${authWallet.id}/credit`, {
                amount,
                reference: reference || `Top-up: R${amount.toFixed(2)}`
            });

            updateAuthWallet(response.data);
            await loadTransactions(); // Refresh transactions

            return response.data;
        } catch (err) {
            console.error('Error topping up wallet:', err);
            const errorMsg = err.response?.data?.message || 'Top-up failed';
            setError(errorMsg);
            throw new Error(errorMsg);
        } finally {
            setLoading(false);
        }
    }, [authWallet?.id, updateAuthWallet, loadTransactions]);

    const debit = useCallback(async (amount, reference = null) => {
        if (!authWallet?.id) {
            throw new Error('No wallet available');
        }

        if (amount <= 0) {
            throw new Error('Amount must be greater than zero');
        }

        if (authWallet.balance < amount) {
            throw new Error('Insufficient wallet balance');
        }

        setLoading(true);
        setError(null);

        try {
            const response = await api.post(`/wallets/${authWallet.id}/debit`, {
                amount,
                reference: reference || `Payment: R${amount.toFixed(2)}`
            });

            updateAuthWallet(response.data);
            await loadTransactions(); // Refresh transactions

            return response.data;
        } catch (err) {
            console.error('Error debiting wallet:', err);
            const errorMsg = err.response?.data?.message || 'Payment failed';
            setError(errorMsg);
            throw new Error(errorMsg);
        } finally {
            setLoading(false);
        }
    }, [authWallet, updateAuthWallet, loadTransactions]);

    const value = {
        wallet: authWallet,
        transactions,
        loading,
        error,
        refreshWallet,
        loadTransactions,
        topUp,
        debit
    };

    return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
};

export const useWallet = () => {
    const context = useContext(WalletContext);
    if (!context) {
        throw new Error('useWallet must be used within WalletProvider');
    }
    return context;
};

export default WalletContext;
