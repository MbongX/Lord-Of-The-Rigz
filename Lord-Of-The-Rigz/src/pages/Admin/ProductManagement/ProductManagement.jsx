import React, { useState, useEffect } from "react";
import './ProductManagement.css'
import Modal from "../../../components/Common/Modal.jsx"
import RegisterProduct from "../InventoryManagement/RegisterProduct.jsx";
import EditProductModal from "./EditProductModal.jsx";
import UpdateImageModal from "./UpdateImageModal.jsx";
import { useProductContext } from "../../../context/ProductContext.jsx";
import { useCategoryContext } from "../../../context/CategoryContext.jsx";
import { useSupplierContext } from "../../../context/SupplierContext.jsx";
import { getCategoryName, getSupplierName } from "../../../services/Utils/mappers.js";
import toast from "react-hot-toast";

function ProductManagement() {
    const { products, getAllProducts, loading, deleteProduct } = useProductContext();
    const { categories = [] } = useCategoryContext();
    const { supplier: suppliers = [] } = useSupplierContext();

    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showImageModal, setShowImageModal] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        getAllProducts();
    }, [getAllProducts]);

    const filteredProducts = /*searchTerm.trim() === "" || */ searchTerm.trim() == ""
        ? products
        : products.filter(
            (product) =>
                product.productName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                product.productDescription?.toLowerCase().includes(searchTerm.toLowerCase())
        );

    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-ZA', {
            style: 'currency',
            currency: 'ZAR',
        }).format(price);
    };

    const handleAddProduct = () => {
        setShowAddModal(true);
    };

    const handleCloseAddModal = () => {
        setShowAddModal(false);
    };

    const handleProductAdded = () => {
        getAllProducts();
        handleCloseAddModal();
    };

    const handleEditProduct = (product) => {
        setSelectedProduct(product);
        setShowEditModal(true);
    };

    const handleCloseEditModal = () => {
        setShowEditModal(false);
        setSelectedProduct(null);
    };

    const handleEditSuccess = () => {
        getAllProducts();
        handleCloseEditModal();
    };

    const handleDeleteProduct = async (productId, productName) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${productName}"? This action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            const result = await deleteProduct(productId);

            if (result) {
                toast.success(`"${productName}" deleted successfully!`);
                getAllProducts();
            } else {
                toast.error("Failed to delete product");
            }
        } catch (error) {
            console.error("Error deleting product:", error);
            toast.error("Error: " + error.message);
        }
    };

    const handleUpdateImage = (product) => {
        setSelectedProduct(product);
        setShowImageModal(true);
    };

    const handleCloseImageModal = () => {
        setShowImageModal(false);
        setSelectedProduct(null);
    };

    const handleImageUpdateSuccess = () => {
        getAllProducts();
        handleCloseImageModal();
    };

    const handleAddToCart = (product) => {
        toast.success(`"${product.productName}" - Add to cart feature coming soon`);
    };

    return (
        <div className="productManagement-container">
            <p className="productManagement-header">Product Inventory</p>
            <br />

            <span className="input-search">
                <input
                    type="text"
                    placeholder="Search for Product..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <button className="button-search" type="submit">
                    Search
                </button>
            </span>

            <span className="btn-group">
                <button className="btn-addProd" onClick={handleAddProduct}>
                    + Add Product
                </button>
            </span>

            {loading ? (
                <p className="loading">Loading products...</p>
            ) : filteredProducts.length === 0 ? (
                <p className="no-products">No products found. Add one to get started!</p>
            ) : (
                <div className="table-wrapper">
                    <table className="product-table">
                        <thead>
                        <tr className="table-headers">
                            <th>Image</th>
                            <th>Name</th>
                            <th>Description</th>
                            <th>Quantity</th>
                            <th>Price</th>
                            <th>Category</th>
                            <th>Supplier</th>
                            <th>Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {filteredProducts.map((product) => (
                            <tr key={product.productID} className="table-row">
                                <td className="table-cell image-cell">
                                    {product.productImage ? (
                                        <img
                                            src={product.productImage}
                                            alt={product.productName}
                                            className="product-image"
                                        />
                                    ) : (
                                        <div className="no-image">No Image</div>
                                    )}
                                </td>

                                <td className="table-cell">
                                    <span className="product-name">{product.productName}</span>
                                </td>

                                <td className="table-cell">
                                        <span className="product-description">
                                            {product.productDescription?.substring(0, 50)}...
                                        </span>
                                </td>

                                <td className="table-cell quantity-cell">
                                        <span className={product.stockQuantity === 0 ? 'in-stock' : product.stockQuantity < 15 ? 'low-stock' : 'out-of-stock'}>
                                            {product.stockQuantity}
                                        </span>
                                </td>

                                <td className="table-cell price-cell">
                                    {formatPrice(product.price)}
                                </td>

                                <td className="table-cell">
                                    {getCategoryName(product.categoryID, categories)}
                                </td>

                                <td className="table-cell">
                                    {getSupplierName(product.supplierID, suppliers)}
                                </td>

                                <td className="table-cell actions-cell">
                                    <div className="action-buttons">
                                        <button
                                            className="btn-action btn-update-image"
                                            onClick={() => handleUpdateImage(product)}
                                            title="Update product image"
                                        >
                                            🖼️
                                        </button>

                                        <button
                                            className="btn-action btn-edit"
                                            onClick={() => handleEditProduct(product)}
                                            title="Edit product details"
                                        >
                                            ✏️
                                        </button>

                                        <button
                                            className="btn-action btn-delete"
                                            onClick={() => handleDeleteProduct(product.productID, product.productName)}
                                            title="Delete product"
                                        >
                                            🗑️
                                        </button>

                                        <button
                                            className="btn-action btn-cart"
                                            onClick={() => handleAddToCart(product)}
                                            title="Add to cart"
                                        >
                                            🛒
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}

            <Modal
                isOpen={showAddModal}
                onClose={handleCloseAddModal}
                title="Add New Product"
            >
                <RegisterProduct onProductAdded={handleProductAdded} />
            </Modal>

            {showEditModal && selectedProduct && (
                <Modal
                    isOpen={showEditModal}
                    onClose={handleCloseEditModal}
                    title="Edit Product"
                >
                    <EditProductModal
                        product={selectedProduct}
                        onClose={handleCloseEditModal}
                        onSuccess={handleEditSuccess}
                    />
                </Modal>
            )}

            {showImageModal && selectedProduct && (
                <Modal
                    isOpen={showImageModal}
                    onClose={handleCloseImageModal}
                    title="Update Product Image"
                >
                    <UpdateImageModal
                        product={selectedProduct}
                        onClose={handleCloseImageModal}
                        onSuccess={handleImageUpdateSuccess}
                    />
                </Modal>
            )}
        </div>
    );
}

export default ProductManagement;
