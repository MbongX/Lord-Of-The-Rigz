import React from 'react';
import Modal from "../../components/Common/Modal";
import './ProductQuickView.css';

const ProductQuickView = ({ product, isOpen, onClose, onAddToCart }) => {
  if (!product) return null;

  const isOutOfStock = product.stockQuantity === 0;
  const discountedPrice = product.discountPercentage > 0
    ? product.price - (product.price * product.discountPercentage / 100)
    : product.price;

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="productquickview-container">
        <div className="productquickview-image">
          {isOutOfStock && (
            <div className="productquickview-outofstock">OUT OF STOCK</div>
          )}
          <img src={product.productImage} alt={product.productName} />
        </div>

        <div className="productquickview-details">
          <h2 className="productquickview-name">{product.productName}</h2>
          
          <div className="productquickview-pricing">
            {product.discountPercentage > 0 ? (
              <>
                <span className="productquickview-price-original">
                  R {product.price.toFixed(2)}
                </span>
                <span className="productquickview-price">
                  R {discountedPrice.toFixed(2)}
                </span>
                <span className="productquickview-discount">
                  Save {product.discountPercentage}%
                </span>
              </>
            ) : (
              <span className="productquickview-price">
                                R {product.price.toFixed(2)}
              </span>
            )}
          </div>

          <p className="productquickview-description">{product.productDescription}</p>

          <div className="productquickview-stock">
            {isOutOfStock ? (
              <span className="productquickview-stock-out">Out of Stock</span>
            ) : product.stockQuantity < 10 ? (
              <span className="productquickview-stock-low">
                Only {product.stockQuantity} remaining
              </span>
            ) : (
              <span className="productquickview-stock-available">
                {product.stockQuantity} in stock
              </span>
            )}
          </div>

          <div className="productquickview-actions">
            <button
              className={`cyberpunk-btn ${isOutOfStock ? 'disabled' : ''}`}
              onClick={() => !isOutOfStock && onAddToCart(product.productID)}
              disabled={isOutOfStock}
            >
              {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default ProductQuickView;

