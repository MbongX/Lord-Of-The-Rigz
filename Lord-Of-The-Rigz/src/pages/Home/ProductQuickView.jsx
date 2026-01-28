import React, { useState } from 'react';
import { getCategoryName } from '../../services/Utils/mappers.js';
import toast from 'react-hot-toast';
import './ProductQuickView.css';

const ProductQuickView = ({ product, categories, onClose, onAddToCart }) => {
    const [quantity, setQuantity] = useState(1);
    const categoryName = getCategoryName(product.categoryID, categories);
    const imageUrl = product.productImage || 'https://via.placeholder.com/400x400?text=No+Image';

    const handleQuantityChange = (e) => {
        const value = parseInt(e.target.value);
        if (value > 0 && value <= (product.stockQuantity || 0)) {
            setQuantity(value);
        }
    };

    const handleAddToCart = () => {
        onAddToCart({ ...product, quantity });
        setQuantity(1);
        onClose();
    };

    const handleBackdropClick = (e) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    return (
        <div className="quick-view-backdrop" onClick={handleBackdropClick}>
            <div className="quick-view-modal">
                <button className="close-btn" onClick={onClose}>×</button>

                <div className="quick-view-content">
                    {/* Product Image */}
                    <div className="quick-view-image">
                        <img src={imageUrl} alt={product.productName} />
                    </div>

                    {/* Product Details */}
                    <div className="quick-view-details">
                        <p className="product-category">{categoryName}</p>

                        <h2 className="product-name">{product.productName}</h2>

                        <div className="product-rating">
                            <div className="stars">
                                {[...Array(5)].map((_, i) => (
                                    <span
                                        key={i}
                                        className={`star ${i < Math.floor(product.productRating || 0) ? 'filled' : ''}`}
                                    >
                    ★
                  </span>
                                ))}
                            </div>
                            <span className="rating-text">
                {product.productRating ? `${product.productRating.toFixed(1)} / 5` : 'No ratings'}
              </span>
                        </div>

                        <p className="product-description">{product.productDescription}</p>

                        {/* Price and Stock */}
                        <div className="price-stock-info">
                            <div className="price-section">
                                <span className="price-label">Price</span>
                                <span className="price-value">R{product.price?.toFixed(2)}</span>
                            </div>

                            <div className="stock-section">
                                <span className="stock-label">Stock</span>
                                <span className={`stock-value ${(product.stockQuantity || 0) > 0 ? 'in-stock' : 'out-of-stock'}`}>
                  {(product.stockQuantity || 0) > 0
                      ? `${product.stockQuantity} available`
                      : 'Out of stock'}
                </span>
                            </div>
                        </div>

                        {/* Quantity Selector */}
                        {(product.stockQuantity || 0) > 0 && (
                            <div className="quantity-selector">
                                <label className="quantity-label">Quantity</label>
                                <div className="quantity-input-group">
                                    <button
                                        className="quantity-btn"
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                    >
                                        −
                                    </button>
                                    <input
                                        type="number"
                                        min="1"
                                        max={product.stockQuantity || 0}
                                        value={quantity}
                                        onChange={handleQuantityChange}
                                        className="quantity-input"
                                    />
                                    <button
                                        className="quantity-btn"
                                        onClick={() => setQuantity(Math.min(product.stockQuantity || 0, quantity + 1))}
                                    >
                                        +
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Specifications */}
                        <div className="product-specs">
                            <div className="spec">
                                <span className="spec-label">Product ID:</span>
                                <span className="spec-value">#{product.productID}</span>
                            </div>
                            {product.supplierID && (
                                <div className="spec">
                                    <span className="spec-label">Supplier ID:</span>
                                    <span className="spec-value">#{product.supplierID}</span>
                                </div>
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="quick-view-actions">
                            <button
                                className="btn btn-primary"
                                onClick={handleAddToCart}
                                disabled={(product.stockQuantity || 0) === 0}
                            >
                                Add to Cart
                            </button>
                            <button className="btn btn-secondary" onClick={onClose}>
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductQuickView;
