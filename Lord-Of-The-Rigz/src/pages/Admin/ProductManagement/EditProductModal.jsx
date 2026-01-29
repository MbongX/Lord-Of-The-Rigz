import React, { useState, useEffect } from 'react';
import { useProductContext } from "../../../context/ProductContext.jsx";
import { useCategoryContext } from "../../../context/CategoryContext.jsx";
import { useSupplierContext } from "../../../context/SupplierContext.jsx";
import { rules, validateForm } from "../../../services/ValidationServices/validationServices.js";
import toast from "react-hot-toast";
import "./EditProductModal.css";

const EditProductModal = ({ product, onClose, onSuccess }) => {
    const { updateProduct } = useProductContext();
    const { categories = [] } = useCategoryContext();
    const { supplier: suppliers = [] } = useSupplierContext();

    const [form, setForm] = useState({
        ProductName: '',
        ProductDescription: '',
        Price: '',
        StockQuantity: '',
        CategoryID: '',
        SupplierID: '',
        IsActive: true,
    });

    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (product) {
            setForm({
                ProductName: product.productName || '',
                ProductDescription: product.productDescription || '',
                Price: product.price || '',
                StockQuantity: product.stockQuantity || '',
                CategoryID: product.categoryID || '',
                SupplierID: product.supplierID || '',
                IsActive: product.isActive || true,
            });
        }
    }, [product]);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm({
            ...form,
            [name]: type === 'checkbox' ? checked : value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const formErrors = validateForm(form, rules.product);
        if (Object.keys(formErrors).length > 0) {
            setErrors(formErrors);
            toast.error("Please fix the errors below");
            return;
        }

        setLoading(true);
        try {
            // Form is already in PascalCase, pass directly
            const result = await updateProduct(product.productID, form);

            if (result) {
                toast.success("Product updated successfully!");
                onSuccess?.();
                onClose();
            } else {
                toast.error("Failed to update product");
            }
        } catch (error) {
            console.error("Error updating product:", error);
            toast.error("Error: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="edit-product-modal">
            <div className="modal-content">
                <div className="modal-header">
                    <h2>Edit Product</h2>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>

                <form onSubmit={handleSubmit} className="edit-product-form">
                    <div className="form-group">
                        <label htmlFor="ProductName" className="form-label">Product Name *</label>
                        <input
                            type="text"
                            id="ProductName"
                            name="ProductName"
                            value={form.ProductName}
                            onChange={handleInputChange}
                            className={`form-control ${errors.ProductName ? 'is-invalid' : ''}`}
                            placeholder="Enter product name"
                        />
                        {errors.ProductName && <span className="error-text">{errors.ProductName}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="ProductDescription" className="form-label">Description *</label>
                        <textarea
                            id="ProductDescription"
                            name="ProductDescription"
                            value={form.ProductDescription}
                            onChange={handleInputChange}
                            className={`form-control ${errors.ProductDescription ? 'is-invalid' : ''}`}
                            placeholder="Enter product description"
                            rows="4"
                        />
                        {errors.ProductDescription && <span className="error-text">{errors.ProductDescription}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="Price" className="form-label">Price (ZAR) *</label>
                        <input
                            type="number"
                            id="Price"
                            name="Price"
                            value={form.Price}
                            onChange={handleInputChange}
                            className={`form-control ${errors.Price ? 'is-invalid' : ''}`}
                            placeholder="0.00"
                            step="0.01"
                            min="0"
                        />
                        {errors.Price && <span className="error-text">{errors.Price}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="StockQuantity" className="form-label">Stock Quantity *</label>
                        <input
                            type="number"
                            id="StockQuantity"
                            name="StockQuantity"
                            value={form.StockQuantity}
                            onChange={handleInputChange}
                            className={`form-control ${errors.StockQuantity ? 'is-invalid' : ''}`}
                            placeholder="0"
                            min="0"
                        />
                        {errors.StockQuantity && <span className="error-text">{errors.StockQuantity}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="CategoryID" className="form-label">Category *</label>
                        <select
                            id="CategoryID"
                            name="CategoryID"
                            value={form.CategoryID}
                            onChange={handleInputChange}
                            className={`form-control ${errors.CategoryID ? 'is-invalid' : ''}`}
                        >
                            <option value="">Select a category</option>
                            {categories.map((cat) => (
                                <option key={cat.categoryID} value={cat.categoryID}>
                                    {cat.categoryName}
                                </option>
                            ))}
                        </select>
                        {errors.CategoryID && <span className="error-text">{errors.CategoryID}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="SupplierID" className="form-label">Supplier *</label>
                        <select
                            id="SupplierID"
                            name="SupplierID"
                            value={form.SupplierID}
                            onChange={handleInputChange}
                            className={`form-control ${errors.SupplierID ? 'is-invalid' : ''}`}
                        >
                            <option value="">Select a supplier</option>
                            {suppliers.map((sup) => (
                                <option key={sup.supplierID} value={sup.supplierID}>
                                    {sup.supplierName}
                                </option>
                            ))}
                        </select>
                        {errors.SupplierID && <span className="error-text">{errors.SupplierID}</span>}
                    </div>

                    <div className="form-group checkbox-group">
                        <label htmlFor="IsActive" className="checkbox-label">
                            <input
                                type="checkbox"
                                id="IsActive"
                                name="IsActive"
                                checked={form.IsActive}
                                onChange={handleInputChange}
                            />
                            <span>Active</span>
                        </label>
                    </div>

                    <div className="modal-footer">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading}
                        >
                            {loading ? "Updating..." : "Update Product"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditProductModal;
