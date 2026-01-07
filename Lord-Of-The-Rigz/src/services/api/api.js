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