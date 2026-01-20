import React, { useState } from "react";
import { useSupplierContext } from "../../../context/SupplierContext.jsx";
import toast from "react-hot-toast";
import "./RegisterSupplier.css";

const RegisterSupplier = ({ onSupplierAdded }) => {
    const { registerNewSupplier } = useSupplierContext();
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        supplierName: "",
        contactPerson: "",
        contactNumber: "",
        emailAddress: "",
        physicalAddress: "",
        websiteUrl: "",
        accountStatus: "Active",
        notes: ""
    });

    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));

        // Clear error for this field when user starts typing
        if (errors[name]) {
            setErrors((prev) => ({
                ...prev,
                [name]: ""
            }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        // Supplier Name validation
        if (!formData.supplierName.trim()) {
            newErrors.supplierName = "Supplier name is required";
        } else if (formData.supplierName.length < 2) {
            newErrors.supplierName = "Supplier name must be at least 2 characters";
        }

        // Contact Person validation
        if (!formData.contactPerson.trim()) {
            newErrors.contactPerson = "Contact person is required";
        }

        // Contact Number validation
        if (!formData.contactNumber.trim()) {
            newErrors.contactNumber = "Contact number is required";
        } else if (!/^[0-9]{10}$/.test(formData.contactNumber.replace(/\s/g, ""))) {
            newErrors.contactNumber = "Please enter a valid 10-digit phone number";
        }

        // Email validation
        if (!formData.emailAddress.trim()) {
            newErrors.emailAddress = "Email address is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.emailAddress)) {
            newErrors.emailAddress = "Please enter a valid email address";
        }

        // Physical Address validation
        if (!formData.physicalAddress.trim()) {
            newErrors.physicalAddress = "Physical address is required";
        }

        // Website URL validation (optional but validate format if provided)
        if (formData.websiteUrl && !/^https?:\/\/.+/.test(formData.websiteUrl)) {
            newErrors.websiteUrl = "Please enter a valid URL (e.g., https://example.com)";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            toast.error("Please fix the errors in the form");
            return;
        }

        setLoading(true);

        try {
            const supplierData = {
                supplierName: formData.supplierName.trim(),
                contactPerson: formData.contactPerson.trim(),
                contactNumber: formData.contactNumber.trim(),
                emailAddress: formData.emailAddress.trim().toLowerCase(),
                physicalAddress: formData.physicalAddress.trim(),
                websiteUrl: formData.websiteUrl.trim() || null,
                accountStatus: formData.accountStatus,
                notes: formData.notes.trim() || null
            };

            const result = await registerNewSupplier(supplierData);

            if (result) {
                toast.success(`Supplier "${formData.supplierName}" registered successfully!`);

                // Reset form
                setFormData({
                    supplierName: "",
                    contactPerson: "",
                    contactNumber: "",
                    emailAddress: "",
                    physicalAddress: "",
                    websiteUrl: "",
                    accountStatus: "Active",
                    notes: ""
                });

                // Notify parent component
                if (onSupplierAdded) {
                    onSupplierAdded();
                }
            }
        } catch (error) {
            console.error("Error registering supplier:", error);
            toast.error(
                error.response?.data?.message ||
                "Failed to register supplier. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-supplier-container">
            <form onSubmit={handleSubmit} className="register-supplier-form">
                {/* Row 1: Supplier Name & Contact Person */}
                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="supplierName">
                            Supplier Name <span className="required">*</span>
                        </label>
                        <input
                            type="text"
                            id="supplierName"
                            name="supplierName"
                            value={formData.supplierName}
                            onChange={handleChange}
                            placeholder="Enter supplier/company name"
                            className={errors.supplierName ? "input-error" : ""}
                            disabled={loading}
                        />
                        {errors.supplierName && (
                            <span className="error-message">{errors.supplierName}</span>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="contactPerson">
                            Contact Person <span className="required">*</span>
                        </label>
                        <input
                            type="text"
                            id="contactPerson"
                            name="contactPerson"
                            value={formData.contactPerson}
                            onChange={handleChange}
                            placeholder="Enter contact person name"
                            className={errors.contactPerson ? "input-error" : ""}
                            disabled={loading}
                        />
                        {errors.contactPerson && (
                            <span className="error-message">{errors.contactPerson}</span>
                        )}
                    </div>
                </div>

                {/* Row 2: Contact Number & Email */}
                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="contactNumber">
                            Contact Number <span className="required">*</span>
                        </label>
                        <input
                            type="tel"
                            id="contactNumber"
                            name="contactNumber"
                            value={formData.contactNumber}
                            onChange={handleChange}
                            placeholder="e.g., 0821234567"
                            className={errors.contactNumber ? "input-error" : ""}
                            disabled={loading}
                            maxLength={10}
                        />
                        {errors.contactNumber && (
                            <span className="error-message">{errors.contactNumber}</span>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="emailAddress">
                            Email Address <span className="required">*</span>
                        </label>
                        <input
                            type="email"
                            id="emailAddress"
                            name="emailAddress"
                            value={formData.emailAddress}
                            onChange={handleChange}
                            placeholder="e.g., supplier@company.com"
                            className={errors.emailAddress ? "input-error" : ""}
                            disabled={loading}
                        />
                        {errors.emailAddress && (
                            <span className="error-message">{errors.emailAddress}</span>
                        )}
                    </div>
                </div>

                {/* Row 3: Physical Address */}
                <div className="form-group full-width">
                    <label htmlFor="physicalAddress">
                        Physical Address <span className="required">*</span>
                    </label>
                    <textarea
                        id="physicalAddress"
                        name="physicalAddress"
                        value={formData.physicalAddress}
                        onChange={handleChange}
                        placeholder="Enter full physical address"
                        className={errors.physicalAddress ? "input-error" : ""}
                        disabled={loading}
                        rows={3}
                    />
                    {errors.physicalAddress && (
                        <span className="error-message">{errors.physicalAddress}</span>
                    )}
                </div>

                {/* Row 4: Website URL & Status */}
                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="websiteUrl">Website URL (Optional)</label>
                        <input
                            type="url"
                            id="websiteUrl"
                            name="websiteUrl"
                            value={formData.websiteUrl}
                            onChange={handleChange}
                            placeholder="https://www.supplier-website.com"
                            className={errors.websiteUrl ? "input-error" : ""}
                            disabled={loading}
                        />
                        {errors.websiteUrl && (
                            <span className="error-message">{errors.websiteUrl}</span>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="accountStatus">
                            Account Status <span className="required">*</span>
                        </label>
                        <select
                            id="accountStatus"
                            name="accountStatus"
                            value={formData.accountStatus}
                            onChange={handleChange}
                            disabled={loading}
                        >
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>
                </div>

                {/* Row 5: Notes */}
                <div className="form-group full-width">
                    <label htmlFor="notes">Additional Notes (Optional)</label>
                    <textarea
                        id="notes"
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                        placeholder="Any additional information about the supplier..."
                        disabled={loading}
                        rows={4}
                    />
                </div>

                {/* Submit Button */}
                <div className="form-actions">
                    <button
                        type="submit"
                        className="btn-submit"
                        disabled={loading}
                    >
                        {loading ? "Registering..." : "Register Supplier"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default RegisterSupplier;