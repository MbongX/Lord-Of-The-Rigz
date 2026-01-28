import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthLegacy } from '../../context/AuthContext'; // CORRECT
import { useShoppingCartContext } from '../../context/ShoppingCartContext';
import { useWalletContext } from '../../context/WalletContext';
import CartSidebar from './ShoppingCart/CartSidebar';
import LoginModal from './LoginModal';
import RegisterModal from './RegisterModal';
import './Header.css';

const Header = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuthLegacy(); // CORRECT
  const { cartItemCount } = useShoppingCartContext();
  const { wallet } = useWalletContext();
  
  const [showCartSidebar, setShowCartSidebar] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowProfileDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setShowProfileDropdown(false);
    navigate('/login');
  };

  return (
    <>
      <header className="header-container">
        <div className="header-content">
          <div className="header-logo" onClick={() => navigate('/')}>
            <h1>LORD OF THE RIGZ</h1>
          </div>

          <nav className="header-nav">
            <button className="header-nav-btn" onClick={() => navigate('/')}>Store</button>
          </nav>

          <div className="header-actions">
            {isAuthenticated ? (
              <>
                <button className="header-cart-btn cyberpunk-btn" onClick={() => setShowCartSidebar(true)}>
                  <span>🛒 Cart</span>
                  {cartItemCount > 0 && <span className="header-cart-badge">{cartItemCount}</span>}
                </button>

                <div className="header-profile" ref={dropdownRef}>
                  <button className="header-profile-btn" onClick={() => setShowProfileDropdown(!showProfileDropdown)}>
                    <span className="header-username">{user?.username || user?.email}</span>
                    <span className="header-dropdown-icon">▼</span>
                  </button>

                  {showProfileDropdown && (
                    <div className="header-profile-dropdown">
                      <div className="header-dropdown-header">
                        <span className="header-dropdown-username">{user?.username || user?.email}</span>
                        <span className="header-dropdown-balance">R {wallet?.balance?.toFixed(2) || '0.00'}</span>
                      </div>
                      <div className="header-dropdown-menu">
                        <button className="header-dropdown-item" onClick={() => { navigate('/profile'); setShowProfileDropdown(false); }}>👤 Profile</button>
                        <button className="header-dropdown-item" onClick={() => { navigate('/wallet'); setShowProfileDropdown(false); }}>💰 Wallet</button>
                        <button className="header-dropdown-item" onClick={() => { navigate('/orders'); setShowProfileDropdown(false); }}>📦 Orders</button>
                        <div className="header-dropdown-divider"></div>
                        <button className="header-dropdown-item header-logout" onClick={handleLogout}>🚪 Logout</button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <button className="cyberpunk-btn header-login-btn" onClick={() => setShowLoginModal(true)}>Login</button>
            )}
          </div>
        </div>
      </header>

      <CartSidebar isOpen={showCartSidebar} onClose={() => setShowCartSidebar(false)} />
      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} onSwitchToRegister={() => { setShowLoginModal(false); setShowRegisterModal(true); }} />
      <RegisterModal isOpen={showRegisterModal} onClose={() => setShowRegisterModal(false)} onSwitchToLogin={() => { setShowRegisterModal(false); setShowLoginModal(true); }} />
    </>
  );
};

export default Header;
