import api from "../api.js";
// This will be a collection of functions that handle all communications between my React app and Products endpoints from .Net backend => I can think of it as a translator between my React components and API

/*
* Next Export Service Object
* What: We export an object containing all product-related functions
* Why: So components can import like this:
* */

export const productServices = { //think of it as a class

  //Methods
  // -=Get Endpoints=-
  getAllProducts: async () => {
    const response = await api.get('/products/all');
    return response.data;
  },

  getProductsById: async (pid) => {
      const response = await api.get(`/products/pid=${pid}`);
      return response.data;
  },

  getProductsByCategoryId: async (cid) => {
      const response = await api.get(`products/cid=${cid}`);
      return response.data;
  },

  getProductsBySupplierId: async (sid) => {
      const response = await api.get(`/products/sid=${sid}`);
      return response.data;
  },

  // Posts
    registerNewProduct: async (productData, imageFile) => {
        console.log("=== registerNewProduct called ===");
        console.log("productData:", productData);
        console.log("imageFile:", imageFile);
        console.log("imageFile type:", typeof imageFile);
        console.log("imageFile instanceof File:", imageFile instanceof File);

        if (!productData.ProductName || !productData.ProductDescription) {
            throw new Error("ProductName and ProductDescription are required");
        }

        if (!imageFile) {
            throw new Error("Product image is required");
        }

        const formData = new FormData();

        formData.append("ProductName", productData.ProductName);
        formData.append("ProductDescription", productData.ProductDescription);
        formData.append("Price", productData.Price);
        formData.append("StockQuantity", productData.StockQuantity);
        formData.append("IsActive", productData.isActive);
        formData.append("SupplierID", productData.SupplierID);
        formData.append("CategoryID", productData.CategoryID);
        formData.append("productImage", imageFile);

        console.log("=== FormData contents ===");
        for (let [key, value] of formData.entries()) {
            if (value instanceof File) {
                console.log(`${key}: File(name=${value.name}, size=${value.size}, type=${value.type})`);
            } else {
                console.log(`${key}: ${value}`);
            }
        }

        try {
            const response = await api.post('/products/register', formData);
            return response.data;
        } catch (error) {
            console.error("Error in registerNewProduct:", error);
            throw error;
        }
    },
  // Puts
  updateProduct: async (pid, productData) => {
      const response = await api.put(`/products/productId=${pid}`, productData);
      return response.data;
  },
  
  //Patchs
  updateProductImage: async (productData, imageFile) => {
    const formData = new FormData();

      formData.append('ProductId', productData.ProductID);        // Add ProductId to body
      formData.append('productImage', imageFile);     // Ensure correct field name
    //send request
    const response = await api.patch('/products/productImage', formData);
    //return response
    return response.data;
  },

  //Deletes
  //deleting endpoint
  deleteProductByID: async (pid) => {
      const response = await api.delete(`products/pid=${pid}`);
      return response.data;
  },
};

export default productServices;