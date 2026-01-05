import { useState } from 'react'
import "../../styles/cyberpunk.css"

export default function RegisterModal({ onClose }) {
    const [formData, setFormData] = useState({
        firstname: '',
        lastname: '',
        email: '',
        username: '',
        password: '',
        idNumber: '',
        passportNumber: '',
        dob: '',
        gender: '',
        ethnicGroup: '',
        contactNumber: ''
    })

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [fieldErrors, setFieldErrors] = useState({})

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
        if (!formData.firstname.trim()) errors.firstname = 'First name required'
        if (!formData.lastname.trim()) errors.lastname = 'Last name required'
        if (!formData.email.includes('@')) errors.email = 'Invalid email'
        if (formData.password.length < 8) errors.password = 'Min 8 characters'
        if (formData.idNumber && formData.idNumber.length !== 13) {
            errors.idNumber = 'ID must be 13 digits'
        }
        if (formData.contactNumber && formData.contactNumber.replace(/\D/g, '').length < 10) {
            errors.contactNumber = 'Min 10 digits'
        }
        if (!formData.dob) errors.dob = 'Date of birth required'
        if (!formData.gender) errors.gender = 'Gender required'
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
            }

            const data = await response.json()
            setSuccess(`Welcome ${data.username}! Please check your email to verify.`)
            setTimeout(onClose, 2000)
        } catch (err) {
            setError(err.message)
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
                                name="firstname"
                                type="text"
                                placeholder="John"
                                value={formData.firstname}
                                onChange={handleChange}
                                disabled={loading}
                            />
                            {fieldErrors.firstname && <span className="field-error">{fieldErrors.firstname}</span>}
                        </div>
                        <div className="form-group">
                            <label htmlFor="lastname">LAST NAME</label>
                            <input
                                id="lastname"
                                name="lastname"
                                type="text"
                                placeholder="Doe"
                                value={formData.lastname}
                                onChange={handleChange}
                                disabled={loading}
                            />
                            {fieldErrors.lastname && <span className="field-error">{fieldErrors.lastname}</span>}
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">EMAIL</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="john@example.com"
                            value={formData.email}
                            onChange={handleChange}
                            disabled={loading}
                        />
                        {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="username">USERNAME</label>
                        <input
                            id="username"
                            name="username"
                            type="text"
                            placeholder="johndoe"
                            value={formData.username}
                            onChange={handleChange}
                            disabled={loading}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">PASSWORD</label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            placeholder="Min 8 characters"
                            value={formData.password}
                            onChange={handleChange}
                            disabled={loading}
                        />
                        {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="idNumber">ID NUMBER</label>
                            <input
                                id="idNumber"
                                name="idNumber"
                                type="text"
                                placeholder="1234567890123"
                                value={formData.idNumber}
                                onChange={handleChange}
                                disabled={loading}
                            />
                            {fieldErrors.idNumber && <span className="field-error">{fieldErrors.idNumber}</span>}
                        </div>
                        <div className="form-group">
                            <label htmlFor="passportNumber">PASSPORT</label>
                            <input
                                id="passportNumber"
                                name="passportNumber"
                                type="text"
                                placeholder="AB123456"
                                value={formData.passportNumber}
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
                                name="dob"
                                type="date"
                                value={formData.dob}
                                onChange={handleChange}
                                disabled={loading}
                            />
                            {fieldErrors.dob && <span className="field-error">{fieldErrors.dob}</span>}
                        </div>
                        <div className="form-group">
                            <label htmlFor="gender">GENDER</label>
                            <select
                                id="gender"
                                name="gender"
                                value={formData.gender}
                                onChange={handleChange}
                                disabled={loading}
                            >
                                <option value="">Select...</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                            {fieldErrors.gender && <span className="field-error">{fieldErrors.gender}</span>}
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="ethnicGroup">ETHNIC GROUP</label>
                            <input
                                id="ethnicGroup"
                                name="ethnicGroup"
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
                                name="contactNumber"
                                type="tel"
                                placeholder="27712345678"
                                value={formData.contactNumber}
                                onChange={handleChange}
                                disabled={loading}
                            />
                            {fieldErrors.contactNumber && <span className="field-error">{fieldErrors.contactNumber}</span>}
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
