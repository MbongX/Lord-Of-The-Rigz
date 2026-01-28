import React from 'react';
import './ProductCard.css';

const ProductCard = ({ product, onAddToCart, onQuickView }) => {
  const isOutOfStock = product.stockQuantity === 0;
  const discountedPrice = product.discountPercentage > 0
    ? product.price - (product.price * product.discountPercentage / 100)
    : product.price;

  const handleAddToCart = () => {
    if (!isOutOfStock) {
      onAddToCart(product.productID);
    }
  };

  return (
    <div className={`productcard-container ${isOutOfStock ? 'productcard-outofstock' : ''}`}>
      {isOutOfStock && (
        <div className="productcard-soldout-overlay">
          <span className="productcard-soldout-text">OUT OF STOCK</span>
        </div>
      )}

      {product.discountPercentage > 0 && !isOutOfStock && (
        <div className="productcard-discount-badge">
          -{product.discountPercentage}%
        </div>
      )}

      <div className="productcard-image" onClick={() => onQuickView(product)}>
        <img src={product.productImage} alt={product.productName} />
      </div>

      <div className="productcard-details">
        <h3 className="productcard-name">{product.productName}</h3>
        <p className="productcard-description">
          {product.productDescription.substring(0, 80)}...
        </p>

        <div className="productcard-footer">
          <div className="productcard-pricing">
            {product.discountPercentage > 0 ? (
              <>
                <span className="productcard-price-original">R {product.price.toFixed(2)}</span>
                <span className="productcard-price">R {discountedPrice.toFixed(2)}</span>
              </>
            ) : (
              <span className="productcard-price">R {product.price.toFixed(2)}</span>
            )}
          </div>

          <div className="productcard-stock">
            {isOutOfStock ? (
              <span className="productcard-stock-out">Out of Stock</span>
            ) : product.stockQuantity < 10 ? (
              <span className="productcard-stock-low">Only {product.stockQuantity} left</span>
            ) : (
              <span className="productcard-stock-available">In Stock</span>
            )}
          </div>
        </div>

        <div className="productcard-actions">
          <button
            className={`cyberpunk-btn productcard-addcart-btn ${isOutOfStock ? 'disabled' : ''}`}
            onClick={handleAddToCart}
            disabled={isOutOfStock}
          >
            {isOutOfStock ? 'Unavailable' : 'Add to Cart'}
          </button>
          <button
            className="cyberpunk-btn-secondary productcard-quickview-btn"
            onClick={() => onQuickView(product)}
          >
            Quick View
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
