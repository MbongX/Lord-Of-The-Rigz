import {createContext,useContext,useState,useCallback} from "react";
import productServices from "../services/api/Products/productServices.js";

const ProductContext = createContext();

export const useProductContext = () => {
    const context = useContext(ProductContext);
    if(!context) {
        throw new Error('useProductContext must be used within a ProductProvider');
    }
    return context;
}

export const ProductProvider = ({children}) => {
  const [products,setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getAllProducts = useCallback(async () => {
      try
      {
        setLoading(true);
        setError(null);
        const data = await productServices.getAllProducts()
        setProducts(data);
      }
      catch (err)
      {
        setError(err.message || 'Failed to fetch products');
        console.error('Error fetching products: ', err);
      }
      finally
      {
        setLoading(false);
      }
  }, []);

};