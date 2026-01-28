import api from '../api';

const ShoppingCartService = {
  // Get current user's active cart with items
  getActiveCart: async () => {
    const response = await api.get('/ShoppingCarts/active');
    return response.data;
  },

  // Add item to cart
  addItemToCart: async (productId, quantity = 1) => {
    const response = await api.post('/ShoppingCarts/items', {
      productId,
      quantity
    });
    return response.data;
  },

  // Update cart item quantity
  updateCartItemQuantity: async (cartItemId, quantity) => {
    const response = await api.put(`/ShoppingCarts/items/${cartItemId}`, {
      quantity
    });
    return response.data;
  },

  // Remove item from cart
  removeCartItem: async (cartItemId) => {
    const response = await api.delete(`/ShoppingCarts/items/${cartItemId}`);
    return response.data;
  },

  // Get cart item count
  getCartItemCount: async () => {
    const response = await api.get('/ShoppingCarts/items/count');
    return response.data;
  },

  // Checkout
  checkout: async (deliveryOption) => {
    const response = await api.post('/ShoppingCarts/checkout', {
      deliveryOption // 'PICKUP' or 'DELIVERY'
    });
    return response.data;
  }
};

export default ShoppingCartService;
