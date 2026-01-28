import React, { useState, useEffect } from 'react';
import { useAuthLegacy } from '../../../context/AuthContext.jsx';
import { useWalletContext } from '../../../context/WalletContext.jsx';
import toast from 'react-hot-toast';
import './TopUpModal.css';

export default function TopUpModal({ isOpen, onClose, requiredAmount = 500 }) {
    const { token, user } = useAuthLegacy();
    const { topUp, refreshWallet, wallet: authWallet } = useWalletContext();
    const [amount, setAmount] = useState(requiredAmount);
    const [isProcessing, setIsProcessing] = useState(false);
    const [walletId, setWalletId] = useState(null);

    useEffect(() => {
        if (token) {
            try {
                // Decode JWT to get wallet ID from token
                const payload = token.split('.')[1];
                const decoded = JSON.parse(atob(payload));
                // Try different possible wallet ID fields
                const id = decoded.WalletAccountID || decoded.walletId || decoded.walletID || decoded.walletid;
                setWalletId(id);
            } catch (error) {
                console.error('Error decoding token:', error);
            }
        }
    }, [token]);

    const handleTopUp = async () => {
        if (amount < requiredAmount) {
            toast.error(`Minimum deposit amount is R${requiredAmount}`);
            return;
        }

        // Use wallet ID from token or from authWallet as fallback
        const id = walletId || authWallet?.WalletAccountID || authWallet?.id || authWallet?.walletID;
        
        if (!id) {
            toast.error('Wallet ID not found');
            return;
        }

        setIsProcessing(true);
        try {
            const result = await topUp(id, {
                Amount: amount,
                Reference: `Top-up R ${amount.toFixed(2)}`
            });
            
            toast.success(`Successfully topped up R${amount}`);
            await refreshWallet();
            onClose(); // Always close after successful top-up
        } catch (error) {
            console.error('Top-up failed:', error);
            toast.error(error.response?.data?.message || error.message || 'Top-up failed');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleClose = () => {
        onClose(); // Simply close without any persistence
    };

    if (!isOpen) return null;

    const currentBalance = authWallet?.Balance || 0;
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
                        Cancel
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
