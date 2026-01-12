import { useAuth0 } from '@auth0/auth0-react'
import { useState } from 'react'
import { api } from "../../services/api/api.js";
import {AuthProvider, useAuthLegacy} from "../../context/AuthContext.jsx";
import useLoginService  from "../../services/Login/useLoginService.js";
//import { loginValidator } from "../../services/Login/useLoginService.js";
import "../../styles/cyberpunk.css"
import toast from "react-hot-toast";

export default function LoginModal({ onClose }) {
    const { loginWithPopup, isAuthenticated:Auth0IsAuthenticated } = useAuth0()
    const apiClient = api()
    const { login,toiken,user,wallet,isAuthenticated,logout,refresh,topup } = useAuthLegacy();
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const [formValues, setFormValues] = useState({
        EmailAddress: "",
        Password: ""
    });

    // ✅ Custom login (existing users)
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (!email.includes('@')) {
                setError('Invalid email format'); //strengthen validation to prevent sql injection
                setLoading(false);
                return null;
            }
            if (password.length < 6) {
                setError('Password must be at least 6 characters')
                setLoading(false);
                return null;
            }



            // Call Login Service here to replace backend endpoint
            // build request data
            //formValues.append("EmailAddress", email);
            //formValues.append("Password",password);

            setFormValues({
                EmailAddress: email,
                Password: password
            })

            const authenticated = await login ({
                EmailAddress: email,
                Password: password
            });
            if (!authenticated.success || authenticated === null)
            {
              console.error("Authentication failed");
              throw new Error(/*data.message ||*/ 'Login failed')

            }

            //isAuthenticated(true);
            //setLoading(false);
            authenticated.success



            toast.success('Login successful');

            onClose();
            return authenticated.data;
            /*// Your existing backend endpoint

            const response = await fetch(
                `${import.meta.env.VITE_API_URL}/api/users/login`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                }
            )


            if (!response.ok) {
                const data = await response.json()
                throw new Error(data.message || 'Login failed')
            }
            */

            /*// Commenting out JWT for now
            const data = await response.json()
            // Store JWT from your backend
            localStorage.setItem('jwt', data.token)
            onClose()

             */

        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    // Auth0 login (new users or existing users using Auth0)
    const handleAuth0Login = async () => {
        try {
            setLoading(true)
            await loginWithPopup()

            // After Auth0 login, optionally fetch user profile from your backend
            if (apiClient && isAuthenticated) {
                const response = await apiClient.get('/users/profile')
                console.log('User profile from backend:', response.data)
            }

            onClose()
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            <div className="modal-backdrop" onClick={onClose}></div>

            <div className="modal">
                <div className="modal-header">
                    <h2 className="modal-title">SYSTEM ACCESS</h2>
                    <button
                        className="modal-close"
                        onClick={onClose}
                        aria-label="Close modal"
                    >
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-group">
                        <label htmlFor="email">EMAIL</label>
                        <input
                            id="email"
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={loading}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">PASSWORD</label>
                        <input
                            id="password"
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={loading}
                        />
                    </div>

                    {error && <div className="error-message">{error}</div>}

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                    >
                        {loading ? 'INITIALIZING...' : 'INITIALIZE LOGIN'}
                    </button>
                </form>

                <div className="modal-divider">
                    <span>Or connect with:</span>
                </div>

                <button
                    type="button"
                    className="btn btn-oauth"
                    onClick={handleAuth0Login}
                    disabled={loading}
                >
                    🔐 AUTH0 LOGIN
                </button>
            </div>
        </>
    )
}
