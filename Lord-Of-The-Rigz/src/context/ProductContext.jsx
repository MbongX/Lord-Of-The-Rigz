
import {createContext,useContext,useState,useCallback, useEffect} from "react";
import productServices from "../services/api/Products/productServices.js";

const ProductContext = createContext();

export const useProductContext = () => {
    const context = useContext(ProductContext);
    if(!context) {
        throw new Error('useProductContext must be used within a ProductProvider');
    }
    return context;
};

export const ProductProvider = ({children}) => {
  const [products,setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);

  const getAllProducts = useCallback(async () => {
    try {
      setLoading(true);
      setErr(null);
      const data = await productServices.getAllProducts();
      //console.log('getAllProducts result:', data);
      console.log('🔍 RAW API RESPONSE || Products Context:', data);
      console.log('🔍 data.data:', data.data);
      console.log('🔍 Array.isArray(data):', Array.isArray(data));
      console.log('🔍 Array.isArray(data.data):', Array.isArray(data.data));
      setProducts(Array.isArray(data) ? data : Array.isArray(data.data) ? data.data : []);
      return data;
    } catch (err) {
      setErr(err.message || 'Failed to fetch products');
      console.error('Error fetching products: ', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    console.log('🚀 ProductProvider mounted');
    getAllProducts();
  }, [getAllProducts]);

   const getProductsById = useCallback(async (id) => {
    try 
    {
      setLoading(true);
      setErr(null);

      const data = await productServices.getProductById(id);
      return data;
    }
    catch (err) 
    {
      setErr(err.message || 'Failed to fetch product');
      console.error('Error fetching product: ', err);
      return null;
    }
    finally
    {
      setLoading(false);
    }
  }, []);

  const registerProduct = useCallback(async (productData,imageFile) => {
    try 
    {
      setErr(null);
      //setLoading(true) => No need since we are registering a new product

      const data = await productServices.registerNewProduct(productData,imageFile);
      setProducts([...products, data]);
      return data;
    }
    catch (err)
    {
      setErr(err.message || 'Failed to register new product');
      console.error('Error creating product : ', err);
      return null;
    }
  }, [products]);

  const updateProduct = useCallback(async (id, productData) => {
    try
    {
      setErr(null);

      const data = await productServices.updateProduct(id, productData);
      setProducts(products.map(p => p.productID === id ? data : p));
      return data;
    }
    catch (err)
    {
      setErr(err.message || 'Failed to update product');
      console.error('Error updating product : ', err);
      return null;
    }
  }, [products]);

  //patch endpoint missing ??

  const deleteProductByID = useCallback(async (id) => {
    try
    {
    setErr(null);
    await productServices.deleteProductByID(id);
    setProducts(products.filter(p => p.productID !== id));
    return true;
    }
    catch (err)
    {
      setErr(err.message || 'Failed to delete product');
      console.error('Error deleting product : ', err);
      return false;
    }
  }, [products]);

  const value = {
    products,
    loading,
    err,
    getAllProducts,
    getProductById: getProductsById,
    registerNewProduct: registerProduct,
    updateProduct,
    deleteProduct: deleteProductByID,
  };

  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
};