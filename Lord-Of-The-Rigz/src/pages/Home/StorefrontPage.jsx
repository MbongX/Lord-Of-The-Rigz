import React, {useState, useEffect, useRef} from 'react';
import {useNavigate} from 'react-router-dom';
import {useAuth0} from "@auth0/auth0-react";
import {useShoppingCartContext} from "../../context/ShoppingCartContext.jsx";
import {useProductContext} from '../../context/ProductContext.jsx';
import {useCategoryContext} from '../../context/CategoryContext.jsx';
import {getCategoryName} from '../../services/Utils/mappers.js';
import {useAuthLegacy} from "../../context/AuthContext.jsx";
import toast from 'react-hot-toast';
import './StorefrontPage.css';
import ProductQuickView from './ProductQuickView.jsx';

const Storefront = () => {
    const navigate = useNavigate();


    const {user: auth0User} = useAuth0();

    const {
        user: legacyUser,
        isAuthenticated,
        isAdmin,
    } = useAuthLegacy();

    const user = auth0User || legacyUser || null;

    /* Contexts */
    const {products, getAllProducts, loading: productsLoading} = useProductContext();
    const {categories, getAllCategories, loading: categoriesLoading} = useCategoryContext();

    /* ✅ Cart context – server authoritative */
    const {addItem, isInCart, getItemQuantity} = useShoppingCartContext();

    /* State */
    const [filteredProducts, setFilteredProducts] = useState([]);
    const loading = productsLoading || categoriesLoading;
    const [hasInitialized, setHasInitialized] = useState(false);

    const [viewMode, setViewMode] = useState('list');
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [showQuickView, setShowQuickView] = useState(false);

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [priceRange, setPriceRange] = useState([0, 100000]);
    const [sortBy, setSortBy] = useState('newest');
    const [stockFilter, setStockFilter] = useState('all'); // all, instock, outofstock
    
    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(12);

    const reconnectTimeoutRef = useRef(null);

    /* Load initial data */
    useEffect(() => {
        const initializeData = async () => {
            try {
                console.log('🚀 StorefrontPage: Initializing data...');
                await getAllProducts();
                await getAllCategories();
                setHasInitialized(true); //Mark intialized
                console.log('✅ StorefrontPage: Data loaded');
            } catch (error) {
                console.error(error);
                toast.error('Failed to load products');
            }
        };

        initializeData();
    }, [getAllProducts, getAllCategories]);

    /* Apply filters */
    useEffect(() => {
        console.log('🔍 StorefrontPage: Applying filters...', { productsLength: products.length, categoriesLength: categories.length });
        let filtered = [...products];

        if (searchTerm.trim()) {
            filtered = filtered.filter(p =>
                p.productName.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        if (selectedCategory !== 'all') {
            filtered = filtered.filter(
                p => p.categoryID.toString() === selectedCategory
            );
        }

        filtered = filtered.filter(
            p => p.price >= priceRange[0] && p.price <= priceRange[1]
        );

        // Stock filtering
        if (stockFilter === 'instock') {
            filtered = filtered.filter(p => (p.stockQuantity || 0) > 0);
        } else if (stockFilter === 'outofstock') {
            filtered = filtered.filter(p => (p.stockQuantity || 0) === 0);
        }

        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'price-low':
                    return a.price - b.price;
                case 'price-high':
                    return b.price - a.price;
                case 'popularity':
                    return (b.productRating || 0) - (a.productRating || 0);
                default:
                    return new Date(b.createdDateTime || 0) - new Date(a.createdDateTime || 0);
            }
        });

        console.log('✅ StorefrontPage: Filtered products:', filtered.length);
        //setFilteredProducts(filtered);
    },  [products, categories, searchTerm, selectedCategory, priceRange, sortBy, stockFilter]);

    // Pagination calculations
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

    // Reset to page 1 when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, selectedCategory, priceRange, sortBy, stockFilter]);

    /*  Correct cart interaction */
    const handleAddToCart = async (product) => {
        try {
            await addItem(product.productID, 1);
            toast.success('Item added to cart');
        } catch (error) {
            console.error(error);
            toast.error('Failed to add item to cart');
        }
    };

    const handleQuickView = (product) => {
        setSelectedProduct(product);
        setShowQuickView(true);
    };

    const maxPrice = Math.max(...products.map(p => p.price || 0), 100000);

    return (
        <div className="storefront">
            <div className="storefront-header">
                <h1>Our Products</h1>
                <p>Debug: Products: {products.length}, Loading: {loading.toString()}, Filtered: {filteredProducts.length}</p>
                <p>Discover our amazing collection of quality products</p>
            </div>

            <div className="storefront-container">
                <aside className="storefront-sidebar">
                    <div className="filter-section">
                        <h3>Filters</h3>

                        <input
                            type="text"
                            placeholder="Search products..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />

                        <select
                            value={selectedCategory}
                            onChange={e => setSelectedCategory(e.target.value)}
                        >
                            <option value="all">All Categories</option>
                            {categories.map(c => (
                                <option key={c.categoryID} value={c.categoryID}>
                                    {c.categoryName}
                                </option>
                            ))}
                        </select>

                        <select
                            value={stockFilter}
                            onChange={e => setStockFilter(e.target.value)}
                        >
                            <option value="all">All Stock</option>
                            <option value="instock">In Stock</option>
                            <option value="outofstock">Out of Stock</option>
                        </select>

                        <input
                            type="range"
                            min="0"
                            max={maxPrice}
                            value={priceRange[1]}
                            onChange={e => setPriceRange([0, Number(e.target.value)])}
                        />
                    </div>
                </aside>

                <main className="storefront-main">
                    {loading ? (
                        <p>Loading products...</p>
                    ) : (
                        <>
                            <div className="products-grid">
                                {filteredProducts.map(product => (
                                    <ProductCard
                                        key={product.productID}
                                        product={product}
                                        categories={categories}
                                        onQuickView={handleQuickView}
                                        onAddToCart={handleAddToCart}
                                    />
                                ))}
                            </div>
                            
                            {/* Pagination Controls */}
                            {totalPages > 1 && (
                                <div className="pagination">
                                    <button
                                        className="pagination-btn"
                                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                        disabled={currentPage === 1}
                                    >
                                        Previous
                                    </button>
                                    
                                    <div className="pagination-pages">
                                        {[...Array(totalPages)].map((_, idx) => (
                                            <button
                                                key={idx}
                                                className={`pagination-page ${currentPage === idx + 1 ? 'active' : ''}`}
                                                onClick={() => setCurrentPage(idx + 1)}
                                            >
                                                {idx + 1}
                                            </button>
                                        ))}
                                    </div>
                                    
                                    <button
                                        className="pagination-btn"
                                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                        disabled={currentPage === totalPages}
                                    >
                                        Next
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </main>
            </div>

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

/* ===== Sub Components ===== */

const ProductCard = ({product, categories, onQuickView, onAddToCart}) => {
    const categoryName = getCategoryName(product.categoryID, categories);
    const imageUrl = product.productImage || 'https://via.placeholder.com/300';
    const stockQuantity = product.stockQuantity || 0;
    const isOutOfStock = stockQuantity === 0;

    return (
        <div className={`product-card ${isOutOfStock ? 'out-of-stock' : ''}`}>
            <img src={imageUrl} alt={product.productName}/>
            <h3>{product.productName}</h3>
            <p>{categoryName}</p>
            <div className="price">R{product.price?.toFixed(2)}</div>
            
            <div className="stock-info">
                {isOutOfStock ? (
                    <span className="out-of-stock-label">SOLD OUT</span>
                ) : (
                    <span className="stock-count">{stockQuantity} in stock</span>
                )}
            </div>

            <div className="card-actions">
                <button onClick={() => onQuickView(product)}>Quick View</button>
                <button
                    onClick={() => onAddToCart(product)}
                    disabled={isOutOfStock}
                    className={isOutOfStock ? 'disabled' : ''}
                >
                    {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
                </button>
            </div>
        </div>
    );
};

export default Storefront;
