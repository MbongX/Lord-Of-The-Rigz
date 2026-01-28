
import React, { useState, useEffect } from 'react';
import {useWalletContext} from "../../../context/WalletContext.jsx";
import {useAuthLegacy} from "../../../context/AuthContext.jsx";
import {Icon} from '../../../assets/icons/SiteIcons.jsx'
import './UserWalletPage.css';

const UserWalletPage = () => {
    const {
        transactions,
        loading,
        error,
        refreshWallet,
        loadTransactions,
        topUp,
        debit,
        getAllWallets,
        getWalletByUserId,
        getWalletTransactionsByWalletId,
        getWalletById,
        createNewUserWallet
    } = useWalletContext();

    const {
        wallet,
        isAuthenticated,
    } = useAuthLegacy();

    const { user } = useAuthLegacy();
    const [showTopUpModal, setShowTopUpModal] = useState(false);
    const [topUpAmount, setTopUpAmount] = useState('');
    const [filterType, setFilterType] = useState('all'); // all, credit, debit
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [topUpLoading, setTopUpLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const transactionsPerPage = 10;

    useEffect(() => {
        if (wallet?.walletID) {
            loadTransactions();
        }
    }, [wallet?.id]);

    const handleRefresh = async () => {
        setIsRefreshing(true);
        await refreshWallet();
        await loadTransactions();
        setIsRefreshing(false);
    };

    const handleTopUp = async (e) => {
        e.preventDefault();
        const amount = parseFloat(topUpAmount);

        if (!amount || amount <= 0) {
            alert('Please enter a valid amount');
            return;
        }

        if (amount > 50000) {
            alert('Maximum top-up amount is R50,000');
            return;
        }

        try {
            setTopUpLoading(true);
            await topUp(amount);
            setShowTopUpModal(false);
            setTopUpAmount('');
            alert(`Successfully added R${amount.toFixed(2)} to your wallet`);
        } catch (err) {
            alert(err.message || 'Top-up failed');
        } finally {
            setTopUpLoading(false);
        }
    };

    const filteredTransactions = transactions.filter(tx => {
        if (filterType === 'all') return true;
        if (filterType === 'credit') return tx.transactionType === 'Credit';
        if (filterType === 'debit') return tx.transactionType === 'Debit';
        return true;
    });

    // Pagination logic
    const indexOfLastTransaction = currentPage * transactionsPerPage;
    const indexOfFirstTransaction = indexOfLastTransaction - transactionsPerPage;
    const currentTransactions = filteredTransactions.slice(indexOfFirstTransaction, indexOfLastTransaction);
    const totalPages = Math.ceil(filteredTransactions.length / transactionsPerPage);

    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
    };

    // Reset page when filter changes
    useEffect(() => {
        setCurrentPage(1);
    }, [filterType]);

    const getTotalCredits = () => {
        return transactions
            .filter(tx => tx.transactionType === 'Credit')
            .reduce((sum, tx) => sum + (tx.amount || 0), 0);
    };

    const getTotalDebits = () => {
        return transactions
            .filter(tx => tx.transactionType === 'Debit')
            .reduce((sum, tx) => sum + (tx.amount || 0), 0);
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        return new Date(dateString).toLocaleString('en-ZA', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const quickAmounts = [100, 500, 1000, 2000, 5000];

    return (
        <div className="user-wallet-page">
            <div className="wallet-header">
                <div className="header-left">
                    <h1>
                        <Icon name="WalletIcon" size={32} weight="duotone" />
                        My Wallet
                    </h1>
                    <p>Manage your wallet balance and view transaction history</p>
                </div>

                <div className="header-actions">
                    <button
                        className="btn-refresh"
                        onClick={handleRefresh}
                        disabled={loading || isRefreshing}
                    >
                        <Icon name="ArrowClockwiseIcon" size={18} className={isRefreshing ? 'spinning' : ''} />
                        {isRefreshing ? 'Refreshing...' : 'Refresh'}
                    </button>

                    <button
                        className="btn-top-up"
                        onClick={() => setShowTopUpModal(true)}
                        disabled={!wallet || wallet.status !== 'Active'}
                    >
                        <Icon name="PlusCircleIcon" size={18} />
                        Top Up
                    </button>
                </div>
            </div>

            {loading && !wallet && (
                <div className="loading-state">
                    <div className="spinner" />
                    <p>Loading your wallet...</p>
                </div>
            )}

            {error && (
                <div className="error-state">
                    <Icon name="WarningCircleIcon" size={48} />
                    <p>{error}</p>
                </div>
            )}

            {wallet && (
                <>
                    <div className="wallet-overview">
                        <div className="balance-card">
                            <div className="balance-header">
                                <span className="balance-label">Current Balance</span>
                                <span className={`status-badge ${wallet.status?.toLowerCase()}`}>
                                    {wallet.status}
                                </span>
                            </div>
                            <div className="balance-amount">
                                R {wallet.balance?.toFixed(2) || '0.00'}
                            </div>
                            <div className="balance-footer">
                                <span className="wallet-id">Wallet ID: {wallet.id}</span>
                            </div>
                        </div>

                        <div className="stats-grid">
                            <div className="stat-card credit">
                                <div className="stat-icon-wrapper">
                                    <Icon name="TrendUpIcon" size={28} weight="duotone" />
                                </div>
                                <div className="stat-content">
                                    <span className="stat-label">Total Credits</span>
                                    <span className="stat-value">R {getTotalCredits().toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="stat-card debit">
                                <div className="stat-icon-wrapper">
                                    <Icon name="TrendDownIcon" size={28} weight="duotone" />
                                </div>
                                <div className="stat-content">
                                    <span className="stat-label">Total Debits</span>
                                    <span className="stat-value">R {getTotalDebits().toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="stat-card transactions">
                                <div className="stat-icon-wrapper">
                                    <Icon name="ReceiptIcon" size={28} weight="duotone" />
                                </div>
                                <div className="stat-content">
                                    <span className="stat-label">Transactions</span>
                                    <span className="stat-value">{transactions.length}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="transactions-section">
                        <div className="transactions-header">
                            <h2>Transaction History</h2>

                            <div className="filter-tabs">
                                <button
                                    className={`filter-tab ${filterType === 'all' ? 'active' : ''}`}
                                    onClick={() => setFilterType('all')}
                                >
                                    <Icon name="ListIcon" size={16} />
                                    All
                                </button>
                                <button
                                    className={`filter-tab ${filterType === 'credit' ? 'active' : ''}`}
                                    onClick={() => setFilterType('credit')}
                                >
                                    <Icon name="ArrowLineUpIcon" size={16} />
                                    Credits
                                </button>
                                <button
                                    className={`filter-tab ${filterType === 'debit' ? 'active' : ''}`}
                                    onClick={() => setFilterType('debit')}
                                >
                                    <Icon name="ArrowLineDownIcon" size={16} />
                                    Debits
                                </button>
                            </div>
                        </div>

                        {filteredTransactions.length === 0 ? (
                            <div className="empty-state">
                                <Icon name="ReceiptIcon" size={64} weight="thin" />
                                <h3>No transactions yet</h3>
                                <p>
                                    {filterType === 'all'
                                        ? 'Your transactions will appear here once you start using your wallet.'
                                        : `No ${filterType} transactions found.`}
                                </p>
                            </div>
                        ) : (
                            <>
                                <div className="transactions-list">
                                    {currentTransactions.map(tx => (
                                    <div key={tx.id} className={`transaction-card ${tx.transactionType.toLowerCase()}`}>
                                        <div className="tx-left">
                                            <Icon
                                                name={tx.transactionType === 'Credit' ? 'ArrowLineUpIcon' : 'ArrowLineDownIcon'}
                                                size={32}
                                                weight="duotone"
                                            />
                                            <div className="tx-details">
                                                <span className="tx-type">{tx.transactionType}</span>
                                                <span className="tx-reference">
                                                    {tx.reference || 'No reference'}
                                                </span>
                                                <span className="tx-date">
                                                    {formatDate(tx.transactionDate)}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="tx-right">
                                            <span className={`tx-amount ${tx.transactionType.toLowerCase()}`}>
                                                {tx.transactionType === 'Credit' ? '+' : '-'}
                                                R {tx.amount?.toFixed(2)}
                                            </span>
                                            <span className="tx-balance">
                                                Balance: R {tx.balanceAfter?.toFixed(2)}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            
                            {/* Pagination Controls */}
                            {totalPages > 1 && (
                                <div className="pagination">
                                    <button
                                        className="pagination-btn"
                                        onClick={() => handlePageChange(currentPage - 1)}
                                        disabled={currentPage === 1}
                                    >
                                        <Icon name="CaretLeftIcon" size={16} />
                                        Previous
                                    </button>
                                    
                                    <div className="pagination-pages">
                                        {[...Array(totalPages)].map((_, idx) => {
                                            const pageNum = idx + 1;
                                            if (
                                                pageNum === 1 ||
                                                pageNum === totalPages ||
                                                (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
                                            ) {
                                                return (
                                                    <button
                                                        key={pageNum}
                                                        className={`pagination-page ${currentPage === pageNum ? 'active' : ''}`}
                                                        onClick={() => handlePageChange(pageNum)}
                                                    >
                                                        {pageNum}
                                                    </button>
                                                );
                                            } else if (
                                                pageNum === currentPage - 2 ||
                                                pageNum === currentPage + 2
                                            ) {
                                                return <span key={pageNum} className="pagination-ellipsis">...</span>;
                                            }
                                            return null;
                                        })}
                                    </div>
                                    
                                    <button
                                        className="pagination-btn"
                                        onClick={() => handlePageChange(currentPage + 1)}
                                        disabled={currentPage === totalPages}
                                    >
                                        Next
                                        <Icon name="CaretRightIcon" size={16} />
                                    </button>
                                </div>
                            )}
                            </>
                        )}
                    </div>
                </>
            )}

            {/* Top-Up Modal */}
            {showTopUpModal && (
                <div className="modal-overlay" onClick={() => setShowTopUpModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>
                                <Icon name="CreditCardIcon" size={24} />
                                Top Up Wallet
                            </h2>
                            <button
                                className="btn-close"
                                onClick={() => setShowTopUpModal(false)}
                            >
                                <Icon name="XCircleIcon" size={20} />
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="current-balance">
                                <span>Current Balance</span>
                                <span className="balance">R {wallet?.balance?.toFixed(2)}</span>
                            </div>

                            <form onSubmit={handleTopUp}>
                                <div className="form-group">
                                    <label htmlFor="topup-amount">
                                        <Icon name="MoneyIcon" size={18} />
                                        Top-Up Amount (ZAR)
                                    </label>
                                    <input
                                        type="number"
                                        id="topup-amount"
                                        className="form-input"
                                        placeholder="Enter amount"
                                        value={topUpAmount}
                                        onChange={(e) => setTopUpAmount(e.target.value)}
                                        min="1"
                                        max="50000"
                                        step="0.01"
                                        required
                                        disabled={topUpLoading}
                                    />
                                </div>

                                <div className="quick-amounts">
                                    <span className="quick-label">Quick amounts:</span>
                                    <div className="quick-buttons">
                                        {quickAmounts.map((amt) => (
                                            <button
                                                key={amt}
                                                type="button"
                                                className="btn-quick"
                                                onClick={() => setTopUpAmount(amt.toString())}
                                                disabled={topUpLoading}
                                            >
                                                R{amt}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="new-balance-preview">
                                    <span>New balance will be:</span>
                                    <span className="new-balance">
                                        R {(wallet.balance + parseFloat(topUpAmount || 0)).toFixed(2)}
                                    </span>
                                </div>

                                <div className="modal-actions">
                                    <button
                                        type="button"
                                        className="btn-secondary"
                                        onClick={() => setShowTopUpModal(false)}
                                        disabled={topUpLoading}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn-primary"
                                        disabled={topUpLoading || !topUpAmount}
                                    >
                                        {topUpLoading ? (
                                            <>
                                                <div className="spinner-small" />
                                                Processing...
                                            </>
                                        ) : (
                                            <>
                                                <Icon name="CheckCircle" size={18} />
                                                Top Up Wallet
                                            </>
                                        )}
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

export default UserWalletPage;
