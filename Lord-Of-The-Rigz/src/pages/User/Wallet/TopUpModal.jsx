import React, { useState } from "react";
import { useAuthLegacy } from "../../../context/AuthContext.jsx";
import toast from "react-hot-toast";

const MIN_TOPUP = 1000.0;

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
        setLoading(true);
        try {
            const res = await topUp(wallet.WalletAccountID, numeric);
            if (res.success) {
                toast.success("Top-up successful");
                onClose();
            } else {
                toast.error("Top-up failed");
            }
        } catch (err) {
            toast.error("Top-up failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-backdrop">
            <div className="modal">
                <h3>Top up your wallet</h3>
                <p>Your wallet must have at least R{MIN_TOPUP} to access the store.</p>
                <form onSubmit={handleSubmit}>
                    <label>
                        Amount (ZAR)
                        <input
                            type="number"
                            value={amount}
                            min={MIN_TOPUP}
                            step="0.01"
                            onChange={(e) => setAmount(e.target.value)}
                        />
                    </label>
                    <div className="modal-actions">
                        <button type="button" onClick={onClose} disabled={loading}>Cancel</button>
                        <button type="submit" disabled={loading}>Top up</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
