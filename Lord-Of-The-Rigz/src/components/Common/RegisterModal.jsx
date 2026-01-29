import { useState } from 'react'
import { useUsersContext } from "../../context/UsersContext.jsx"
import "../../styles/cyberpunk.css"
import toast from "react-hot-toast";

function RegisterModal({ onClose })  {
    const {users, loadingUser, errorUser, registerUser} = useUsersContext();
    const [formData, setFormData] = useState({
        Firstname: "",
        Middlename: "",
        Lastname: "",
        IDNumber: "",
        PassportNumber: "",
        DOB: "",
        EthnicGroup: "",
        Gender: "",
        EmailAddress: "",
        ContactNumber: "",
        Username: "",
        Password: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
        if (fieldErrors[name]) {
            setFieldErrors(prev => ({
                ...prev,
                [name]: ''
            }))
        }
    }

    const validateForm = () => {
        const errors = {}
        if (!formData.Firstname.trim()) errors.Firstname = 'Firstname required'
        if (!formData.Lastname.trim()) errors.Lastname = 'Lastname required'
        if (!formData.EmailAddress.includes('@')) errors.EmailAddress = 'Invalid email'
        if (formData.Password.length < 8) errors.Password = 'Min 8 characters'
        if (formData.IDNumber && formData.IDNumber.length !== 13) {
            errors.IDNumber = 'ID must be 13 digits'
        }
        if (formData.ContactNumber && formData.ContactNumber.replace(/\D/g, '').length < 10) {
            errors.ContactNumber = 'Min 10 digits'
        }
        if (!formData.DOB) errors.DOB = 'Date of birth required'
        if (!formData.Gender) errors.Gender = 'Gender required'
        return errors
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setSuccess('')

        const errors = validateForm()
        if (Object.keys(errors).length > 0) {
            setFieldErrors(errors)
            setError('Please fix the errors below')
            return
        }

        setLoading(true)

        try {
            /*
            const response = await fetch(
                `${import.meta.env.VITE_API_URL}/api/users/register`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                }
            )

            if (!response.ok) {
                const data = await response.json()
                throw new Error(data.message || 'Registration failed')
            }*/
            console.log("submitting product:", formData);
            const data = await registerUser(formData);
            //UsersProvider().
            //UsersContext.registerUser(data)

            if(!data)
            {
                throw new Error(data.error_description || "Registration failed");
            }
            toast.success("Registered successfully!");
            //const data = await response.json()
            setSuccess(`Welcome ${data.Username}!`); //Please check your email to verify.
            //navigate("/topUp");
            setTimeout(() => {
                onClose();
                // Show TopUpModal with persistence - this will be handled by the parent component
                if (window.onRegistrationSuccess) {
                    window.onRegistrationSuccess();
                }
            }, 2000)
        } catch (err) {
            setError(err.message)
            toast.error(err.message);
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            <div className="modal-backdrop" onClick={onClose}></div>

            <div className="modal modal-large">
                <div className="modal-header">
                    <h2 className="modal-title">CREATE PROFILE</h2>
                    <button
                        className="modal-close"
                        onClick={onClose}
                        aria-label="Close modal"
                    >
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="firstname">FIRST NAME</label>
                            <input
                                id="firstname"
                                name="Firstname"
                                type="text"
                                placeholder="John"
                                value={formData.Firstname}
                                onChange={handleChange}
                                disabled={loading}
                            />
                            {fieldErrors.Firstname && <span className="field-error">{fieldErrors.Firstname}</span>}
                        </div>
                        <div className="form-group">
                            <label htmlFor="lastname">LAST NAME</label>
                            <input
                                id="lastname"
                                name="Lastname"
                                type="text"
                                placeholder="Doe"
                                value={formData.Lastname}
                                onChange={handleChange}
                                disabled={loading}
                            />
                            {fieldErrors.Lastname && <span className="field-error">{fieldErrors.Lastname}</span>}
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">EMAIL</label>
                        <input
                            id="email"
                            name="EmailAddress"
                            type="email"
                            placeholder="john@example.com"
                            value={formData.EmailAddress}
                            onChange={handleChange}
                            disabled={loading}
                        />
                        {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="username">USERNAME</label>
                        <input
                            id="username"
                            name="Username"
                            type="text"
                            placeholder="johndoe"
                            value={formData.Username}
                            onChange={handleChange}
                            disabled={loading}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">PASSWORD</label>
                        <input
                            id="password"
                            name="Password"
                            type="password"
                            placeholder="Min 8 characters"
                            value={formData.Password}
                            onChange={handleChange}
                            disabled={loading}
                        />
                        {fieldErrors.Password && <span className="field-error">{fieldErrors.Password}</span>}
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="idNumber">ID NUMBER</label>
                            <input
                                id="idNumber"
                                name="IDNumber"
                                type="text"
                                placeholder="1234567890123"
                                value={formData.IDNumber}
                                onChange={handleChange}
                                disabled={loading}
                            />
                            {fieldErrors.IDNumber && <span className="field-error">{fieldErrors.IDNumber}</span>}
                        </div>
                        <div className="form-group">
                            <label htmlFor="passportNumber">PASSPORT</label>
                            <input
                                id="passportNumber"
                                name="PassportNumber"
                                type="text"
                                placeholder="AB123456"
                                value={formData.PassportNumber}
                                onChange={handleChange}
                                disabled={loading}
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="dob">DATE OF BIRTH</label>
                            <input
                                id="dob"
                                name="DOB"
                                type="date"
                                pattern="\d{4}-\d{2}-\d{2}"
                                value={formData.DOB}
                                onChange={handleChange}
                                disabled={loading}
                            />
                            {fieldErrors.DOB && <span className="field-error">{fieldErrors.DOB}</span>}
                        </div>
                        <div className="form-group">
                            <label htmlFor="gender">GENDER</label>
                            <select
                                id="gender"
                                name="Gender"
                                value={formData.Gender}
                                onChange={handleChange}
                                disabled={loading}
                            >
                                <option value="">Select...</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                            </select>
                            {fieldErrors.Gender && <span className="field-error">{fieldErrors.Gender}</span>}
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="ethnicGroup">ETHNIC GROUP</label>
                            <input
                                id="ethnicGroup"
                                name="EthnicGroup"
                                type="text"
                                placeholder="African"
                                value={formData.ethnicGroup}
                                onChange={handleChange}
                                disabled={loading}
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="contactNumber">CONTACT NUMBER</label>
                            <input
                                id="contactNumber"
                                name="ContactNumber"
                                type="tel"
                                placeholder="27712345678"
                                value={formData.ContactNumber}
                                onChange={handleChange}
                                disabled={loading}
                            />
                            {fieldErrors.ContactNumber && <span className="field-error">{fieldErrors.ContactNumber}</span>}
                        </div>
                    </div>

                    {error && <div className="error-message">{error}</div>}
                    {success && <div className="success-message">{success}</div>}

                    <button
                        type="submit"
                        className="btn btn-primary btn-full"
                        disabled={loading}
                    >
                        {loading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
                    </button>
                </form>
            </div>
        </>
    )
}

export default RegisterModal;
