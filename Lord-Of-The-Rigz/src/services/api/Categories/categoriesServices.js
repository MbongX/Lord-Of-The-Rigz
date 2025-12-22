import api from "../../api.js"

export const categoriesServices = {
  // Methods
  // Get Endpoints
  getAllCategories: async () => {
    const response = await api.get('categories/all');
    return response.data;
  },
  getCategoryById: async (cid) => {
    const  response = await api.get(`categories/cid=${cid}`);
    return response.data;
  },

  // Post Endpoints
  createCategory: async (categoryData) => {
    const response = await api.post("categories/create-category", categoryData, {
        headers: {'Content-Type': 'application/json'},
    });
    return response.data
  },
  // Put Endpoints

  // Delete Endpoints


};