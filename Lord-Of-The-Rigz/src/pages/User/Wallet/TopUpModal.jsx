import React, { useState } from "react";
import { useAuthLegacy } from "../../../context/AuthContext.jsx";
import toast from "react-hot-toast";
import "./TopUpModal.css";

const MIN_TOPUP = 500.0;

export default function TopUpModal({ open, onClose }) {
    const { wallet, topUp } = useAuthLegacy();
    const [amount, setAmount] = useState(MIN_TOPUP);
    const [loading, setLoading] = useState(false);

    if (!open) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        const numeric = Number(amount);
        if (isNaN(numeric) || numeric < MIN_TOPUP) {
            toast.error(`Minimum top-up is R${MIN_TOPUP}`);
            return;
        }
        
        // Check if wallet exists and has an ID
        if (!wallet) {
            toast.error("Wallet not found");
            return;
        }
        
        const walletId = wallet.WalletAccountID || wallet.id || wallet.walletID;
        if (!walletId) {
            toast.error("Wallet ID not found");
            return;
        }
        
        setLoading(true);
        try {
            const res = await topUp(walletId, numeric);
            if (res.success) {
                toast.success("Top-up successful");
                onClose();
            } else {
                toast.error(res.error?.message || "Top-up failed");
            }
        } catch (err) {
            console.error('Top-up error:', err);
            toast.error(err.response?.data?.message || "Top-up failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-backdrop">
            <div className="modal topup-modal">
                <div className="modal-header">
                    <h2>Top Up Wallet</h2>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>
                <div className="modal-body">
                    <p>Your wallet must have at least R{MIN_TOPUP} to access the store.</p>
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="topup-amount">Amount (ZAR)</label>
                            <input
                                id="topup-amount"
                                type="number"
                                className="form-input"
                                value={amount}
                                min={MIN_TOPUP}
                                step="0.01"
                                onChange={(e) => setAmount(e.target.value)}
                            />
                        </div>
                        <div className="modal-actions">
                            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary" disabled={loading}>
                                {loading ? 'Processing...' : 'Top Up'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
