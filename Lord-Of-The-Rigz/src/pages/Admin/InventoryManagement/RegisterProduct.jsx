import React, {useState} from 'react';
import "./RegisterProduct.css";
import {useProductContext} from "../../../context/ProductContext.jsx";



const RegisterProduct = () => {
    const {products, getAllProducts,registerNewProduct, loading, err} = useProductContext();
    const [form, setForm] = useState({
        ProductName: "",
        Category: "",
        Supplier: "",
        Description: "",
        Quantity: "",
        Price: "",
        isActive: true,
        Image: null,
    });

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        setForm({ ...form, Image:file});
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

        //Build formdata for backend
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

            {'//Form'}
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
                        name="CategoryID"
                        value={form.name}
                        onChange={handleChange}
                        required
                     />
                </label>
                     <br/>
                <label>
                    Supplier Name
                    <input
                      type="text"
                      name="SupplierID"
                      value={form.Supplier}
                      onChange={handleChange}
                      required
                    />
                </label>
                    <br/>
                <label>
                    Product Image
                    <input
                      type="file"
                      accept="image/*"
                      name="ProductImage"
                      onChange={handleImageUpload}
                      required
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
                      name="ProductDescription"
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
                      name="StockQuanity"
                      value={form.Quantity}
                      onChange={handleChange}
                      required
                    />
                </label>
                    <br/>
                <label>
                    Availability
                    <input
                      type="radio"
                      name="isActive"
                      value={form.isActive}
                      onChange={handleChange}
                      required
                    />
                </label>

                <br/>
                <br/>
                <button type="Submit" className="submit-btn" onSubmit={handleSubmit}>Submit</button>
            </form>
        </div>
    );

};

export default RegisterProduct;