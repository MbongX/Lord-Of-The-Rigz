import axios from 'axios';

const API_URL = 'http://localhost:5059/api'; //.Net URL

const Api = axios.create({
  baseURL: API_URL,
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': '*/*'
  }
});

//Endpoint for file uploads
export const productAPI = {
  getAllProducts: () => Api.get('/products/all'),
  getProductById: (id) => Api.get(`/products/pid=${id}`),
  uploadProduct: (formData) =>
    Api.post('/products/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }) 
};


export default Api;