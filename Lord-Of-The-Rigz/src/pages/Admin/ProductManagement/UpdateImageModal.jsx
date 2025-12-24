import React, { useState,useEffect } from 'react';
import { useProductContext } from "../../../context/ProductContext.jsx";
import productServices from "../../../services/Api/Products/productServices.js";
import toast from "react-hot-toast";
import "./UpdateImageModal.css";

const UpdateImageModal = ({ product, onClose, onSuccess }) => {
    const { getAllProducts } = useProductContext();

    const [selectedFile, setSelectedFile] = useState(null);
    const [preview, setPreview] = useState(product?.productImage || null);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [form, setForm] =useState({
        ProductID: '',
        ProductImage: '',
        }
    );

    useEffect(() => {
        console.log("Product Received:", product);
        if(product) {
            setForm({
                ProductID: product.productID || '',
            });
        }
    }, [product]);

    const handleFileSelect = (e) => {
        const file = e.target.files[0];

        if (file) {
            const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
            if (!validTypes.includes(file.type)) {
                toast.error("Please select a valid image file (JPG, PNG, GIF, WebP)");
                return;
            }

            const maxSize = 5 * 1024 * 1024;
            if (file.size > maxSize) {
                toast.error("File size must be less than 5MB");
                return;
            }

            setSelectedFile(file);

            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result);
            };

            reader.readAsDataURL(file);

            setForm({...form, ProductImage: file});
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!selectedFile) {
            toast.error("Please select an image file");
            return;
        }
        console.log("Product ID : ", form.ProductID);
        setLoading(true);
        try {
            const result = await productServices.updateProductImage(form,form.ProductImage);

            if (result) {
                toast.success("Product image updated successfully!");
                // Reset form
                setForm({
                    ProductID: "",
                    productImage: null,
                });
                await getAllProducts();
                onSuccess?.();
                onClose();
            } else {
                toast.error("Failed to update product image");
            }
        } catch (error) {
            console.error("Error updating product image:", error);
            toast.error("Error: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="update-image-modal">
            <div className="modal-content">
                <div className="modal-header">
                    <h2>Update Product Image</h2>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>

                <form onSubmit={handleSubmit} className="update-image-form">
                    <div className="form-group">
                        <label className="form-label">Product: {product?.productName}</label>
                    </div>

                    <div className="image-preview-section">
                        {preview ? (
                            <img src={preview} alt="Preview" className="image-preview" />
                        ) : (
                            <div className="no-image-placeholder">
                                <p>No image selected</p>
                            </div>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="imageFile" className="form-label">Select Image *</label>
                        <input
                            type="file"
                            id="imageFile"
                            accept="image/*"
                            onChange={handleFileSelect}
                            className="form-control"
                            disabled={loading}
                        />
                        <small className="text-muted">
                            Accepted formats: JPG, PNG, GIF, WebP (Max 5MB)
                        </small>
                    </div>

                    {selectedFile && (
                        <div className="file-info">
                            <p><strong>File name:</strong> {selectedFile.name}</p>
                            <p><strong>File size:</strong> {(selectedFile.size / 1024).toFixed(2)} KB</p>
                            <p><strong>File type:</strong> {selectedFile.type}</p>
                        </div>
                    )}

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
                            disabled={loading || !selectedFile}
                        >
                            {loading ? "Uploading..." : "Upload Image"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default UpdateImageModal;
