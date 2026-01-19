import React, { useState, useEffect } from "react";
//import "./SupplierManagement.css";
import Modal from "../../../components/Common/Modal.jsx"
//import EditSupplierModal from "./EditSupplierModal.jsx";
//import RegisterSuppplierModal from "./RegisterSuppplierModal.jsx";
import { useSupplierContext } from "../../../context/SupplierContext.jsx";
import {getCategoryName,getSupplierName} from "../../../services/Utils/mappers.js"
import toast from "react-hot-toast";

function SupplierManagement() {
    const {
        suppliers = [],
        getAllSuppliers,
        loading,
        getSupplierById,
        registerNewSupplier,
        updateSupplierById,
        removeSupplierById
    } = useSupplierContext();

    //states
    const [showModal, setShowModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedSupplier, setSelectedSupplier] = useState(null);
    const [searchTerm, setSearchTerm] = useState(null);


    useEffect(() => {
        getAllSuppliers();
    }, [getAllSuppliers]);

    const filteredSuppliers = searchTerm.trim() === ""
        ? suppliers
        : suppliers.filter(
            (supplier) =>
                supplier.supplierName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                supplier.products?.productName?.toLowerCase().incliudes(searchTerm.toLowerCase())
        );

    const handleAddSupplier = () => {
      setShowModal(true);
    };

    const handleCloseAddModal = () => {
        setShowModal(false);
    };

    const handleSupplierAdded = () => {
        getAllSuppliers();
        handleCloseAddModal();
    };

    const handleEditSupplier = (supplier) => {
        setSelectedSupplier(supplier);
        setShowModal(true);
    };

    const handleCloseEditModal = () => {
        setShowEditModal(false);
        setSelectedSupplier(null);
    };

    const handleEditSuccess = () => {
        getAllSuppliers();
        handleCloseEditModal();
    };

    const handleDeleteSupplier = async (supplierId) => {
        const supplierName = getSupplierName(supplierId, suppliers);
        const confirmed = window.confirm(`Are you sure you want to delete "" ? This action cannot be undone.`);

        if (!confirmed) return;

        try  {
            const result = await removeSupplierById(supplierId);

            if (result)
            {
                toast.success(`"${supplierName}" deleted successfully!`);
                getAllSuppliers();
            }
            else
            {
                toast.error(`Failed to delete supplier`);
            }
        }
        catch (error) {
            console.error("Error deleting supplier:", error);
            toast.error(`Error deleting supplier: ${error.message}`);
        }
    }

    return(
        <div className="supplierManagement-container">
            <p className="productmanagement-header">Supplier Management</p>
            <br/>

            <span className="input-search">
                <input
                    type="text"
                    placeholder="Search for Supplier..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <button className="button-search" type="submit">
                    Search
                    <i className={"pi pi-search"}></i>
                </button>
            </span>

            <span className="btn-group">
                <button className="btn-addSup" onClick={handleAddSupplier}>
                    + Add Supplier
                </button>
            </span>

            {loading ? (
                <p className="loading">Loading suppliers...</p>
            ) : filteredSupplier.length === 0 ? (
                <p className="no-suppliers">no suppliers found. Add one to get started!</p>
            ) : (
                <div className="table-wrapper">
                    <table className="supplier-table">
                        <thead>
                        <tr className="table-headers">
                            <th>Supplier ID</th>
                            <th>Supplier Name</th>
                            <th>Contact Person</th>
                            <th>Contact Number</th>
                            <th>Email Address</th>
                            <th>Address</th>
                            <th>Supplier Enrollment Date</th>
                            <th>Last Updated</th>
                            <th>Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {filteredSuppliers.map((supplier) => (
                            <tr key={supplier._id}></tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )
            }

        </div>
    )

};

export default SupplierManagement;