import React, { useState, useEffect } from 'react';
import { useAuthLegacy } from '../../../context/AuthContext.jsx';
import TopUpModal from '../Wallet/TopUpModal.jsx';

export default function RegistrationWrapper({ children }) {
    const { user, wallet, isAuthenticated } = useAuthLegacy();
    const [showTopUpModal, setShowTopUpModal] = useState(false);

    const MINIMUM_DEPOSIT = 500;

    useEffect(() => {
        // Show top-up modal only once after registration
        if (isAuthenticated && user && wallet) {
            const wasShownBefore = localStorage.getItem(`topup_shown_${user.UserID}`);
            
            if (!wasShownBefore) {
                setShowTopUpModal(true);
                localStorage.setItem(`topup_shown_${user.UserID}`, 'true');
            }
        }
    }, [isAuthenticated, user, wallet]);

    const handleTopUpClose = () => {
        // Allow closing regardless of balance
        setShowTopUpModal(false);
    };

    return (
        <>
            {children}
            
            {/* Top-up modal that can be closed anytime */}
            <TopUpModal
                isOpen={showTopUpModal}
                onClose={handleTopUpClose}
                requiredAmount={MINIMUM_DEPOSIT}
            />
        </>
    );
}
