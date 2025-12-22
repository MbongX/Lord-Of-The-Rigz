import React, {useEffect, useState} from 'react';
import {useProductContext} from "../../../context/ProductContext.jsx";
import {useCategoryContext} from "../../../context/CategoryContext.jsx";
import {useSupplierContext} from "../../../context/SupplierContext.jsx";
import {rules,validateForm} from "../../../services/ValidationServices/validationServices.js";
import Modal from "../../../components/Common/Modal.jsx";
import "./RegisterProduct.css"
import toast from "react-hot-toast";



const RegisterProduct = () => {
    const {products, getAllProducts,registerNewProduct, loading:prodLoading, err:prodErr} = useProductContext();
    const {categories,loading:catLoading,err:catErr,getAllCategories} = useCategoryContext();
    const {supplier,loading:supLoading,err:supErr,getAllSuppliers} = useSupplierContext();
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({
        ProductName: "",
        CategoryID: "",
        SupplierID: "",
        ProductDescription: "",
        Quantity: "",
        Price: "",
        isActive: true,
        Image: null,
    });

    useEffect(() => {
      //fetch categories and suppliers when page loads
      getAllCategories();
      getAllSuppliers();
    }, [getAllSuppliers,getAllSuppliers]);

    const [errors, setErrors] = useState({});

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        setForm({...form, Image: file});
    };

    const handleChange = async (e) => {
        const {name, value, type, checked} = e.target;

        setForm({
            ...form,
            [name]: type === "checkbox"
                ? checked
                : value === "SupplierId" || name === "CategoryName"
                ? Number(value)  //cast to int
                : value,
        });
    };

    const handleSubmit = async (e) => {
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
        Object.keys(form).forEach((key) => {
            data.append(key, form[key]);
        });

        console.log("submitting product:", form);
        //call api endpoint
        //productServices.
        try
        {
          const result = await registerNewProduct(data);

          if (result)
          {
            toast.success("✅ Product registered successfully!");
            setForm({
              ProductName: "",
              CategoryName: "",
              SupplierId: "",
              Description: "",
              Quantity: "",
              Price: "",
              isActive: true,
              Image: null,
            });
          }
          else
          {
            toast.error("❌ Failed to register product. Please try again.");
          }
        }
        catch(error)
        {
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
                    Category Name
                    {catLoading ? (
                        <p>Loading categories ...</p>
                    ) : catErr ? (
                        <p className="error">{catErr}</p>
                    ) : (
                        <select
                          name="CategoryID"
                          value={form.CategoryID}
                          onChange={handleChange}
                          required
                        >
                          <option value={0}>Select category</option>
                          {categories.map((cat) => (
                              <option key={cat.CategoryID } value={cat.CategoryID}>
                                {cat.categoryName}
                              </option>
                          ))}
                        </select>
                    )}
                </label>
                <br/>
                <label>
                    Supplier Name
                    {supLoading ? (
                        <p>Loading suppliers ...</p>
                    ) : supErr ? (
                        <p className="error">{supErr}</p>
                    ) : (
                        <select
                          name="SupplierID"
                          value={form.SupplierID}
                          onChange={handleChange}
                          required
                        >
                          <option value={0}>Select Supplier</option>
                          {supplier.map((sup, idx) => (
                              <option key={sup.supplierID || idx} value={sup.supplierID}>
                                {sup.supplierName}
                              </option>
                          ))}
                        </select>
                    )}
                </label>
                <br/>
                <label>
                    Product Image
                    <input
                      type="file"
                      name="Image"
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
                <label>
                  Status
                  <input
                    type="radio"
                    name="isActive"
                    checked={form.isActive}
                    readOnly
                  />
                  Active
                </label>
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