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
});

// Initialize API client with Auth0 token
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