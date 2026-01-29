
import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import api from '../services/api/api';
import walletAccountService from "../services/api/WalletAccounts/walletAccountServices.js";
import { useAuthLegacy } from './AuthContext';

const WalletContext = createContext();

export const useWalletContext = () => {
    const context = useContext(WalletContext);
    if (!context) {
        throw new Error('useWallet must be used within WalletProvider');
    }
    return context;
};

export const WalletsProvider = ({children}) => {
   const { wallet: authWallet, updateWallet: updateAuthWallet, user, isAdmin } = useAuthLegacy();
   const [wallets, setWallets] = useState([]);
   const [transactions, setTransactions] = useState([]);
   const [loading, setLoading] = useState(false);
   const [error, setError] = useState(null);

   //let's first start with Get,Post,Put and Delete
   const getAllWallets = useCallback(async () => {
       //if (!authWallet?.sub) return;

       setLoading(true);
       setError(null);

       try
       {
           const response = await walletAccountService.getAllWallets();
           console.log("-=: Console Dump from Wallet Context for all wallets api call :=-");
           console.log(response);
           setWallets(response);
           return response;
       }
       catch (error)
       {
           setError(error || 'Failed to load wallets');
           console.error('Error fetching all wallets: ', error);
           return null;
       }
       finally
       {
           setLoading(false);
       }
   }, []);

   // Obtain all wallets when deps changes
   useEffect(() => {
        //debugging
        console.log("-=:Wallets Provider Mounted:=-");
        getAllWallets();
   },[])

   const getWalletById = useCallback(async (walletId) => {
       if (!authWallet?.id) return;

       setLoading(true);
       setError(null);

       try {
           const response = await walletAccountService.getWalletById(walletId);
           return response;
       }
       catch (error)
       {
           setError(error || 'Failed to get wallet');
           console.error("Error fetching wallet: ", error);
           return null;
       }
       finally
       {
           setLoading(false);
       }

   }, []);

   const getWalletByUserId = useCallback(async (userId) => {
       if (!authWallet?.id) return;

       setLoading(true);
       setError(null);

       try
       {
           const response = await walletAccountService.getWalletByUserId(userId);
           return response;
       }
       catch (error)
       {
           setError(error || "Failed to fetch user specific wallet");
           console.error("Error fetching user specific wallet : ", error);
       }
       finally
       {
           setLoading(false);
       }
   }, []);

   const getWalletTransactionsByWalletId = useCallback(async (walletId) => {
       if (!authWallet?.id) return;

       setLoading(true);
       setError(null);

       try
       {
           const response = await walletAccountService.getWalletTransactions(walletId);
           setTransactions(response || []);
           return response;
       }
       catch (error)
       {
           setError(error || `Failed to get transactions for wallet : ${walletId}`);
           console.error(`Error fetching transactions for wallet ${authWallet?.id}`);
       }
       finally {
           setLoading(false);
       }
   }, [authWallet?.id]);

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
           const response = await walletAccountService.getWalletTransactions(authWallet?.id);
           setTransactions(response || []);
       } catch (err) {
           console.error('Error loading transactions:', err);
           setError(err || 'Failed to load transactions');
       } finally {
           setLoading(false);
       }
   }, [authWallet?.id]);

   const refreshWallet = useCallback(async () => {
       if (!authWallet?.id) return null;

       setLoading(true);
       setError(null);

       try {
           const response = await walletAccountService.getWalletById(authWallet?.id);
           updateAuthWallet(response);
           return response;
       } catch (err) {
           console.error('Error refreshing wallet:', err);
           setError(err || 'Failed to refresh wallet');
           return null;
       } finally {
           setLoading(false);
       }
   }, [authWallet?.id, updateAuthWallet]);

   //assign new wallet to user
    const createNewUserWallet = useCallback(async (userId) => {
        if (!authWallet?.id) return null;

        setLoading(true);
        setError(null);

        try
        {
            const response = await walletAccountService.createWalletForUser(userId);
            updateAuthWallet(response);
            return response;
        }
        catch (error)
        {
            console.log("Error creating a new wallet for user: ",error);
            setError(error || "Failed to assign a new wallet to user")
        }
    },[updateAuthWallet]);

   const topUp = useCallback(async (id,requestData) => {
       /*if (!authWallet?.id) {
           throw new Error('No wallet available');
       }
*/
       if (requestData.amount <= 0) {
           throw new Error('Amount must be greater than zero');
       }

       setLoading(true);
       setError(null);

       try {
           const response = await walletAccountService.creditWallet(id, {
               Amount: requestData.Amount,
               Reference: requestData.Reference || `Top-up: R${requestData.amount}`
           });

           if(isAdmin)
           {
               updateAuthWallet(response);
               await loadTransactions(); // Refresh transactions
           }

           return response;
       } catch (err) {
           console.error('Error topping up wallet:', err);
           const errorMsg = err.response?.message || 'Top-up failed';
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
           const response = await walletAccountService.debitWallet(authWallet.id, {
               amount},
               {reference: reference || `Payment: R${amount.toFixed(2)}`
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
       debit,
       getAllWallets,
       getWalletByUserId,
       getWalletTransactionsByWalletId,
       getWalletById,
       createNewUserWallet
   };

   return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
};

export default WalletContext;
