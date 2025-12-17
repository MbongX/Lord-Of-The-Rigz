import api from "../../api.js";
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
    const response = await api.get('/products/all')
    return response.data
  },

  getProductsById: async (pid) => {
      const response = await api.get(`/products/pid=${pid}`)
      return response.data
  },

  getProductsByCategoryId: async (cid) => {
      const response = await api.get(`products/cid=${cid}`)
      return response.data
  },

  getProductsBySupplierId: async (sid) => {
      const response = await api.get(`/products/sid=${sid}`)
      return response.data
  },

  // Posts
  registerNewProduct: async (productData, imageFile) => {
    const formData = new FormData()
    formData.append(
    'productDto',
      new Blob([JSON.stringify(productData)], {type: 'application/json'})
    )
    //mini-validation on imageFile || in this we are simply appending the image to the form data
    if(imageFile)
    {
      formData.append('ProductImage', imageFile)
    }

    //Posts 
    //making the request to the endpoint with the necessary data
    const response = await api.post('/products/register', formData, {
        headers: {'Content-Type': 'multipart/form-data'},
    })
    //return response from api
    return response.data;
  },

  // Puts
  updateProduct: async (pid, productData) => {
      const response = await api.put('/products/productId=${pid}', productData);
      return response.data;
  },
  
  //Patchs
  updateProductImage: async (pid, imageFile) => {
    const formData = new FormData();

    //Add DTO to Form as JSON BLob
    formData.append(
        'imageUpdateDto',
        new Blob([JSON.stringify({productID: pid})], {type: 'application/json'})
    );

    // Add image file to form
    formData.append('ProductImage', imageFile);

    //send request
    const response = await api.patch('/products/productImage', formData, {
        headers: {'Content-Type': 'multipart/form-data'},
    });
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