import { useAuth0 } from "@auth0/auth0-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useShoppingCartContext } from "../../context/ShoppingCartContext.jsx";
import CartSidebar from "./ShoppingCart/CartSidebar.jsx";
import LoginModal from "./LoginModal";
import RegisterModal from "./RegisterModal";
import { ReactComponent as SiteLogo } from "/src/assets/icons/Site/LordOfTheRigz-Logo-svg.svg";
import { useAuthLegacy } from "../../context/AuthContext.jsx";
import { ShoppingCart } from "lucide-react";
import ProfileDropDown from "../../pages/Home/ProfileDropDownNew.jsx";
import TopUpModal from "./Wallet/TopUpModal.jsx";
import "./Header.css";

export default function Header() {
    const { user: auth0User, isAuthenticated: isAuth0Authenticated } = useAuth0();
    const {
        isAuthenticated: isLocalAuthenticated,
        logout,
        user: localUser,
        isAdmin
    } = useAuthLegacy(false);

    const navigate = useNavigate();

    const isAuthenticated = isAuth0Authenticated || isLocalAuthenticated;
    const currentUser = auth0User || localUser || null;

    // ✅ Cart data via context only
    const { getItemCount } = useShoppingCartContext();

    // UI state
    const [showLogin, setShowLogin] = useState(false);
    const [showRegister, setShowRegister] = useState(false);
    const [showCart, setShowCart] = useState(false);
    const [showTopUpModal, setShowTopUpModal] = useState(false);

    const itemCount = getItemCount();

    // Set up registration success callback
    useEffect(() => {
        window.onRegistrationSuccess = () => {
            setShowTopUpModal(true);
        };
        return () => {
            window.onRegistrationSuccess = null;
        };
    }, []);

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

                {/* RIGHT: Cart + Auth */}
                <div className="header-right">
                    {/* CART ICON */}
                    {isAuthenticated && (
                        <button
                            className="cart-icon-button"
                            onClick={() => setShowCart(true)}
                            title="Shopping Cart"
                        >
                            <ShoppingCart size={17} width={25} />

                            {itemCount > 0 && (
                                <span className="cart-badge">{itemCount}</span>
                            )}
                        </button>
                    )}

                    {/* AUTH SECTION */}
                    {isAuthenticated ? (
                        <div className="user-section">
                            <ProfileDropDown/>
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

            {/* CART SIDEBAR */}
            {isAuthenticated && (
                <CartSidebar
                    isOpen={showCart}
                    onClose={() => setShowCart(false)}
                />
            )}

            {/* MODALS */}
            {showLogin && <LoginModal onClose={() => setShowLogin(false)} />}
            {showRegister && (
                <RegisterModal onClose={() => setShowRegister(false)} />
            )}
            
            {/* TopUp Modal for new registrations */}
            <TopUpModal
                isOpen={showTopUpModal}
                onClose={() => setShowTopUpModal(false)}
                requiredAmount={500}
                persistOnClose={true}
            />

            <div className="header-divider" />
        </header>
    );
}
