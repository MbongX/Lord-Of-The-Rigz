import axios from 'axios';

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


// Default export for backward compatibility
export default api;