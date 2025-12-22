import React, {useState} from 'react';
import {useProductContext} from "../../../context/ProductContext.jsx";
import {rules,validateForm} from "../../../services/ValidationServices/validationServices.js";
import Modal from "../../../components/Common/Modal.jsx";
import "./RegisterProduct.css"



const RegisterProduct = () => {
    const {products, getAllProducts,registerNewProduct, loading, err} = useProductContext();
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({
        ProductName: "",
        CategoryName: "",
        SupplierName: "",
        Description: "",
        Quantity: "",
        Price: "",
        isActive: true,
        Image: null,
    });

    const [errors, setErrors] = useState({});

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        setForm({...form, Image: file});
    };

    const handleChange = (e) => {
        const {name, value, type, checked} = e.target;

        setForm({
            ...form,
            [name]: type === "checkbox" ? checked : value,
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // Run validations
        const newErrors = validateForm(form, rules.product);
        setErrors(newErrors);

        // Check if errors exists before submissions, else stop
        if (newErrors && Object.keys(newErrors).length > 0)
        {
          //console.warn("Validation failed:", newErrors);
          //return;
          setShowModal(true);
          return;
        }

        // Build formdata for backend
        const data = new FormData();
        Object.Keys(form).forEach((key) => {
            data.append(key, form[key]);
        });

        console.log("submitting product:", form);
        //call api endpoint
        //productServices.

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
                    Category Name
                     <input
                        type="text"
                        name="CategoryName"
                        value={form.CategoryName}
                        onChange={handleChange}
                        required
                     />
                </label>
                <br/>
                <label>
                    Supplier Name
                    <input
                      type="text"
                      name="SupplierName"
                      value={form.SupplierName}
                      onChange={handleChange}
                      required
                    />
                </label>
                <br/>
                <label>
                    Product Image
                    <input
                      type="file"
                      name="Image"
                      value={form.Image}
                      accept="image/*"
                      onChange={handleImageUpload}
                    />
                </label>
                {form.Image && (
                    <img
                      src={URL.createObjectURL(form.Image)}
                      alt="preview"
                      className="preview-image"
                    />
                )}
                <br/>
                <label>
                    Product Description
                    <input
                      type="text"
                      name="Description"
                      value={form.Description}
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
                    value={form.Price}
                    onChange={handleChange}
                    required
                    />
                </label>
                <br/>
                <label>
                    Quantity
                    <input
                      type="number"
                      name="Quantity"
                      value={form.Quantity}
                      onChange={handleChange}
                      required
                    />
                </label>
                <br/>
                <button
                    type="submit"
                    className="submit-btn">
                    Save Product
                </button>
            </form>

            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title="Validation Errors"
                >
                <ul>
                  {Object.values(errors).map((err,idx) => (
                      <li key={idx}>{err}</li>
                  ))}
                </ul>
            </Modal>
        </div>
    );
};

export default RegisterProduct;