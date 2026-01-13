import { useAuth0 } from '@auth0/auth0-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCartManager } from "../../context/useCartManager.jsx"
import { useShoppingCartContext } from '../../context/ShoppingCartContext.jsx'
import CartSidebar from "./CartSidebar.jsx"
import LoginModal from './LoginModal'
import RegisterModal from './RegisterModal'
import { ReactComponent as SiteLogo } from '/src/assets/icons/Site/LordOfTheRigz-Logo-svg.svg'
import { useAuthLegacy } from "../../context/AuthContext.jsx";
import '../../styles/cyberpunk.css'
import {ShoppingCart} from "lucide-react";

export default function Header() {
    const { user, isAuthenticated:isAuth0Authenticated, logout:Auth0Logout } = useAuth0();
    const { isAuthenticated:isLocallyAuthenticated, logout, user:localUser, decodeJwt} = useAuthLegacy(false);
    const navigate = useNavigate();

    //const user = auth0User || userLocal;
    const isAuthenticated = isAuth0Authenticated || isLocallyAuthenticated;
    //const logout = Auth0Logout || localLogout;

    //  Get cart functions and state
    const { addToCart } = useCartManager();
    const { itemCount, pendingOperations } = useShoppingCartContext()

    //  Local state for modals and cart sidebar
    const [showLogin, setShowLogin] = useState(false)
    const [showRegister, setShowRegister] = useState(false)
    const [showCart, setShowCart] = useState(false)

    //prefer auth0user if present, else localuser
    const currentUser = user || localUser || null;

    return (
        <header className="header">
            <div className="header-container">
                {/* LEFT: Logo */}
                <div className="header-left">
                    <div className="brand">
                        <SiteLogo className="brand-icon" />
                        <span className="brand-text">LORD </span>
                        <span className="brand-accent">OF The RIGZ</span>
                    </div>
                </div>

                {/* RIGHT: Cart Icon + Auth Buttons */}
                <div className="header-right">
                    {/*  CART ICON WITH BADGE - Only show when authenticated */}
                    {(isAuthenticated && isAuthenticated !== null ) && (
                        <button
                            className="cart-icon-button"
                            onClick={() => setShowCart(true)}
                            title="Shopping Cart"
                            disabled={pendingOperations > 0}
                        >
                            <ShoppingCart size={17} width={25}/>

                            {/* Badge shows item count */}
                            {itemCount > 0 && (
                                <span className="cart-badge">{itemCount}</span>
                            )}

                            {/* Loading indicator when operations pending */}
                            {pendingOperations > 0 && (
                                <span className="cart-loading">⏳</span>
                            )}
                        </button>
                    )}

                    {/*  AUTH SECTION - Login/Register or User Info + Logout */}
                    {(isAuthenticated && isAuthenticated !== null ) ? (
                        <div className="user-section">
                            <span className="user-name">{user?.email || localUser?.Username}</span>
                            <button
                                className="btn btn-logout"
                                onClick={() => logout({ returnTo: window.location.origin })}
                            >
                                LOGOUT
                            </button>
                        </div>
                    ) : (
                        <div className="auth-buttons">
                            <button
                                className="btn btn-login"
                                onClick={() => setShowLogin(true)}
                            >
                                LOGIN
                            </button>
                            <button
                                className="btn btn-register"
                                onClick={() => setShowRegister(true)}
                            >
                                REGISTER
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/*  CART SIDEBAR - Only show when authenticated */}
            {(isAuthenticated && isAuthenticated !== null ) && (
                <CartSidebar isOpen={showCart} onClose={() => setShowCart(false)} />
            )}

            {/*  LOGIN & REGISTER MODALS */}
            {showLogin && <LoginModal onClose={() => setShowLogin(false)} />}
            {showRegister && (
                <RegisterModal onClose={() => setShowRegister(false)} />
            )}

            <div className="header-divider"></div>
        </header>
    )
}
