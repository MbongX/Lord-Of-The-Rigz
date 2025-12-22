import React from "react"
import {useState, useEffect} from "react";
import './ProductManagement.css'
import Modal from "../../../components/Common/Modal.jsx"

//functions
function handleAddProduct() {
    // I guess I need to redirect here
    // Change of plans the button will open the modal for adding a product
    return <Modal isOpen={true}/>
};

function ProductManagement()
{
    return (
        <div className="productManagement-container">
            <p className="productManagement-header">Product Inventory</p>
            <br/>

            <span className="input-search">
                <input type="text" placeholder="Search for Product ..."/>
                <button className="button-search" type="submit">Search</button>
            </span>

            <span className="btn-group" onClick={handleAddProduct} autoFocus={true} >

                <button className="btn-addProd">Add Product</button>
            </span>

            <table className="product-table">
              <tr className="table-headers">
                  <th>Image</th>
                  <th>Update Image</th>
                  <th>Name</th>
                  <th>Description</th>
                  <th colSpan="2">Quantity</th>
                  <th>Price</th>
                  <th>Update Product</th>
              </tr>
              <tr className="table-content">
                  <th name="prodImage" className="table-content-rows">
                      Product Image
                  </th>
                  <th name="btn-updateImage" className="table-content-rows">
                      Update Image Button
                  </th>
                  <th name="prodName" className="table-content-rows">
                      Product Name
                  </th>
                  <th name="prodDescription" className="table-content-rows">
                      Prod Description
                  </th>
                  <th name="prodQty" className="table-content-rows" colSpan="2">
                      Prod Quantity
                  </th>
                  <th name="prodPrice" className="table-content-rows">
                      Prod Price
                  </th>
                  <th name="btn-updateProduct" className="table-content-rows">
                      Update Product Button
                  </th>
              </tr>
            </table>

        </div>
    );
};

export default ProductManagement;