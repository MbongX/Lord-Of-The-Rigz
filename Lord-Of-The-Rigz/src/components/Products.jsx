import { useState, useEffect } from 'react';
import { productAPI } from '../services/Api';
import './Products.css';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await productAPI.getAllProducts();
      console.log(response.data);
      setProducts(response.data.products);
    } catch (err) {
      setError('Failed to load products');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (productId) => {
    console.log(`Add product ${productId} to cart`);
    // We'll integrate cart functionality next
  };

  if (loading) return <div className="loading-message">Loading products...</div>;

  return (
    <div className="products-container">
      <div className="products-header">
        <h1>Products</h1>
        <button
          className="refresh-btn"
          onClick={fetchProducts}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {products.length === 0 ? (
        <div className="empty-message">No products found</div>
      ) : (
        <div className="products-grid">
          {products.map(product => (
            <div key={product.id} className="product-card">
              {product.imagePath && (
                <img
                  src={`http://localhost:5000/${product.imagePath}`}
                  alt={product.name}
                  className="product-image"
                />
              )}

              <div className="product-info">
                <h3 className="product-name">{product.ProductName}</h3>
                <p className="product-id">ID: {product.ProductId}</p>
                <p className="product-price">
                  R{product.ProductPrice?.toFixed(2) || '0.00'}
                </p>

                <button
                  className="add-to-cart-btn"
                  onClick={() => handleAddToCart(product.ProductId)}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
