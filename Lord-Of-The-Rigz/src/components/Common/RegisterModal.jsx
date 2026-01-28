import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthLegacy } from '../../context/AuthContext'; // ✅ FIXED
import TopUpModal from '../../pages/User/Wallet/TopUpModal';
import Modal from './Modal';
import './RegisterModal.css';

const RegisterModal = ({ isOpen, onClose, onSuccess }) => {
  const navigate = useNavigate();
  const { register } = useAuthLegacy(); // ✅ FIXED
  const [formData, setFormData] = useState({
    firstname: '', lastname: '', email: '', username: '', password: '', confirmPassword: '',
    idNumber: '', dob: '', contactNumber: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showFirstDeposit, setShowFirstDeposit] = useState(false);

  useEffect(() => {
    const pendingDeposit = localStorage.getItem('pendingFirstDeposit');
    if (pendingDeposit === 'true') setShowFirstDeposit(true);
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const validateForm = () => {
    if (!formData.firstname || !formData.lastname || !formData.email || !formData.username || !formData.password) {
      setError('Please fill in all required fields');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return false;
    }
    return true;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    setError(null);
    try {
      await register(formData);
      localStorage.setItem('pendingFirstDeposit', 'true');
      setShowFirstDeposit(true);
      alert('Registration successful! Please complete your first deposit (minimum R500).');
    } catch (err) {
      console.error('Registration error:', err);
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFirstDepositSuccess = () => {
    localStorage.removeItem('pendingFirstDeposit');
    setShowFirstDeposit(false);
    alert('First deposit completed! You can now start shopping.');
    if (onSuccess) onSuccess();
    navigate('/');
  };

  const handleClose = () => {
    const pendingDeposit = localStorage.getItem('pendingFirstDeposit');
    if (pendingDeposit === 'true') {
      alert('Please complete your first deposit (minimum R500) to continue.');
      return;
    }
    onClose();
  };

  if (showFirstDeposit) {
    return <TopUpModal isOpen={true} onClose={() => alert('Please complete your first deposit (minimum R500) to continue.')} onSuccess={handleFirstDepositSuccess} minAmount={500} isFirstDeposit={true} />;
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose}>
      <div className="registermodal-container">
        <h2>Create Account</h2>
        <form onSubmit={handleRegister} className="registermodal-form">
          <div className="registermodal-row">
            <div className="registermodal-field">
              <label>First Name *</label>
              <input type="text" name="firstname" value={formData.firstname} onChange={handleChange} required />
            </div>
            <div className="registermodal-field">
              <label>Last Name *</label>
              <input type="text" name="lastname" value={formData.lastname} onChange={handleChange} required />
            </div>
          </div>
          <div className="registermodal-field">
            <label>Email *</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required />
          </div>
          <div className="registermodal-field">
            <label>Username *</label>
            <input type="text" name="username" value={formData.username} onChange={handleChange} required />
          </div>
          <div className="registermodal-row">
            <div className="registermodal-field">
              <label>Password *</label>
              <input type="password" name="password" value={formData.password} onChange={handleChange} required />
            </div>
            <div className="registermodal-field">
              <label>Confirm Password *</label>
              <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required />
            </div>
          </div>
          <div className="registermodal-field">
            <label>ID Number</label>
            <input type="text" name="idNumber" value={formData.idNumber} onChange={handleChange} />
          </div>
          <div className="registermodal-row">
            <div className="registermodal-field">
              <label>Date of Birth</label>
              <input type="date" name="dob" value={formData.dob} onChange={handleChange} />
            </div>
            <div className="registermodal-field">
              <label>Contact Number</label>
              <input type="tel" name="contactNumber" value={formData.contactNumber} onChange={handleChange} />
            </div>
          </div>
          {error && <div className="registermodal-error">{error}</div>}
          <button type="submit" className="cyberpunk-btn registermodal-submit" disabled={loading}>{loading ? 'Creating Account...' : 'Register'}</button>
        </form>
      </div>
    </Modal>
  );
};

export default RegisterModal;
