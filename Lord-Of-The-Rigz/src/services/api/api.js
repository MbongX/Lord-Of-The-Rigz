// src/services/api.js
import axios from "axios";

const BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5059/api";

export const api = axios.create({
    baseURL: BASE,
    withCredentials: false // no httpOnly cookie usage
});

let accessToken = null;

export const setAccessToken = (token) => {
    accessToken = token;
};

export const clearAccessToken = () => {
    accessToken = null;
};

// Helper to read refresh token from localStorage
const getStoredRefreshToken = () => {
    try {
        const raw = localStorage.getItem("auth");
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return parsed?.refreshToken || parsed?.refresh || null;
    } catch {
        return null;
    }
};

// Helper to persist tokens and optional profile/wallet
export const persistAuth = ({ accessToken: at, refreshToken: rt, profile, wallet } = {}) => {
    try {
        const raw = localStorage.getItem("auth");
        const parsed = raw ? JSON.parse(raw) : {};
        const next = {
            ...parsed,
            token: at ?? parsed.token ?? null,
            refreshToken: rt ?? parsed.refreshToken ?? parsed.refresh ?? null,
            profile: profile ?? parsed.profile ?? null,
            wallet: wallet ?? parsed.wallet ?? null
        };
        localStorage.setItem("auth", JSON.stringify(next));
        setAccessToken(next.token);
    } catch (e) {
        console.warn("persistAuth failed", e);
    }
};

export const clearAuthStorage = () => {
    try {
        localStorage.removeItem("auth");
    } catch {}
    clearAccessToken();
};

api.interceptors.request.use((config) => {
    if (accessToken) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
});

// Response interceptor: on 401 attempt refresh using stored refresh token
api.interceptors.response.use(
    (res) => res,
    async (err) => {
        const originalRequest = err.config;
        if (!originalRequest) return Promise.reject(err);

        if (err.response && err.response.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            try {
                const refreshToken = getStoredRefreshToken();
                if (!refreshToken) throw new Error("No refresh token available");

                const refreshRes = await axios.post(
                    `${BASE}/users/refresh`,
                    { refreshToken }, // backend must accept refresh token in body
                    { headers: { "Content-Type": "application/json" } }
                );

                if (!refreshRes || !refreshRes.data) throw new Error("Refresh failed");

                const data = refreshRes.data;
                const newAccess = data?.token || data?.accessToken || data?.AccessToken;
                const newRefresh = data?.refreshToken || data?.refresh || data?.RefreshToken;

                if (!newAccess) throw new Error("No access token returned on refresh");

                // Persist tokens and update in-memory token
                persistAuth({ accessToken: newAccess, refreshToken: newRefresh });

                // Retry original request with new token
                originalRequest.headers = originalRequest.headers || {};
                originalRequest.headers.Authorization = `Bearer ${newAccess}`;

                return api(originalRequest);
            } catch (refreshErr) {
                // Clear local auth and propagate error
                clearAuthStorage();
                return Promise.reject(refreshErr);
            }
        }
        return Promise.reject(err);
    }
);

export default api;


/*
import axios from 'axios';
import {useAuth0} from "@auth0/auth0-react";
import {useEffect, useState} from "react";

// this will be for regular http endpoints
//export const apiHttp = axios.create({
//  baseURL : import.meta.env.VITE_API_BASE_URL_HTTP || 'http://localhost:5059/api',
//  headers: {
//    'Content-Type': 'application/json',
//  },
//});

// This will be for secure HTTPS endpointsa
//export const apiHTTPS = axios.create({
//  baseURL : import.meta.env.VITE_API_BASE_URL_HTTPS || 'https://localhost:7130/api',
//  headers : {
//    'Content-Type' : 'application/json',
//  },
//});

//changing to using one single client
export const api = axios.create({
    baseURL : import.meta.env.VITE_API_BASE_URL || 'http://localhost:5059/api',
    //headers : {
    //    'Content-Type' : 'application/json',
    //},
    //withCredentials:true // this is essential in sending/receiving httpOnly cookies
});

let accessToken = null;

export const setAccessToken = (token) => {
    accessToken = token;
};

export const clearAccessToken = () => {
    accessToken = null;
};

api.interceptors.request.use(config => {
    if (accessToken)
    {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${accessToken}`;
    }
    console.log("Outgoing request:", config)
    return config;
});
    // Response interceptor to attempt refresh on Status code 401
api.interceptors.response.use(
        res => res,
        async err => {
            const originalRequest = err.config;
            if (err.response && err.response.status === 401 && !originalRequest._retry)
            {
                try
                {
                    // in this case, call the refresh endpoint (cookie will be sent as well)
                    const refreshRes = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5059/api'}/users/refresh`, {
                        method: 'POST',
                        headers: { "Content-Type": "application/json" },
                        //credentials: 'include'

                    });

                    if (!refreshRes.ok) throw new Error('Refresh failed');
                    const data = await refreshRes.json();
                    setAccessToken(data.accessToken || data.AccessToken);

                    //retry original request with new token
                    originalRequest.headers.Authorization = `Bearer ${accessToken}`;

                    return axios(originalRequest);
                }
                catch (refreshErr)
                {
                    //refresh failed - clear token and redirect to login if desired (we can make this optional - still need to think it through)
                    setAccessToken(null);

                    return Promise.reject(refreshErr);

                }
            }
            return Promise.reject(err);
        }
    );


//==========================================
// Auth0 Section
// Initialize API client with Auth0 token - TODO: Implement later once done
export const initalizeApiClient = (token) => {
  // Add token to every request if provided
  if (token)
  {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }
  return api;
};

// Custom hook to initialize and manage API Clients with Auth0
export const useApiClient = () => {
    const { getAccessToken, isLoading} = useAuth0();
    const [client, setClient] = useState(null);

useEffect(() => {
    const setupClient = async () => {
        if (isLoading) {
            try {
                const token = await getAccessToken();
                const initializeClient = initalizeApiClient(token);
                setClient(initializeClient);
            }
            catch (error)
            {
                console.error("Failed to initialize API client:", error);
                //Still set the client even if token fetch fails, it will just not have the auth header
                setClient(api);
            }
        }
    };

    setupClient();
}, [getAccessToken,isLoading]);

return client;
};

// Direct access to the API client (this will be useful for non-componenet usage)
export const getApiClient = () => api;
// Default export for backward compatibility
export default api;
*/