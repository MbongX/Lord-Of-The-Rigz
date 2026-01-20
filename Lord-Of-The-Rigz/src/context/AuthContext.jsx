
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { getAccessToken } from "../context/authTokenAccessor.js";
import api from "../services/api/api.js";
import authService from "../services/api/Auth/authService.js";
import { createWalletHubConnection, startWalletHub, stopWalletHub } from "../services/SignalR/signalrClient.js";

const STORAGE_KEY = "auth";
const AuthContext = createContext();
export const useAuthLegacy = () => useContext(AuthContext);

const decodeJwt = (token) => {
    try {
        const parts = token.split(".");
        if (parts.length !== 3) return null;
        const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
        const json = decodeURIComponent(
            atob(payload)
                .split("")
                .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
                .join("")
        );
        return JSON.parse(json);
    } catch {
        return null;
    }
};

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(null);
    const [user, setUser] = useState(null);
    const [wallet, setWallet] = useState(null);
    const [cartId, setCartId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    // Initialize auth from localStorage on mount
    useEffect(() => {
        const initAuth = async () => {
            try {
                const raw = localStorage.getItem(STORAGE_KEY);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (parsed.token) {
                        const decoded = decodeJwt(parsed.token);

                        if (!decoded) {
                            console.log('Invalid token format');
                            localStorage.removeItem(STORAGE_KEY);
                            setLoading(false);
                            return;
                        }

                        const currentTime = Date.now() / 1000;

                        // Check if token is expired
                        if (decoded.exp && decoded.exp > currentTime) {
                            console.log('Restoring auth from localStorage', decoded);
                            setToken(parsed.token);
                            setUser(decoded);
                            setWallet(parsed.wallet || null);
                            setCartId(parsed.cartId || null);
                            setIsAuthenticated(true);

                            // Initialize SignalR for wallet updates
                            if (parsed.wallet?.id) {
                                await initializeWalletHub(parsed.wallet.id);
                            }
                        } else {
                            // Token expired, clear storage
                            console.log('Token expired, clearing auth');
                            localStorage.removeItem(STORAGE_KEY);
                        }
                    }
                }
            } catch (error) {
                console.error('Error initializing auth:', error);
                localStorage.removeItem(STORAGE_KEY);
            } finally {
                setLoading(false);
            }
        };

        initAuth();
    }, []);

    // Initialize wallet hub connection
    const initializeWalletHub = async (walletId) => {
        try {
            createWalletHubConnection(walletId, (updatedWallet) => {
                console.log('Wallet updated via SignalR:', updatedWallet);
                setWallet(updatedWallet);

                // Update localStorage
                const raw = localStorage.getItem(STORAGE_KEY);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    parsed.wallet = updatedWallet;
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
                }
            });
            await startWalletHub();
        } catch (error) {
            console.error('Error initializing wallet hub:', error);
        }
    };

    const login = async (credentials) => {
        try {
            setLoading(true);
            const response = await authService.login(credentials);

            if (response.token) {
                const decoded = decodeJwt(response.token);
                const authData = {
                    token: response.token,
                    wallet: response.wallet || null,
                    cartId: response.cartId || null
                };

                // Persist to localStorage
                localStorage.setItem(STORAGE_KEY, JSON.stringify(authData));

                setToken(response.token);
                setUser(decoded);
                setWallet(response.wallet);
                setCartId(response.cartId);
                setIsAuthenticated(true);

                // Initialize SignalR
                if (response.wallet?.id) {
                    await initializeWalletHub(response.wallet.id);
                }

                console.log('Login successful, user:', decoded);
                return { success: true, user: decoded, wallet: response.wallet };
            }

            return { success: false, error: 'No token received' };
        } catch (error) {
            console.error('Login error:', error);
            return {
                success: false,
                error: error.response?.data?.message || error.message || 'Login failed'
            };
        } finally {
            setLoading(false);
        }
    };

    const register = async (registerData) => {
        try {
            setLoading(true);
            const response = await authService.register(registerData);

            if (response.token) {
                const decoded = decodeJwt(response.token);
                const authData = {
                    token: response.token,
                    wallet: response.wallet || null,
                    cartId: response.cartId || null
                };

                localStorage.setItem(STORAGE_KEY, JSON.stringify(authData));

                setToken(response.token);
                setUser(decoded);
                setWallet(response.wallet);
                setCartId(response.cartId);
                setIsAuthenticated(true);

                // Initialize SignalR
                if (response.wallet?.id) {
                    await initializeWalletHub(response.wallet.id);
                }

                console.log('Registration successful, user:', decoded);
                return { success: true, user: decoded, wallet: response.wallet };
            }

            return { success: false, error: 'No token received' };
        } catch (error) {
            console.error('Registration error:', error);
            return {
                success: false,
                error: error.response?.data?.message || error.message || 'Registration failed'
            };
        } finally {
            setLoading(false);
        }
    };

    const logout = useCallback(async () => {
        try {
            // Stop SignalR connection
            await stopWalletHub();
        } catch (error) {
            console.error('Error stopping wallet hub:', error);
        }

        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem('cart'); // Clear cart

        setToken(null);
        setUser(null);
        setWallet(null);
        setCartId(null);
        setIsAuthenticated(false);

        console.log('Logout successful');
    }, []);

    const updateWallet = useCallback((updatedWallet) => {
        setWallet(updatedWallet);

        // Update localStorage
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            parsed.wallet = updatedWallet;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        }
    }, []);

    const value = {
        token,
        setToken,
        user,
        setUser,
        wallet,
        setWallet,
        updateWallet,
        cartId,
        setCartId,
        loading,
        setLoading,
        isAuthenticated,
        setIsAuthenticated,
        login,
        register,
        logout
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
