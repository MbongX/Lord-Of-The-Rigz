import React, { useState, useEffect } from 'react';
import { useAuthLegacy } from '../../../context/AuthContext.jsx';
import { walletServices } from '../../../services/api/WalletAccounts/walletAccountServices.js';
import toast from 'react-hot-toast';
import './TopUpModal.css';

export default function TopUpModal({ isOpen, onClose, requiredAmount = 500, persistOnClose = false }) {
    const { wallet, refreshWallet } = useAuthLegacy();
    const [amount, setAmount] = useState(requiredAmount);
    const [isProcessing, setIsProcessing] = useState(false);
    const [showPersistWarning, setShowPersistWarning] = useState(false);

    useEffect(() => {
        if (isOpen && wallet?.Balance >= requiredAmount) {
            setShowPersistWarning(false);
        } else if (isOpen && persistOnClose) {
            setShowPersistWarning(true);
        }
    }, [isOpen, wallet?.Balance, requiredAmount, persistOnClose]);

    const handleTopUp = async () => {
        if (amount < requiredAmount) {
            toast.error(`Minimum deposit amount is R${requiredAmount}`);
            return;
        }

        setIsProcessing(true);
        try {
            const result = await walletServices.topUp(wallet.WalletAccountID, amount);
            if (result) {
                toast.success(`Successfully topped up R${amount}`);
                await refreshWallet();
                setShowPersistWarning(false);
                if (!persistOnClose || wallet?.Balance + amount >= requiredAmount) {
                    onClose();
                }
            }
        } catch (error) {
            console.error('Top-up failed:', error);
            toast.error(error.response?.data?.message || 'Top-up failed');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleClose = () => {
        if (persistOnClose && showPersistWarning) {
            const confirmClose = window.confirm(
                'You haven\'t completed the required minimum deposit. Are you sure you want to close this modal?'
            );
            if (!confirmClose) return;
        }
        setShowPersistWarning(false);
        onClose();
    };

    if (!isOpen) return null;

    const currentBalance = wallet?.Balance || 0;
    const newBalance = currentBalance + amount;
    const meetsRequirement = newBalance >= requiredAmount;

    return (
        <div className="topup-modal-overlay">
            <div className="topup-modal">
                <div className="topup-modal-header">
                    <h2>Wallet Top-Up</h2>
                    <button onClick={handleClose} className="close-btn">×</button>
                </div>
                
                <div className="topup-modal-content">
                    {showPersistWarning && (
                        <div className="persist-warning">
                            <h3>⚠️ Action Required</h3>
                            <p>
                                A minimum deposit of R{requiredAmount} is required to continue using the platform.
                                This modal will persist until the requirement is met.
                            </p>
                        </div>
                    )}

                    <div className="balance-display">
                        <div className="current-balance">
                            <span className="balance-label">Current Balance:</span>
                            <span className="balance-amount">R{currentBalance.toFixed(2)}</span>
                        </div>
                        <div className="new-balance">
                            <span className="balance-label">After Top-Up:</span>
                            <span className={`balance-amount ${meetsRequirement ? 'sufficient' : 'insufficient'}`}>
                                R{newBalance.toFixed(2)}
                            </span>
                        </div>
                    </div>

                    <div className="topup-form">
                        <label htmlFor="amount">Top-Up Amount (R)</label>
                        <input
                            id="amount"
                            type="number"
                            min={requiredAmount}
                            step="0.01"
                            value={amount}
                            onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                            className={`amount-input ${meetsRequirement ? 'valid' : 'invalid'}`}
                        />
                        <div className="amount-requirements">
                            <small>Minimum amount: R{requiredAmount}</small>
                            {!meetsRequirement && (
                                <small className="insufficient-warning">
                                    You need at least R{(requiredAmount - currentBalance).toFixed(2)} more to meet the requirement
                                </small>
                            )}
                        </div>
                    </div>

                    <div className="quick-amounts">
                        <span>Quick amounts:</span>
                        <div className="quick-amount-buttons">
                            {[100, 200, 500, 1000, 2000].map((quickAmount) => (
                                <button
                                    key={quickAmount}
                                    onClick={() => setAmount(quickAmount)}
                                    className={`quick-amount-btn ${amount === quickAmount ? 'selected' : ''}`}
                                >
                                    R{quickAmount}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
                
                <div className="topup-modal-footer">
                    <button
                        onClick={handleClose}
                        className="btn-cancel"
                        disabled={isProcessing}
                    >
                        {persistOnClose ? 'Skip for Now' : 'Cancel'}
                    </button>
                    <button
                        onClick={handleTopUp}
                        className="btn-topup"
                        disabled={isProcessing || amount < requiredAmount}
                    >
                        {isProcessing ? 'Processing...' : `Top-Up R${amount}`}
                    </button>
                </div>
            </div>
        </div>
    );
}
