import React, { useState, useEffect } from 'react';
import { useAuthLegacy } from '../../../context/AuthContext.jsx';
import TopUpModal from '../Wallet/TopUpModal.jsx';

export default function RegistrationWrapper({ children }) {
    const { user, wallet, isAuthenticated } = useAuthLegacy();
    const [showTopUpModal, setShowTopUpModal] = useState(false);
    const [hasCompletedTopUp, setHasCompletedTopUp] = useState(false);

    const MINIMUM_DEPOSIT = 500;

    useEffect(() => {
        // Check if user is authenticated but hasn't completed minimum deposit
        if (isAuthenticated && user && wallet) {
            const hasDeposited = wallet.Balance >= MINIMUM_DEPOSIT;
            const wasShownBefore = localStorage.getItem(`topup_shown_${user.UserID}`);
            
            if (!hasDeposited && !wasShownBefore && !hasCompletedTopUp) {
                setShowTopUpModal(true);
            } else if (hasDeposited) {
                localStorage.setItem(`topup_shown_${user.UserID}`, 'true');
                setHasCompletedTopUp(true);
            }
        }
    }, [isAuthenticated, user, wallet, hasCompletedTopUp]);

    const handleTopUpComplete = () => {
        setHasCompletedTopUp(true);
        if (user) {
            localStorage.setItem(`topup_shown_${user.UserID}`, 'true');
        }
        setShowTopUpModal(false);
    };

    const handleTopUpClose = () => {
        // Don't allow closing if minimum deposit not met
        if (wallet?.Balance >= MINIMUM_DEPOSIT) {
            handleTopUpComplete();
        }
    };

    return (
        <>
            {children}
            
            {/* Top-up modal that persists until minimum deposit is met */}
            <TopUpModal
                isOpen={showTopUpModal}
                onClose={handleTopUpClose}
                requiredAmount={MINIMUM_DEPOSIT}
                persistOnClose={true}
            />
        </>
    );
}
