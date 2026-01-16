// src/services/shoppingCartServices.js
import api from "../api.js";

export const shoppingCartServices = {

  // ======================================================
  // READ
  // ======================================================

  getCartByWalletId: async (walletId) => {
    const response = await api.get(`/shoppingcarts/wallet/${walletId}`);
    return response.data;
  },

  // ======================================================
  // ADD ITEM (implicit cart creation)
  // ======================================================

  addItemToCart: async (walletId, productId, quantity) => {
    const response = await api.post(
        `/shoppingcarts/wallet/${walletId}/items`,
        {
          productID: productId,
          quantity: quantity
        }
    );
    return response.data;
  },

  // ======================================================
  // UPDATE ITEM QUANTITY
  // ======================================================

  updateCartItemQuantity: async (cartItemId, quantity) => {
    const response = await api.put(
        `/shoppingcarts/items/${cartItemId}`,
        { quantity }
    );
    return response.data;
  },

  // ======================================================
  // REMOVE ITEM
  // ======================================================

  removeItemFromCart: async (cartItemId) => {
    const response = await api.delete(
        `/shoppingcarts/items/${cartItemId}`
    );
    return response.data;
  },

  // ======================================================
  // UPDATE CART STATUS
  // ======================================================

  updateCartStatus: async (walletId, status) => {
    const response = await api.put(
        `/shoppingcarts/wallet/${walletId}/status`,
        { cartStatus: status }
    );
    return response.data;
  },

  // ======================================================
  // CLEAR CART (optional UI action)
  // ======================================================

  clearCart: async (walletId) => {
    const response = await api.delete(
        `/shoppingcarts/wallet/${walletId}`
    );
    return response.data;
  },

  // ======================================================
  // CHECKOUT CATRT
  // ======================================================

  checkout: async (walletId) =>{
    const response = await api.post("/shoppingcart/checkout", {
      walletId
    });
    return response.data;
  }
};
