// src/contexts/WalletContext.jsx
import React, { createContext, useContext, useState, useCallback } from 'react';
import {
    getWalletByUserId,
    createWalletForUser,
    getWalletTransactions,
    debitWallet,
    creditWallet
} from "../services/api/WalletAccounts/walletAccountServices.js";
import toast from 'react-hot-toast';

const WalletContext = createContext(null);

export const useWalletContext = () => {
    const ctx = useContext(WalletContext);
    if (!ctx) {
        throw new Error('useWalletContext must be used within a WalletProvider');
    }
    return ctx;
};

export const WalletProvider = ({ children }) => {
    const [wallet, setWallet] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState(null);

    const loadWalletForUser = useCallback(async (userId) => {
        if (!userId) return;
        setLoading(true);
        setErr(null);

        try {
            let data = await getWalletByUserId(userId);

            // If no wallet exists, optionally create one
            if (!data) {
                data = await createWalletForUser(userId);
                toast.success('Wallet created');
            }

            setWallet(data);
            return data;
        } catch (error) {
            console.error('Error loading wallet', error);
            setErr('Failed to load wallet');
            toast.error('Failed to load wallet');
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    const refreshWallet = useCallback(async () => {
        if (!wallet?.userId) return;
        return loadWalletForUser(wallet.userId);
    }, [wallet?.userId, loadWalletForUser]);

    const loadWalletTransactions = useCallback(async () => {
        if (!wallet?.id) return;
        setLoading(true);
        setErr(null);

        try {
            const data = await getWalletTransactions(wallet.id);
            setTransactions(data || []);
        } catch (error) {
            console.error('Error loading wallet transactions', error);
            setErr('Failed to load wallet transactions');
            toast.error('Failed to load wallet transactions');
        } finally {
            setLoading(false);
        }
    }, [wallet?.id]);

    const debit = useCallback(
        async (amount, reference) => {
            if (!wallet?.id) throw new Error('No wallet loaded');
            try {
                const result = await debitWallet(wallet.id, amount, reference);
                // Assume API returns updated wallet
                setWallet(result);
                return result;
            } catch (error) {
                console.error('Error debiting wallet', error);
                toast.error('Payment failed');
                throw error;
            }
        },
        [wallet?.id]
    );

    const credit = useCallback(
        async (amount, reference) => {
            if (!wallet?.id) throw new Error('No wallet loaded');
            try {
                const result = await creditWallet(wallet.id, amount, reference);
                setWallet(result);
                return result;
            } catch (error) {
                console.error('Error crediting wallet', error);
                toast.error('Top‑up failed');
                throw error;
            }
        },
        [wallet?.id]
    );

    const value = {
        wallet,
        transactions,
        loading,
        err,
        loadWalletForUser,
        refreshWallet,
        loadWalletTransactions,
        debit,
        credit
    };

    return (
        <WalletContext.Provider value={value}>
            {children}
        </WalletContext.Provider>
    );
};

