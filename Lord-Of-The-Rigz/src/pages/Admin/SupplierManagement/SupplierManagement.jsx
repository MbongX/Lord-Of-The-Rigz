import React, { useState, useEffect } from "react";
import "./SupplierManagement.css";
import Modal from "../../../components/Common/Modal.jsx"
//import EditSupplierModal from "./EditSupplierModal.jsx";
import RegisterSupplier from "./RegisterSupplier.jsx";
import { useSupplierContext } from "../../../context/SupplierContext.jsx";
import Pagination from "../../../components/Common/Pagination.jsx";
import {getCategoryName,getSupplierName} from "../../../services/Utils/mappers.js"
import { PenNibIcon,BinocularsIcon, TrashIcon } from "@phosphor-icons/react";
import { Icons } from "../../../assets/icons/SiteIcons.jsx";
import toast from "react-hot-toast";


function SupplierManagement() {
    const {
        suppliers ,
        getAllSuppliers,
        getSupplierById,
        registerNewSupplier,
        updateSupplierById,
        removeSupplierById
    } = useSupplierContext();

    //states
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedSupplier, setSelectedSupplier] = useState(null);
    const [filteredSuppliers, setFilteredSuppliers] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);

    //pagination
    const [currentPage, setCurrentPage] = useState(1);
    const PAGE_SIZE = 5;

    useEffect(() =>{
        console.log("-=:Supplier Management Componented Mounted:=-");
        const initData = async() => {
            try {
                setLoading(true);
                const data = await getAllSuppliers();
                console.log("📞 getAllSuppliers() called");
                console.log("📤 Get All Suppliers Data Dump From Supplier Component: ",data);
                //data
            }
            catch (error)
            {
                console.error(error);
                toast.error("Failed to load suppliers:", error)
            }
            finally
            {
                setLoading(false);
            }
        };

        initData();
    }, [getAllSuppliers]);

    useEffect(() => {
        const list = Array.isArray(suppliers) ? suppliers : []

        if (!searchTerm.trim())
        {
            setFilteredSuppliers(list);
            return;
        }

        const filtered = list.filter(s =>
        s.supplierName?.toLowerCase().includes(searchTerm.toLowerCase())
        );

        setFilteredSuppliers(filtered);
    }, [suppliers, searchTerm])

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

    useEffect(() => {
        setCurrentPage(1);
    },[searchTerm]);

    // Pagination Data Slice
    const startIndex = (currentPage -1) * PAGE_SIZE;
    const paginatedSuppliers = filteredSuppliers.slice(
        startIndex,
        startIndex + PAGE_SIZE
    );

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
            {/* SEARCH */}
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
                    <Icons.PlusCircleIcon size={32} weight="bold"/>
                    Add Supplier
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
                        {/* Use Pagination data instead */}
                        {paginatedSuppliers.map((supplier) => (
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
                                    <span className="supplier-contact-person">
                                        {supplier.contactPerson}
                                    </span>
                                </td>
                                <td className="table-cell">
                                    <span className="supplier-contact-number">
                                        {supplier.phone}
                                    </span>
                                </td>
                                <td className="table-cell">
                                    <span className="supplier-mail">
                                        {supplier.email}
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
                                        {supplier.lastUpdatedDateTime
                                        ? new Date(supplier.lastUpdatedDateTime).toLocaleDateString()
                                        : "-"}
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
                                            <Icons.TrashIcon size={32} weight="bold" />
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

            {/* pagination component */}
            <Pagination
                align="start"
                currentPage={currentPage}
                totalItems={filteredSuppliers.length}
                pageSize={PAGE_SIZE}
                onPageChange={setCurrentPage}
            />

        </div>
    )

};

export default SupplierManagement;