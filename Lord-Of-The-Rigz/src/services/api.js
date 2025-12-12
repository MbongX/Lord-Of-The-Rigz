import axios from 'axios';

const API_URL = ''; //.Net URL

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

//Endpoint for file uploads
export const productAPI = {
  getAllProducts: () => api.get('/api/products'),
  getProductById: (id) => api.get(`/api/products/${id}`),
  uploadProduct: (formData) =>
    api.post('/api/products/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }) 
};


export default api;