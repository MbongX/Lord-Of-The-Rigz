import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth0 } from "@auth0/auth0-react";
import {useCartManager} from "../../context/useCartManager.jsx";
import { useProductContext } from '../../context/ProductContext.jsx';
import { useCategoryContext } from '../../context/CategoryContext.jsx';
import { getCategoryName } from '../../services/Utils/mappers.js';
import { useAuthLegacy } from "../../context/AuthContext.jsx";
import toast from 'react-hot-toast';
import './StorefrontPage.css';
import {UserRoundCog, WalletMinimal, ShoppingCart} from "lucide-react";
import ProductQuickView from './ProductQuickView.jsx';

const Storefront = () => {
    const navigate = useNavigate();
    const {user:auth0User} = useAuth0;
    const {
        token,
        user: legacyUser,
        wallet,
        isAuthenticated,
        login,
        register,
        logout,
        refresh,
        topUp,
        setWallet
    } = useAuthLegacy()
    const reconnectTimeoutRef = useRef(null);

    const user = auth0User || legacyUser;

    // Get data and methods from context providers
    const { products, getAllProducts } = useProductContext();
    const { categories, getAllCategories } = useCategoryContext();
    const { addToCart, getTotalItems } = useCartManager();


    // State Management
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    // UI State
    const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [showQuickView, setShowQuickView] = useState(false);

    // Filter & Search State
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [priceRange, setPriceRange] = useState([0, 100000]);
    const [sortBy, setSortBy] = useState('newest'); // 'newest', 'price-low', 'price-high', 'popularity'

    // Load initial data from context
    useEffect(() => {
        const initializeData = async () => {
            try {
                setLoading(true);
                console.log('📥 Storefront: Loading products and categories...');

                await getAllProducts();
                await getAllCategories();

                console.log('✅ Storefront: Data loaded successfully');
            } catch (error) {
                console.error('❌ Storefront: Error loading data:', error);
                toast.error('Failed to load products');
            } finally {
                setLoading(false);
            }
        };

        initializeData();
    }, [getAllProducts, getAllCategories]);

    // Initialize cart when user logs in
    useEffect(() => {
        if (user?.sub) {
            console.log('👤 User logged in, initializing cart...');
            // Cart initialization happens in useCartManager on first add
        }
    }, [user?.sub]);

    // Filter and sort products
    useEffect(() => {
        console.log('🔄 Storefront: Applying filters. Products count:', products.length);
        applyFilters();
    }, [products, searchTerm, selectedCategory, priceRange, sortBy]);

    // Setup polling for product updates
   /* useEffect(() => {
        setupPolling();

        return () => {
            if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current);
            }
        };
    }, [getAllProducts]);
    */

    const setupPolling = () => {
        const pollInterval = 30000; // 30 seconds

        reconnectTimeoutRef.current = setInterval(async () => {
            try {
                await getAllProducts();
                console.log('✅ Products updated via polling');
            } catch (error) {
                console.error('❌ Error polling products:', error);
            }
        }, pollInterval);
    };

    const applyFilters = () => {
        let filtered = [...products];

        // Search filter
        if (searchTerm.trim()) {
            filtered = filtered.filter((product) =>
                product.productName.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Category filter
        if (selectedCategory !== 'all') {
            filtered = filtered.filter(
                (product) => product.categoryID.toString() === selectedCategory
            );
        }

        // Price range filter - FIX: Use 'price' not 'productPrice'
        filtered = filtered.filter(
            (product) =>
                product.price >= priceRange[0] &&
                product.price <= priceRange[1]
        );

        // Sorting - FIX: Use correct field names from API
        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'price-low':
                    return a.price - b.price;
                case 'price-high':
                    return b.price - a.price;
                case 'popularity':
                    return (b.productRating || 0) - (a.productRating || 0);
                case 'newest':
                default:
                    return new Date(b.createdDateTime || 0) - new Date(a.createdDateTime || 0);
            }
        });

        setFilteredProducts(filtered);
    };

    const handleQuickView = (product) => {
        setSelectedProduct(product);
        setShowQuickView(true);
    };

    const handleAddToCart = async (product) => {
       //commenting out to test cart without login auth validation
        /* if (!user) {
            toast.error('Please log in to add items to cart');
            navigate('/login');
            return;
        }
        */


        await addToCart( product.productID, product);
    };

    const handlePriceRangeChange = (e) => {
        const newMax = parseInt(e.target.value);
        setPriceRange([priceRange[0], newMax]);
    };

    // FIX: Use 'price' field from API
    const maxPrice = Math.max(...products.map((p) => p.price || 0), 100000);

    return (
        <div className="storefront">
            {/* Header */}
            <div className="storefront-header">
                <h1>Our Products</h1>
                <p>Discover our amazing collection of quality products</p>
            </div>

            <div className="storefront-container">
                {/* Sidebar - Filters */}
                <aside className="storefront-sidebar">
                    <div className="filter-section">
                        <h3>Filters</h3>

                        {/* Search */}
                        <div className="filter-group">
                            <label className="filter-label">Search</label>
                            <input
                                type="text"
                                placeholder="Search products..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="search-input"
                            />
                        </div>

                        {/* Category Filter */}
                        <div className="filter-group">
                            <label className="filter-label">Category</label>
                            <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                className="filter-select"
                            >
                                <option value="all">All Categories</option>
                                {categories.map((category) => (
                                    <option key={category.categoryID} value={category.categoryID}>
                                        {category.categoryName}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Price Range Filter */}
                        <div className="filter-group">
                            <label className="filter-label">
                                Price Range: R{priceRange[0]} - R{priceRange[1]}
                            </label>
                            <input
                                type="range"
                                min="0"
                                max={maxPrice}
                                value={priceRange[1]}
                                onChange={handlePriceRangeChange}
                                className="price-slider"
                            />
                        </div>

                        {/* Sort Options */}
                        <div className="filter-group">
                            <label className="filter-label">Sort By</label>
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="filter-select"
                            >
                                <option value="newest">Newest</option>
                                <option value="price-low">Price: Low to High</option>
                                <option value="price-high">Price: High to Low</option>
                                <option value="popularity">Most Popular</option>
                            </select>
                        </div>

                        {/* Clear Filters Button */}
                        <button
                            className="btn btn-outline"
                            onClick={() => {
                                setSearchTerm('');
                                setSelectedCategory('all');
                                setPriceRange([0, maxPrice]);
                                setSortBy('newest');
                            }}
                        >
                            Clear Filters
                        </button>
                    </div>

                    {/* Update Status */}
                    <div className="connection-status">
                        <div className="status-indicator connected"></div>
                        <span>Updates every 30s</span>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="storefront-main">
                    {/* Toolbar */}
                    <div className="storefront-toolbar">
                        <div className="result-count">
                            {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''} found
                        </div>

                        {/* View Mode Toggle */}
                        <div className="view-mode-toggle">
                            <button
                                className={`toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
                                onClick={() => setViewMode('grid')}
                                title="Grid View"
                            >
                                ⊞
                            </button>
                            <button
                                className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
                                onClick={() => setViewMode('list')}
                                title="List View"
                            >
                                ☰
                            </button>
                        </div>
                    </div>

                    {/* Loading State */}
                    {loading ? (
                        <div className="loading-container">
                            <div className="spinner"></div>
                            <p>Loading products...</p>
                        </div>
                    ) : filteredProducts.length === 0 ? (
                        <div className="empty-state">
                            <p>No products found matching your filters.</p>
                            <button
                                className="btn btn-primary"
                                onClick={() => {
                                    setSearchTerm('');
                                    setSelectedCategory('all');
                                    setPriceRange([0, maxPrice]);
                                    setSortBy('newest');
                                }}
                            >
                                Clear Filters
                            </button>
                        </div>
                    ) : (
                        <>
                            {/* Grid View */}
                            {viewMode === 'grid' && (
                                <div className="products-grid">
                                    {filteredProducts.map((product) => (
                                        <ProductCard
                                            key={product.productID}
                                            product={product}
                                            onQuickView={handleQuickView}
                                            onAddToCart={handleAddToCart}
                                            categories={categories}
                                        />
                                    ))}
                                </div>
                            )}

                            {/* List View */}
                            {viewMode === 'list' && (
                                <div className="products-list">
                                    {filteredProducts.map((product) => (
                                        <ProductListItem
                                            key={product.productID}
                                            product={product}
                                            onQuickView={handleQuickView}
                                            onAddToCart={handleAddToCart}
                                            categories={categories}
                                        />
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </main>
            </div>

            {/* Quick View Modal */}
            {showQuickView && selectedProduct && (
                <ProductQuickView
                    product={selectedProduct}
                    categories={categories}
                    onClose={() => setShowQuickView(false)}
                    onAddToCart={handleAddToCart}
                />
            )}
        </div>
    );
};

// Product Card Component (Grid View)
const ProductCard = ({ product, onQuickView, onAddToCart, categories }) => {
    const categoryName = getCategoryName(product.categoryID, categories);
    const imageUrl = product.productImage || 'https://via.placeholder.com/300x300?text=No+Image';

    return (
        <div className="product-card">
            <div className="product-image-wrapper">
                <img src={imageUrl} alt={product.productName} className="product-image" />
                <div className="product-overlay">
                    <button
                        className="btn btn-primary"
                        onClick={() => onQuickView(product)}
                    >
                        Quick View
                    </button>
                </div>
            </div>

            <div className="product-details">
                <p className="product-category">{categoryName}</p>
                <h3 className="product-name">{product.productName}</h3>

                <p className="product-description">
                    {product.productDescription?.substring(0, 80)}...
                </p>

                <div className="product-footer">
                    <div className="product-price-stock">
                        <span className="product-price">R{product.price?.toFixed(2)}</span>
                        <span className={`stock-status ${product.stockQuantity > 0 ? 'in-stock' : 'out-of-stock'}`}>
              {product.stockQuantity > 0 ? `${product.stockQuantity} in stock` : 'Out of stock'}
            </span>
                    </div>

                    <button
                        className="btn btn-primary"
                        onClick={() => onAddToCart(product)}
                        disabled={product.stockQuantity === 0}
                    >
                        Add to Cart
                    </button>
                </div>
            </div>
        </div>
    );
};

// Product List Item Component (List View)
const ProductListItem = ({ product, onQuickView, onAddToCart, categories }) => {
    const categoryName = getCategoryName(product.categoryID, categories);
    const imageUrl = product.productImage || 'https://via.placeholder.com/150x150?text=No+Image';

    return (
        <div className="product-list-item">
            <img src={imageUrl} alt={product.productName} className="list-item-image" />

            <div className="list-item-details">
                <p className="product-category">{categoryName}</p>
                <h3 className="product-name">{product.productName}</h3>
                <p className="product-description">{product.productDescription}</p>

                <div className="list-item-footer">
                    <span className="product-price">R{product.price?.toFixed(2)}</span>
                    <span className={`stock-status ${product.stockQuantity > 0 ? 'in-stock' : 'out-of-stock'}`}>
            {product.stockQuantity > 0 ? `${product.stockQuantity} in stock` : 'Out of stock'}
          </span>
                </div>
            </div>

            <div className="list-item-actions">
                <button
                    className="btn btn-secondary"
                    onClick={() => onQuickView(product)}
                >
                    Quick View
                </button>
                <button
                    className="btn btn-primary"
                    onClick={() => onAddToCart(product)}
                    disabled={product.stockQuantity === 0}
                >
                    Add to Cart
                </button>
            </div>
        </div>
    );
};

export default Storefront;                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          