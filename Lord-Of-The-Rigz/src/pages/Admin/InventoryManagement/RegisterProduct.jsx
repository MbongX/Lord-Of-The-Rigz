import React, {useEffect, useState} from 'react';
import {useProductContext} from "../../../context/ProductContext.jsx";
import {useCategoryContext} from "../../../context/CategoryContext.jsx";
import {useSupplierContext} from "../../../context/SupplierContext.jsx";
import {rules, validateForm} from "../../../services/ValidationServices/validationServices.js";
import Modal from "../../../components/Common/Modal.jsx";
import "./RegisterProduct.css"
import toast from "react-hot-toast";

// Add onProductAdded prop here ↓
const RegisterProduct = ({ onProductAdded }) => {
    const {products, getAllProducts, registerNewProduct, loading: prodLoading, err: prodErr} = useProductContext();
    const {categories, loading: catLoading, err: catErr, getAllCategories} = useCategoryContext();
    const {supplier, loading: supLoading, err: supErr, getAllSuppliers} = useSupplierContext();

    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({
        ProductName: "",
        CategoryID: "",
        SupplierID: "",
        ProductDescription: "",
        StockQuantity: "",
        Price: "",
        isActive: true,
        ProductImage: null,
    });

    useEffect(() => {
        getAllCategories();
        getAllSuppliers();
    }, [getAllCategories, getAllSuppliers]);

    const [errors, setErrors] = useState({});

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        setForm({...form, ProductImage: file});
    };

    const handleChange = (e) => {
        const {name, value, type, checked} = e.target;

        setForm({
            ...form,
            [name]: type === "checkbox"
                ? checked
                : (name === "SupplierID" || name === "CategoryID" || name === "StockQuantity")
                    ? Number(value)
                    : name === "Price"
                        ? parseFloat(value)
                        : value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const newErrors = validateForm(form, rules.product);
        setErrors(newErrors);

        if (newErrors && Object.keys(newErrors).length > 0) {
            setShowModal(true);
            return;
        }

        console.log("submitting product:", form);

        try {
            const result = await registerNewProduct(form, form.ProductImage);

            if (result) {
                toast.success("✅ Product registered successfully!");

                // Reset form
                setForm({
                    ProductName: "",
                    CategoryID: "",
                    SupplierID: "",
                    ProductDescription: "",
                    StockQuantity: "",
                    Price: "",
                    isActive: true,
                    ProductImage: null,
                });

                // Refresh products list
                await getAllProducts();

                // Call the callback to close modal
                if (onProductAdded) {
                    onProductAdded();
                }
            } else {
                toast.error("❌ Failed to register product. Please try again.");
            }
        } catch (error) {
            console.error("Error submitting product:", error);
            toast.error(`❌ Error: ${error.message}`);
        }
    };

    return (
        <div className="register-product">
            <h2>Register Product</h2>

            <form onSubmit={handleSubmit} className="product-form">
                <label>
                    Product Name
                    <input
                        type="text"
                        name="ProductName"
                        value={form.ProductName}
                        onChange={handleChange}
                        required
                    />
                </label>
                <br/>

                <label>
                    Category
                    {catLoading ? (
                        <p>Loading categories...</p>
                    ) : catErr ? (
                        <p className="error">{catErr}</p>
                    ) : (
                        <select
                            name="CategoryID"
                            value={form.CategoryID}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select category</option>
                            {categories.map((cat) => (
                                <option key={cat.categoryID} value={cat.categoryID}>
                                    {cat.categoryName}
                                </option>
                            ))}
                        </select>
                    )}
                </label>
                <br/>

                <label>
                    Supplier
                    {supLoading ? (
                        <p>Loading suppliers...</p>
                    ) : supErr ? (
                        <p className="error">{supErr}</p>
                    ) : (
                        <select
                            name="SupplierID"
                            value={form.SupplierID}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select Supplier</option>
                            {supplier.map((sup) => (
                                <option key={sup.supplierID} value={sup.supplierID}>
                                    {sup.supplierName}
                                </option>
                            ))}
                        </select>
                    )}
                </label>
                <br/>

                <label>
                    Product Description
                    <input
                        type="text"
                        name="ProductDescription"
                        value={form.ProductDescription}
                        onChange={handleChange}
                        required
                    />
                </label>
                <br/>

                <label>
                    Price
                    <input
                        type="number"
                        name="Price"
                        step="0.01"
                        value={form.Price}
                        onChange={handleChange}
                        required
                    />
                </label>
                <br/>

                <label>
                    Stock Quantity
                    <input
                        type="number"
                        name="StockQuantity"
                        value={form.StockQuantity}
                        onChange={handleChange}
                        required
                    />
                </label>
                <br/>

                <label>
                    Product Image
                    <input
                        type="file"
                        name="ProductImage"
                        accept="image/*"
                        onChange={handleImageUpload}
                    />
                </label>
                {form.ProductImage && (
                    <img
                        src={URL.createObjectURL(form.ProductImage)}
                        alt="preview"
                        className="preview-image"
                    />
                )}
                <br/>

                <label>
                    Status
                    <input
                        type="checkbox"
                        name="isActive"
                        checked={form.isActive}
                        onChange={handleChange}
                    />
                    Active
                </label>
                <br/>

                <button type="submit" className="submit-btn">
                    Save Product
                </button>
            </form>

            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title="Validation Errors"
            >
                <ul>
                    {Object.values(errors).map((err, idx) => (
                        <li key={idx}>{err}</li>
                    ))}
                </ul>
            </Modal>
        </div>
    );
};

export default RegisterProduct;
