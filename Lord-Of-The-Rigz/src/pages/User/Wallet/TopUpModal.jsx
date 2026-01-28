import React, { useState } from 'react';
import Modal from '../../../components/Common/Modal';
import { useWalletContext } from '../../../context/WalletContext';
import './TopUpModal.css';

const TopUpModal = ({ isOpen, onClose, onSuccess, minAmount = 10, isFirstDeposit = false }) => {
  const { topUp, wallet, loading } = useWalletContext();
  const [amount, setAmount] = useState('');
  const [error, setError] = useState(null);

  const presetAmounts = isFirstDeposit ? [500, 1000, 2000, 5000] : [100, 500, 1000, 2000, 5000];
  const minimumAmount = isFirstDeposit ? 500 : minAmount;

  const handleTopUp = async () => {
    const topUpAmount = parseFloat(amount);

    if (isNaN(topUpAmount) || topUpAmount < minimumAmount) {
      setError(`Minimum ${isFirstDeposit ? 'first deposit' : 'top-up'} amount is R ${minimumAmount}`);
      return;
    }

    setError(null);

    try {
      // Call context topUp method which handles the API call internally
      await topUp(wallet?.walletAccountID, {
        Amount: topUpAmount,
        Reference: isFirstDeposit ? `First Deposit: R${topUpAmount.toFixed(2)}` : `Top-up: R${topUpAmount.toFixed(2)}`
      });

      alert(`Successfully topped up R ${topUpAmount.toFixed(2)}`);
      setAmount('');
      
      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      console.error('Top-up error:', err);
      setError(err.message || 'Top-up failed. Please try again.');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={isFirstDeposit ? () => alert('Please complete your first deposit to continue.') : onClose}>
      <div className="topupmodal-container">
        <h2>{isFirstDeposit ? 'First Deposit Required' : 'Top Up Wallet'}</h2>
        
        {isFirstDeposit && (
          <p className="topupmodal-notice">
            Please complete your first deposit of at least R500 to activate your account.
          </p>
        )}

        <div className="topupmodal-presets">
          <p>Quick amounts:</p>
          <div className="topupmodal-preset-buttons">
            {presetAmounts.map(preset => (
              <button
                key={preset}
                className="cyberpunk-btn-secondary topupmodal-preset-btn"
                onClick={() => setAmount(preset.toString())}
              >
                R {preset}
              </button>
            ))}
          </div>
        </div>

        <div className="topupmodal-input-group">
          <label>Enter Amount</label>
          <input
            type="number"
            className="topupmodal-input"
            placeholder={`Amount (min R ${minimumAmount})`}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min={minimumAmount}
          />
        </div>

        {error && (
          <div className="topupmodal-error">{error}</div>
        )}

        <div className="topupmodal-actions">
          {!isFirstDeposit && (
            <button
              className="cyberpunk-btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
          )}
          <button
            className="cyberpunk-btn"
            onClick={handleTopUp}
            disabled={loading || !amount}
          >
            {loading ? 'Processing...' : isFirstDeposit ? 'Complete First Deposit' : 'Top Up'}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default TopUpModal;
