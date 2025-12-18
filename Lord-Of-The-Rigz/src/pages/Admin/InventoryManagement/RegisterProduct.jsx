import React, {useState} from 'react';
import productServices from "../services/api/Products/productServices.js";
import {useProductContext} from "../../../context/ProductContext.jsx";

const {products, getAllProducts,registerNewProduct, loading, err} = useProductContext();

const RegisterProduct = () => {
    const [form, setForm] = useState({
        ProductName: "",
        Category: "",
        Supplier: "",
        Description: "",
        Quantity: "",
        Price: "",
        isActive: false,
        Image: null,
    });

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
            <form onSubmit={handleSubmit} className="register-product-form">
                {' Product Name '}
                <label>
                    Product name
                    <input
                        type="text"
                        name="ProductName"
                        value={form.name}
                        onChange={handleChange}
                        required
                    />
                </label>
                {'Product Category -> this will be fetched from the db as id\'s and display through using arrays and a dropdown' }
                <label>
                    Category Name
                     <input
                        type="text"
                        name="CategoryID"
                        value={form.name}
                        onchange={handleChange}
                        required
                     />
                </label>

                <label>
                    Supplier Name
                    <input
                      type="text"
                      name="SupplierID"
                      value={form.name}
                      onChange={handleChange}
                      required
                    />
                </label>

                <label>
                    Product Image
                    <input
                      type="file"
                      name="ProductImage"
                      onChange={handleChange}
                      required
                    />
                </label>

                <label>
                    Product Description
                    <input
                      type="text"
                      name="ProductDescription"
                      onChange={handleChange}
                      required
                    />
                </label>

                <label>
                    Price
                    <input
                    type="number"
                    name="Price"
                    value={form.name}
                    onChange={handleChange}
                    required
                    />
                </label>

                <label>

                </label>
            </form>
        </div>
    );

};