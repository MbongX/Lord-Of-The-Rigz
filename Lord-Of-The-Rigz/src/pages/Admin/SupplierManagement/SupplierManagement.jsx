import React, { useState, useEffect } from "react";
//import "./SupplierManagement.css";
import Modal from "../../../components/Common/Modal.jsx"
import EditSupplierModal from "./EditSupplierModal.jsx";
import RegisterSupplier from "./RegisterSupplier.jsx";
import { useSupplierContext } from "../../../context/SupplierContext.jsx";
import {getCategoryName,getSupplierName} from "../../../services/Utils/mappers.js"
import { PenNibIcon,BinocularsIcon, TrashIcon } from "@phosphor-icons/react";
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
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedSupplier, setSelectedSupplier] = useState(null);
    const [searchTerm, setSearchTerm] = useState();


    useEffect(() => {
        getAllSuppliers();
    }, [getAllSuppliers]);

    const filteredSuppliers = /*searchTerm.trim() === "" || */ searchTerm === null
        ? suppliers
        : suppliers.filter(
            (supplier) =>
                supplier.supplierName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                supplier.products?.productName?.toLowerCase().incliudes(searchTerm.toLowerCase())
        );

    const handleAddSupplier = () => {
      setShowAddModal(true);
    };

    const handleCloseAddModal = () => {
        setShowAddModal(false);
    };

    const handleSupplierAdded = () => {
        getAllSuppliers();
        handleCloseAddModal();
    };

    const handleEditSupplier = (supplier) => {
        setSelectedSupplier(supplier);
        setShowAddModal(true);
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
                    <BinocularsIcon size={32} weight="bold"/>
                </button>
            </span>

            <span className="btn-group">
                <button className="btn-addSup" onClick={handleAddSupplier}>
                    + Add Supplier
                </button>
            </span>

            {loading ? (
                <p className="loading">Loading suppliers...</p>
            ) : filteredSuppliers.length === 0 ? (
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
                            <tr key={supplier.supplierID} className="table-row">
                                <td className="table-cell id-cell">
                                    {supplier.supplierID.toString()}
                                </td>

                                <td className="tabel-cell">
                                    <span className="supplier-name">
                                        {supplier.supplierName}
                                    </span>
                                </td>

                                <td className="table-cell">
                                    <span className="supplier-mail">
                                        {supplier.emailAddress.toString()}
                                    </span>
                                </td>

                                <td className="table-cell">
                                    <span className="supplier-address">
                                        {supplier.address}
                                    </span>
                                </td>

                                <td className="table-cell">
                                    <span className="enrollement-date">
                                        {supplier.createdDateTime}
                                    </span>
                                </td>

                                <td className="table-cell">
                                    <span className="last-edited-date">
                                        {supplier.lastUpdatedDateTime.toLocaleDateString()}
                                    </span>
                                </td>

                                <td className="table-cell action-cell">
                                    <div className="action-buttons">
                                        <button className="btn-action btn-edit" onClick={() => handleEditSupplier(supplier)} title="Edit supplier details">
                                            {/*Icon here*/}
                                            <PenNibIcon size={32} weight="bold" />
                                        </button>
                                        <button
                                            className="btn-action btn-delete"
                                            onClick={() => handleDeleteSupplier(supplier.supplierID)}
                                            title="Delete supplier"
                                        >
                                            🗑️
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
                title="Add New Supplier"
            >
                <RegisterSupplier onSupplierAdded={handleSupplierAdded} />
            </Modal>

            {showEditModal && selectedSupplier && (
                <Modal
                    isOpen={showEditModal}
                    onClose={handleCloseEditModal}
                    title="Edit Supplier"
                >
                    <EditSupplierModal
                        supplier={selectedSupplier}
                        onClose={handleCloseEditModal}
                        onSuccess={handleEditSuccess}
                        />
                </Modal>
            )}

        </div>
    )

};

export default SupplierManagement;