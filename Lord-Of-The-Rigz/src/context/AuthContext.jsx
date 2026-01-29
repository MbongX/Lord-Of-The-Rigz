import React, {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback
} from "react";

import api from "../services/api/api.js";
import authService from "../services/api/Auth/authService.js";
import {
    startWalletHub,
    stopWalletHub
} from "../services/SignalR/signalrClient.js";

const STORAGE_KEY = "auth";
const AuthContext = createContext(null);

export const useAuthLegacy = () => useContext(AuthContext);

/* ============================
   Utility helpers
============================ */

const decodeJwt = (token) => {
    if (!token) return null;
    try {
        const payload = token.split(".")[1];
        return JSON.parse(atob(payload));
    } catch {
        return null;
    }
};

const normalizeUser = (u) => {
    if (!u) return null;
    return {
        ...u,
        walletId: u.walletId ?? u.WalletId ?? u.WalletID ?? null,
        cartId: u.cartId ?? u.CartId ?? u.CartID ?? null
    };
};

/* ============================
   Provider
============================ */

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(null);
    const [user, setUser] = useState(null);
    const [wallet, setWallet] = useState(null);
    const [cartId, setCartId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);

    /* ============================
       Persistence
    ============================ */

    const persist = useCallback((t, u, w, c, admin = null) => {
        setToken(t);
        setUser(u);
        setWallet(w);
        setCartId(c ?? null);
        if (admin !== null) setIsAdmin(admin);

        try {
            if (t) {
                localStorage.setItem(
                    STORAGE_KEY,
                    JSON.stringify({
                        token: t,
                        profile: u,
                        wallet: w,
                        cartId: c,
                        isAdmin: admin ?? false
                    })
                );
            } else {
                localStorage.removeItem(STORAGE_KEY);
            }
        } catch {
            /* ignore persistence errors */
        }
    }, []);

    /* ============================
       Bootstrap from storage
    ============================ */

    useEffect(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return;

            const parsed = JSON.parse(raw);

            const storedToken =
                parsed?.token ??
                parsed?.accessToken ??
                parsed?.Token ??
                null;

            const storedUser = normalizeUser(
                parsed?.profile ?? parsed?.user ?? null
            );

            const storedWallet = parsed?.wallet ?? null;
            const storedCartId = storedUser?.cartId ?? parsed?.cartId ?? null;
            const storedIsAdmin = parsed?.isAdmin ?? false;

            if (storedToken) {
                setToken(storedToken);
                setUser(storedUser);
                setWallet(storedWallet);
                setCartId(storedCartId);
                setIsAdmin(storedIsAdmin);
            }
        } catch {
            localStorage.removeItem(STORAGE_KEY);
        } finally {
            setLoading(false);
        }
    }, []);

    /* ============================
       Auth derived state
    ============================ */

    useEffect(() => {
        setIsAuthenticated(!!token);
    }, [token]);

    /* ============================
       SignalR Wallet Hub
    ============================ */

    useEffect(() => {
        if (!token || !wallet?.WalletAccountID) return;

        let connection;

        const init = async () => {
            try {
                connection = await startWalletHub();
                connection.on("WalletBalanceUpdated", (payload) => {
                    if (
                        payload?.walletId === wallet.WalletAccountID
                    ) {
                        const updatedWallet = {
                            ...wallet,
                            Balance: payload.balance
                        };
                        setWallet(updatedWallet);
                        persist(token, user, updatedWallet, cartId, isAdmin);
                    }
                });
            } catch (err) {
                console.warn("SignalR connection failed", err);
            }
        };

        init();

        return () => {
            if (connection) {
                connection.off("WalletBalanceUpdated");
            }
            stopWalletHub();
        };
    }, [token, wallet, user, cartId, persist, isAdmin]);

    /* ============================
       Actions
    ============================ */

    const login = useCallback(async (credentials) => {
        setLoading(true);
        try {
            const data = await authService.login(credentials);

            const tokenFromServer =
                data?.token ?? data?.accessToken ?? data?.AccessToken;

            const userDto =
                normalizeUser(data?.user) ??
                normalizeUser(decodeJwt(tokenFromServer));

            const walletDto = userDto?.walletId ?? null;
            const cart = userDto?.cartId ?? null;
            const roleType = userDto?.role ?? null;
            let adminStatus = false;
            if (roleType === "SuperUser") {
                adminStatus = true;
            }
            setIsAdmin(adminStatus);

            persist(tokenFromServer, userDto, walletDto, cart, adminStatus);

            return { success: true, user: userDto, wallet: walletDto, cartId: cart };
        } catch (err) {
            return { success: false, error: err };
        } finally {
            setLoading(false);
        }
    }, [persist]);

    const register = useCallback(async (payload) => {
        setLoading(true);
        try {
            const data = await authService.register(payload);

            const tokenFromServer =
                data?.token ?? data?.accessToken ?? data?.AccessToken;

            const userDto =
                normalizeUser(data?.user) ??
                normalizeUser(decodeJwt(tokenFromServer));

            persist(
                tokenFromServer,
                userDto,
                userDto?.walletId ?? null,
                userDto?.cartId ?? null
            );

            return { success: true, user: userDto };
        } catch (err) {
            return { success: false, error: err };
        } finally {
            setLoading(false);
        }
    }, [persist]);

    const logout = useCallback(async () => {
        persist(null, null, null, null);
    }, [persist]);

    const refresh = useCallback(async () => {
        try {
            const data = await authService.refresh();

            const tokenFromServer =
                data?.token ?? data?.accessToken ?? data?.AccessToken;

            const userDto =
                normalizeUser(data?.user) ??
                normalizeUser(decodeJwt(tokenFromServer));

            persist(
                tokenFromServer,
                userDto,
                userDto?.walletId ?? null,
                userDto?.cartId ?? null,
                isAdmin
            );

            return tokenFromServer;
        } catch (err) {
            persist(null, null, null, null);
            return null;
        }
    }, [persist, isAdmin]);

    const topUp = useCallback(async (walletId, amount) => {
        try {
            const res = await api.put(`/wallets/uid=${user.UserID}`, {
                WalletAccountID: walletId,
                UserID: user.UserID,
                Balance: Number(wallet.Balance) + Number(amount),
                TotalDeposits: Number(wallet.TotalDeposits) + Number(amount),
                TotalSpent: wallet.TotalSpent,
                Description: wallet.Description
            });

            const updatedWallet = res.data?.wallet ?? res.data;
            setWallet(updatedWallet);
            persist(token, user, updatedWallet, cartId, isAdmin);

            return { success: true, wallet: updatedWallet };
        } catch (err) {
            return { success: false, error: err };
        }
    }, [token, user, wallet, cartId, persist, isAdmin]);

    const refreshWallet = useCallback(async () => {
        if (!wallet?.WalletAccountID) return;
        
        try {
            const { walletAccountService } = await import("../services/api/WalletAccounts/walletAccountServices.js");
            const updatedWallet = await walletAccountService.getWalletById(wallet.WalletAccountID);
            setWallet(updatedWallet);
            persist(token, user, updatedWallet, cartId, isAdmin);
            return updatedWallet;
        } catch (err) {
            console.error('Failed to refresh wallet:', err);
            return null;
        }
    }, [wallet, token, user, cartId, persist, isAdmin]);

    /* ============================
       Context Value
    ============================ */

    const value = {
        token,
        user,
        wallet,
        cartId,
        loading,
        isAuthenticated,
        login,
        register,
        logout,
        refresh,
        topUp,
        refreshWallet,
        setWallet,
        isAdmin
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
