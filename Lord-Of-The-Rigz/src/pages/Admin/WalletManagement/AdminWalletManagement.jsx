
import React, { useState, useEffect } from 'react';
import { Icon } from "../../../assets/icons/SiteIcons.jsx";
import api from "../../../services/api/api.js"
import {useUsersContext} from "../../../context/UsersContext.jsx";
import {useWalletContext} from "../../../context/WalletContext.jsx"
import './AdminWalletManagement.css';

const AdminWalletManagement = () => {
    const [wallets, setWallets] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedWallet, setSelectedWallet] = useState(null);
    const [showTopUpModal, setShowTopUpModal] = useState(false);
    const [topUpAmount, setTopUpAmount] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    const {
        //users,
        getAllUsers,
        getUserById,
        getUserByEmail,
        loginUser,
        registerUser,
        updateUserById,
        updateAccountStatus
    } = useUsersContext();

    const {
        wallet: authWallet,
        transactions,
        error,
        refreshWallet,
        loadTransactions,
        topUp,
        debit,
        getAllWallets,
        getWalletByUserId,
        getWalletTransactionsByWalletId,
        getWalletById
    } = useWalletContext;

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [walletsRes, usersRes] = await Promise.all([
                api.get('/wallets'),
                api.get('/users')
            ]);
            setWallets(walletsRes.data);
            setUsers(usersRes.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }

    };

    const handleTopUp = async (e) => {
        e.preventDefault();
        const amount = parseFloat(topUpAmount);
        if (!amount || amount <= 0) return alert('Invalid amount');

        try {
            await api.post(`/wallets/${selectedWallet.id}/credit`, {
                amount,
                reference: `Admin Top-Up: R${amount.toFixed(2)}`
            });
            alert('Top-up successful');
            setShowTopUpModal(false);
            setTopUpAmount('');
            setSelectedWallet(null);
            fetchData();
        } catch (error) {
            alert('Top-up failed');
            console.error(error);
        }
    };

    const getUserName = (userId) => {
        const user = users.find(u => u.id === userId);
        return user ? `${user.firstName} ${user.lastName}` : 'Unknown';
    };

    const filteredWallets = wallets.filter(w => {
        const userName = getUserName(w.userId).toLowerCase();
        return userName.includes(searchTerm.toLowerCase()) || 
               w.id.toString().includes(searchTerm);
    });

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner" />
                <p>Loading wallets...</p>
            </div>
        );
    }

    return (
        <div className="admin-wallet-management">
            <div className="page-header">
                <h1>
                    <Icon name="Wallet" size={36} />
                    Wallet Management
                </h1>
                <div className="search-box">
                    <Icon name="MagnifyingGlass" size={18} />
                    <input
                        type="text"
                        placeholder="Search by user name or wallet ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="wallets-table-container">
                <table className="wallets-table">
                    <thead>
                        <tr>
                            <th>Wallet ID</th>
                            <th>User</th>
                            <th>Balance</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredWallets.map(wallet => (
                            <tr key={wallet.id}>
                                <td>#{wallet.id}</td>
                                <td>{getUserName(wallet.userId)}</td>
                                <td className="balance">R {wallet.balance?.toFixed(2)}</td>
                                <td>
                                    <span className={`status-badge ${wallet.status?.toLowerCase()}`}>
                                        {wallet.status}
                                    </span>
                                </td>
                                <td>
                                    <button
                                        className="btn-action"
                                        onClick={() => {
                                            setSelectedWallet(wallet);
                                            setShowTopUpModal(true);
                                        }}
                                    >
                                        <Icon name="PlusCircle" size={16} />
                                        Top Up
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showTopUpModal && (
                <div className="modal-overlay" onClick={() => setShowTopUpModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Top Up Wallet</h2>
                            <button className="btn-close" onClick={() => setShowTopUpModal(false)}>
                                <Icon name="X" size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="wallet-info">
                                <p>User: <strong>{getUserName(selectedWallet?.userId)}</strong></p>
                                <p>Current Balance: <strong>R {selectedWallet?.balance?.toFixed(2)}</strong></p>
                            </div>
                            <form onSubmit={handleTopUp}>
                                <div className="form-group">
                                    <label>Top-Up Amount</label>
                                    <input
                                        type="number"
                                        value={topUpAmount}
                                        onChange={(e) => setTopUpAmount(e.target.value)}
                                        placeholder="Enter amount"
                                        min="1"
                                        step="0.01"
                                        required
                                    />
                                </div>
                                <div className="modal-actions">
                                    <button type="button" className="btn-cancel" onClick={() => setShowTopUpModal(false)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn-submit">
                                        <Icon name="CheckCircle" size={18} />
                                        Confirm Top-Up
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminWalletManagement;
