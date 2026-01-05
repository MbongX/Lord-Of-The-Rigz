import api from "../api.js";

export const shoppingCartServices = {

  // API Methods
  // Endpoints

  //Gets
  getAllShoppingCarts: async () => {
    const response = await api.get('/shoppingcarts/all');
    return response.data;
  },
  getShoppingCartByCartId: async (cid) => {
    const response = await api.get(`/shoppingcarts/cartId=${cid}`);
    return response.data;
  },
  getShoppingCartByWalletId: async (wid) => {
    const response = await api.get(`/shoppingcarts/wid=${wid}`);
    return response.data;
  },
  //Posts
  assignShoppingCart: async (shoppingCartData) => {
    const response = await api.post('/shoppingcart/assign-shoppingcart', shoppingCartData);
    return response.data;
  },
  addProductToShoppingCart: async (wid, shoppingCartData) => {
    const response = await api.post(`/shoppingcart/add-product=${wid}`,shoppingCartData);
    return response.data;
  },
    
  //Puts -> can introduct sid as url param
  UpdateCartByWalletId: async (wid, shoppingCartData) => {
    const response = await api.put(`/shoppingcart/wid=${wid}`, shoppingCartData);
    return response.data;
  },

  //Deletes
  removeProductFromCart: async (pid) => {
    const response = await api.delete(`/shoppingcart/remove-product=${pid}`);
    return response.data;
  },
  removeShoppingCartById: async (cid) => {
    const response = await api.delete(`/shoppingcart/remove-cart=${cid}`);
    return response.data;
  },
};