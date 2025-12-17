import { useEffect } from 'react';
import { useProductContext } from '../../context/ProductContext';
import ProductCard from './ProductCard'
import './Products.css'

const Products = () => {

    const {products, getAllProducts, loading, err} = useProductContext();

    useEffect( () => {
        getAllProducts()
    }, [getAllProducts]);

    if (loading) 
    {
      return (
        <div className = "products-loading flex-center">
          <div className = "spinner"></div>
        </div> //remove inline styling
      );
    }

    if (err)
    {
      return (
        <div className = "products-error text-center">
          <div className = "error-message">{err}</div>
        </div> //remove inline styling
      ); 
    }

    if (!Array.isArray(products) || products.length === 0)
    {
      return (
        <div className = "product-empty text-center">
          <div className = "text-muted">No products available.</div>
        </div> //remove inline style
      );
    }

    return (
        <div className = "products-container">
          <h2>Our Products</h2>
          <div className = "products-grid">
            {products.map(product => (
                <ProductCard key = {product.productID} product={product} />
            ))}
          </div>
        </div>
    );
};

export default Products;