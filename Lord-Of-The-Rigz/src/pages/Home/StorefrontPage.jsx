import React, { useState, useEffect } from 'react';
import { useProductContext } from '../../context/ProductContext';
import { useCategoryContext } from '../../context/CategoryContext';
import { useShoppingCartContext } from '../../context/ShoppingCartContext';
import ProductCard from '../../components/Products/ProductCard';
import ProductQuickView from './ProductQuickView';
import Pagination from '../../components/Common/Pagination';
import './StorefrontPage.css';

const StorefrontPage = () => {
  const { products, loading, error, fetchProducts } = useProductsContext();
  const { categories } = useCategoriesContext();
  const { addToCart } = useShoppingCartContext();

  // Filter states
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [sortBy, setSortBy] = useState('name');
  const [showInStock, setShowInStock] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Quick view
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  // Filter and sort products
  const getFilteredProducts = () => {
    let filtered = [...products];

    // Category filter
    if (selectedCategory) {
      filtered = filtered.filter(p => p.categoryID === parseInt(selectedCategory));
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(p => 
        p.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.productDescription.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Price range filter
    if (priceRange.min) {
      filtered = filtered.filter(p => p.price >= parseFloat(priceRange.min));
    }
    if (priceRange.max) {
      filtered = filtered.filter(p => p.price <= parseFloat(priceRange.max));
    }

    // Stock filter
    if (showInStock) {
      filtered = filtered.filter(p => p.stockQuantity > 0);
    }

    // Sort
    switch (sortBy) {
      case 'name':
        filtered.sort((a, b) => a.productName.localeCompare(b.productName));
        break;
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdDateTime) - new Date(a.createdDateTime));
        break;
      default:
        break;
    }

    return filtered;
  };

  const filteredProducts = getFilteredProducts();
  
  // Pagination logic
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(startIndex, startIndex + itemsPerPage);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchTerm, priceRange, sortBy, showInStock]);

  const handleAddToCart = async (productId) => {
    const result = await addToCart(productId, 1);
    if (result.success) {
      alert('Product added to cart!');
    } else {
      alert(result.error || 'Failed to add product to cart');
    }
  };

  const handleQuickView = (product) => {
    setQuickViewProduct(product);
  };

  const handleClearFilters = () => {
    setSelectedCategory('');
    setSearchTerm('');
    setPriceRange({ min: '', max: '' });
    setSortBy('name');
    setShowInStock(false);
  };

  if (error) {
    return (
      <div className="storefront-error">
        <p>Error loading products: {error}</p>
      </div>
    );
  }

  return (
    <div className="storefront-container">
      {/* Filters Section */}
      <div className="storefront-filters">
        <h2>Filters</h2>

        {/* Search */}
        <div className="storefront-filter-group">
          <label>Search</label>
          <input
            type="text"
            className="storefront-input"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Category */}
        <div className="storefront-filter-group">
          <label>Category</label>
          <select
            className="storefront-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat.categoryID} value={cat.categoryID}>
                {cat.categoryName}
              </option>
            ))}
          </select>
        </div>

        {/* Price Range */}
        <div className="storefront-filter-group">
          <label>Price Range</label>
          <div className="storefront-price-inputs">
            <input
              type="number"
              className="storefront-input"
              placeholder="Min"
              value={priceRange.min}
              onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
            />
            <span>-</span>
            <input
              type="number"
              className="storefront-input"
              placeholder="Max"
              value={priceRange.max}
              onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
            />
          </div>
        </div>

        {/* In Stock Only */}
        <div className="storefront-filter-group">
          <label className="storefront-checkbox-label">
            <input
              type="checkbox"
              checked={showInStock}
              onChange={(e) => setShowInStock(e.target.checked)}
            />
            <span>In Stock Only</span>
          </label>
        </div>

        {/* Sort By */}
        <div className="storefront-filter-group">
          <label>Sort By</label>
          <select
            className="storefront-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="name">Name (A-Z)</option>
            <option value="price-low">Price (Low to High)</option>
            <option value="price-high">Price (High to Low)</option>
            <option value="newest">Newest First</option>
          </select>
        </div>

        <button className="cyberpunk-btn-secondary storefront-clear-btn" onClick={handleClearFilters}>
          Clear Filters
        </button>
      </div>

      {/* Products Grid */}
      <div className="storefront-main">
        <div className="storefront-header">
          <h1>Gaming PC Components</h1>
          <p>{filteredProducts.length} products found</p>
        </div>

        {loading ? (
          <div className="storefront-loading">Loading products...</div>
        ) : paginatedProducts.length === 0 ? (
                    <div className="storefront-empty">
            <p>No products found matching your criteria.</p>
          </div>
        ) : (
          <>
            <div className="storefront-grid">
              {paginatedProducts.map(product => (
                <ProductCard
                  key={product.productID}
                  product={product}
                  onAddToCart={handleAddToCart}
                  onQuickView={handleQuickView}
                />
              ))}
            </div>

            {/* Pagination */}
            <div className="storefront-pagination">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          </>
        )}
      </div>

      {/* Quick View Modal */}
      {quickViewProduct && (
        <ProductQuickView
          product={quickViewProduct}
          isOpen={!!quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          onAddToCart={handleAddToCart}
        />
      )}
    </div>
  );
};

export default StorefrontPage;

