import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {getAccessToken} from "../context/authTokenAccessor.js";
import api from "../services/api/api.js";
import authService from "../services/api/Auth/authService.js"
import { createWalletHubConnection, startWalletHub, stopWalletHub } from "../services/SignalR/signalrClient.js";

const STORAGE_KEY = "auth";
const AuthContext = createContext();
export const useAuthLegacy = () => useContext(AuthContext);



const decodeJwt = (token) => {
    try {
        const parts = token.split(".");

            const [loading, setLoading] = useState(true);
            const [isAuthenticated, setIsAuthenticated] = useState(false);


            useEffect(() => {
                try {
                    const raw = localStorage.getItem(STORAGE_KEY);
                    if (raw) {
                        const parsed = JSON.parse(raw);

                        // tolarent to both keys: 'profile' or 'user'
                        const storedToken = parsed?.token || parsed?.accessToken || parsed?.Token;
                        const storedProfile = parsed?.profile || parsed?.accessToken || parsed?.Token;
                        const storedWallet = parsed?.user?.WalletID || parsed?.user?.WalletId || parsed?.walletId || parsed?.user?.WwlletID  || parsed?.Wallet || null;
                        const storedCartId = storedProfile.cartId || storedProfile.cartID || storedProfile.CartId || storedProfile.CartID || null;

                        if (storedToken) setToken(storedToken);
                        if (storedProfile) setUser(storedProfile);
                        if (storedWallet) setWallet(storedWallet);
                        if (storedCartId) setCartId(storedCartId);

                        /*
                        if (parsed?.token) {
                            setToken(parsed.token);
                        }
                        if (parsed?.profile) setUser(parsed.profile);
                        if (parsed?.wallet) setWallet(parsed.wallet);
                        */
                    }
                } catch {
                    localStorage.removeItem(STORAGE_KEY);
                } finally {
                    setLoading(false);
                }
            }, []);

            useEffect(() => {
                // when token is set, start SignalR hub and subscribe to wallet updates
                let conn;
                const initHub = async () => {
                    if (!token) return;
                    try {
                        conn = await startWalletHub();
                        conn.on("WalletBalanceUpdated", (payload) => {
                            if (payload?.walletId && wallet && payload.walletId === wallet.WalletAccountID) {
                                setWallet((prev) => ({ ...prev, Balance: payload.balance }));
                                // persist wallet update
                                persist(token, user, { ...wallet, Balance: payload.balance }, payload.cartId);
                            }
                        });
                    } catch (err) {
                        console.warn("SignalR connect failed", err);
                    }
                };
                initHub();
                return () => {
                    if (conn) conn.off("WalletBalanceUpdated");
                    stopWalletHub();
                };
                // eslint-disable-next-line react-hooks/exhaustive-deps
            }, [token]);

            const persist = (newToken, profile, newWallet, newCart) => {
                setToken(newToken || null);
                setUser(profile || null);
                setWallet(newWallet || null);
                setCartId(newCart || null);

                try {

                    const next = {
                        token: newToken ?? null,
                        profile : profile ?? null,
                        wallet: newWallet ?? null,
                        cartId: newCart ?? null,
                    };
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));

                    /*
                    if (newToken || profile || newWallet) {
                        localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: newToken, profile, wallet: newWallet }));
                    } else {
                        localStorage.removeItem(STORAGE_KEY);
                    }
                    */
                } catch {
                    // ignore
                }
            };

            const login = useCallback(async (credentials) => {
                setLoading(true);
                try {
                    const data = await authService.login(credentials);
                    //const data = await getAccessToken(authService.login(credentials));
                    // backend returns AuthResponseDto or TokenResponseDto
                    const tokenFromServer = data?.token || data?.accessToken || data?.AccessToken;
                    const refreshToken = data?.refreshToken || data?.RefreshToken;
                    const userDto = data?.user || (decodeJwt(tokenFromServer) || null);
                    const walletDto = userDto?.walletID || userDto?.walletId || userDto?.WalletId || null;
                    const cartDto = userDto?.cartId || userDto?.CartId || userDto?.cartID || user?.CartID || null;

                    persist(tokenFromServer, userDto, walletDto, cartDto);
                    setIsAuthenticated(true);
                    return { success: true, user: userDto, wallet: walletDto , rToken: refreshToken , cartId: cartDto};
                } catch (err) {
                    return { success: false, error: err };
                } finally {
                    setLoading(false);
                }
            }, []);

            const register = useCallback(async (payload) => {
                setLoading(true);
                try {
                    const data = await getAccessToken.register(payload);
                    const tokenFromServer = data?.token || data?.accessToken || data?.AccessToken;
                    const userDto = data?.user || (decodeJwt(tokenFromServer) || null);
                    const walletDto = userDto?.WalletId || null;
                    const cartId = userDto?.cartId || null;

                    persist(tokenFromServer, userDto, walletDto, cartId);
                    return { success: true, user: userDto, wallet: walletDto, cart: cartId };
                } catch (err) {
                    return { success: false, error: err };
                } finally {
                    setLoading(false);
                }
            }, []);

            const logout = useCallback(async () => {
                try {
                    await getAccessToken.revoke();
                } catch {
                    // ignore errors
                } finally {
                    persist(null, null, null, null);
                    setToken(null);
                    setUser(null);
                    setWallet(null);
                    setCartId(null);
                }
            }, []);

            const refresh = useCallback(async () => {
                try {
                    const data = await getAccessToken.refresh();
                    const tokenFromServer = data?.token || data?.accessToken || data?.AccessToken;
                    const userDto = data?.user || (decodeJwt(tokenFromServer) || null);
                    const wallet = userDto?.WalletId || null;
                    const cart = userDto?.cartId || null;

                    persist(tokenFromServer, userDto, wallet, cart);
                    return tokenFromServer;
                } catch (err) {
                    persist(null, null, null, null);
                    console.error("Error refreshing token : ", err);
                    return null;
                }
            }, [wallet,cartId]);

            const topUp = useCallback(async (walletId, amount) => {
                try {
                    // call wallet top-up endpoint; adapt path if different
                    const res = await api.put(`/wallets/uid=${wallet?.UserID}`, {
                        WalletAccountID: walletId,
                        UserID: wallet.UserID,
                        Balance: (Number(wallet.Balance) + Number(amount)).toFixed(2),
                        TotalDeposits: (Number(wallet.TotalDeposits) + Number(amount)).toFixed(2),
                        TotalSpent: wallet.TotalSpent,
                        Description: wallet.Description
                    });
                    const updated = res.data;
                    // if backend returns DTO, map it; otherwise fetch wallet
                    const newWallet = updated?.wallet || updated || (await api.get(`/wallets/uid=${wallet.UserID}`)).data;
                    setWallet(newWallet);
                    persist(token, user, newWallet);
                    return { success: true, wallet: newWallet };
                } catch (err) {
                    return { success: false, error: err };
                }
            }, [token, user, wallet]);

            const value = {
                token,
                user,
                wallet,
                loading,
                isAuthenticated,
                login,
                register,
                logout,
                refresh,
                topUp,
                setWallet

            };

            return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
        };



/*import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, {setAccessToken,clearAccessToken} from "../services/api/api.js";
import {usersServices} from "../services/api/Users/usersServices.js";
import usersService from "../services/api/Auth/authService.js";

const STORAGE_KEY = 'auth';  // this will be used for storing { token, profile }

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

// JWT decode helper without external deps

const decodeJwt = (token) => {
    try
    {
        const parts = token.split('.'); //splitting token a the period char

        if (parts.length !== 3) return null; //Caters for invalid token

        const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/'); // Replace with + and /
        const json = decodeURIComponent(
            atob(payload)
                .split('')
                .map(c => '%' + (c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
            );

        return JSON.parse(json);
    }
    catch (err)
    {
        console.error('Error, occurred when decoding token', err);
        return null;
    }
};

export const AuthProvider = ({children}) => {
    const [userData, setUserData] = useState(null); // this will be used to store decoded user info || decoded minimal profile/claims
    const [loading, setLoading] = useState(false);
    const [token, setToken] = useState(null); //this is for raw access token

    //login = asyn

    //first load from localstorage on mount
    useEffect(() => {
      try
      {
          const raw = localStorage.getItem(STORAGE_KEY);

          if (raw)
          {
              const {token: storedToken, profile} = JSON.parse(raw);

              if (storedToken)
              {
                  setToken(storedToken);
                  setAccessToken(storedToken); // configure for api client access
              }

              if(profile) setUserData(profile);
          }
      }
      catch (err)
      {
          console.warn("Failed to load auth token from storage: ", err);
          localStorage.removeItem(STORAGE_KEY);
      }
      finally {
          setLoading(false);
      }
    },[]);

    //Persist token + profile to localstorage and set the api header
    const persist = useCallback((newToken, profile) => {
        setToken(newToken);
        setUserData(profile||null);

        if (newToken) setAccessToken(newToken); // if true persist it as the AccessToken
        else clearAccessToken();

        try
        {
            if (newToken || profile)
            {
                localStorage.setItem(STORAGE_KEY, JSON.stringify({token: newToken, profile}));
            }
            else
            {
                localStorage.removeItem(STORAGE_KEY);
            }
        }
        catch (err)
        {
            console.warn("Failed to persist auth : ", err);
        }
    }, []);

    //Login: => call the userServices (or api) and persist token/profile
    const login = useCallback(async (credentials) => {
        setLoading(false);
        try
        {
            // Note structure according to backend structure
            // expected: {accessToken, profile} or {token, user}

            const result = await usersService.login(credentials);
            const accessToken = result?.accessToken || result?.token;
            const profile = result?.profile || result?.user || null;

            //let's check the data from the response data
            if(!accessToken) throw new Error("No access token returned from login");

            // if profile not returned => we will try to decode the token
            const decoded = profile || decodeJwt(accessToken) || null

            // filter out data to withhold non-sensitive data
            const safeProfile = decoded
                ? {
                    sub: decoded.sub,
                    email: decoded.email,
                    name: decoded.name,
                    roles: decoded.roles,
                  }
                : profile;

            persist(accessToken, safeProfile); //persisting the Token and userdata to localstorage

            return { success: true, profile: safeProfile};
        }
        catch (err)
        {
            console.error("Login failed :  ", err);
            return { success: false, error: err }; //return error message and success state
        }
        finally
        {
            setLoading(false);
        }
    }, [persist]);

    //what to do when the user logs out => clear Accesstoken from storage

    // logout: clear everything
    const logout = useCallback(() => {
        persist(null,null); // persist nulls => our way of clearing any persisted data
        clearAccessToken();
    }, [persist]);

    // updating profile locally and persisiting ==> this is useful after profile edits
    const updateProfile = useCallback((patch) => {
        const next = {...(userData || {}), ...patch};

        setUserData(next);

        try
        {
            //get local token and update with latest changes/edits
            const raw = localStorage.getItem(STORAGE_KEY);
            const parsedData = JSON.parse(raw);
            parsedData.profile = next;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(parsedData));
        }
        catch (err)
        {
            console.warn("Failed to update profile in storage: ", err);
        }
    }, [userData]);

    //obtain Access Token
    const getAccessToken = useCallback(() => token, [token]);

    const value = {
        userData,
        token,
        loading,
        isAuthenticated: Boolean(token),
        login,
        logout,
        updateProfile,
        getAccessToken,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );

};
*/