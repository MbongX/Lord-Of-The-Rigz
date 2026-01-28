import React, { useState, useEffect } from 'react';
import { useWalletContext } from '../../../context/WalletContext';
import { useOrderContext } from '../../../context/OrderContext';
import TopUpModal from './TopUpModal';
import './UserWalletPage.css';

const UserWalletPage = () => {
  const { wallet, transactions, getWalletTransactionsByWalletId, refreshWallet, loading } = useWalletContext();
  const { orders, getOrdersByUserId } = useOrderContext();
  const [activeTab, setActiveTab] = useState('overview');
  const [showTopUpModal, setShowTopUpModal] = useState(false);
  
  const [transactionFilters, setTransactionFilters] = useState({ type: '', startDate: '', endDate: '' });
  const [orderFilters, setOrderFilters] = useState({ status: '', startDate: '', endDate: '', minAmount: '', maxAmount: '' });
  const [transactionPage, setTransactionPage] = useState(1);
  const [orderPage, setOrderPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    if (wallet?.walletAccountID) {
      getWalletTransactionsByWalletId(wallet.walletAccountID);
    }
  }, [wallet?.walletAccountID]);

  useEffect(() => {
    getOrdersByUserId();
  }, []);

  const handleTopUp = async () => {
    await refreshWallet();
    if (wallet?.walletAccountID) {
      await getWalletTransactionsByWalletId(wallet.walletAccountID);
    }
    setShowTopUpModal(false);
  };

  const getFilteredTransactions = () => {
    let filtered = [...(transactions || [])];
    if (transactionFilters.type) filtered = filtered.filter(t => t.transactionType === transactionFilters.type);
    if (transactionFilters.startDate) filtered = filtered.filter(t => new Date(t.transactionDate) >= new Date(transactionFilters.startDate));
    if (transactionFilters.endDate) filtered = filtered.filter(t => new Date(t.transactionDate) <= new Date(transactionFilters.endDate));
    return filtered;
  };

  const getFilteredOrders = () => {
    let filtered = [...(orders || [])];
    if (orderFilters.status) filtered = filtered.filter(o => o.status === orderFilters.status);
    if (orderFilters.startDate) filtered = filtered.filter(o => new Date(o.createdDateTime) >= new Date(orderFilters.startDate));
    if (orderFilters.endDate) filtered = filtered.filter(o => new Date(o.createdDateTime) <= new Date(orderFilters.endDate));
    if (orderFilters.minAmount) filtered = filtered.filter(o => o.totalAmount >= parseFloat(orderFilters.minAmount));
    if (orderFilters.maxAmount) filtered = filtered.filter(o => o.totalAmount <= parseFloat(orderFilters.maxAmount));
    return filtered;
  };

  const filteredTransactions = getFilteredTransactions();
  const filteredOrders = getFilteredOrders();
  const paginatedTransactions = filteredTransactions.slice((transactionPage - 1) * itemsPerPage, transactionPage * itemsPerPage);
  const paginatedOrders = filteredOrders.slice((orderPage - 1) * itemsPerPage, orderPage * itemsPerPage);

  return (
    <div className="userwallet-container">
      <div className="userwallet-header">
        <h1>My Wallet</h1>
        <button className="cyberpunk-btn userwallet-refresh-btn" onClick={refreshWallet}>🔄 Refresh</button>
      </div>

      <div className="userwallet-overview">
        <div className="userwallet-card">
          <h3>Current Balance</h3>
          <p className="userwallet-balance">R {wallet?.balance?.toFixed(2) || '0.00'}</p>
        </div>
        <div className="userwallet-card">
          <h3>Total Deposits</h3>
          <p className="userwallet-total">R {wallet?.totalDeposits?.toFixed(2) || '0.00'}</p>
        </div>
        <div className="userwallet-card">
          <h3>Total Spent</h3>
          <p className="userwallet-total">R {wallet?.totalSpent?.toFixed(2) || '0.00'}</p>
        </div>
        <div className="userwallet-card userwallet-topup-card">
          <button className="cyberpunk-btn userwallet-topup-btn" onClick={() => setShowTopUpModal(true)}>💰 Top Up Wallet</button>
        </div>
      </div>

      <div className="userwallet-tabs">
        <button className={`userwallet-tab ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>Overview</button>
        <button className={`userwallet-tab ${activeTab === 'transactions' ? 'active' : ''}`} onClick={() => setActiveTab('transactions')}>Transactions</button>
        <button className={`userwallet-tab ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => setActiveTab('orders')}>Orders</button>
      </div>

      <div className="userwallet-content">
        {activeTab === 'transactions' && (
          <div className="userwallet-transactions">
            <div className="userwallet-filters">
              <h3>Filter Transactions</h3>
              <div className="userwallet-filter-row">
                <select className="userwallet-select" value={transactionFilters.type} onChange={(e) => setTransactionFilters({...transactionFilters, type: e.target.value})}>
                  <option value="">All Types</option>
                  <option value="DEPOSIT">Deposits</option>
                  <option value="DEBIT">Debits</option>
                </select>
                <input type="date" className="userwallet-input" value={transactionFilters.startDate} onChange={(e) => setTransactionFilters({...transactionFilters, startDate: e.target.value})} />
                <input type="date" className="userwallet-input" value={transactionFilters.endDate} onChange={(e) => setTransactionFilters({...transactionFilters, endDate: e.target.value})} />
              </div>
            </div>
            <div className="userwallet-list">
              {paginatedTransactions.length === 0 ? <p className="userwallet-empty">No transactions found</p> : paginatedTransactions.map(transaction => (
                <div key={transaction.transactionId} className="userwallet-transaction-item">
                  <div className="userwallet-transaction-info">
                    <span className={`userwallet-transaction-type ${transaction.transactionType.toLowerCase()}`}>{transaction.transactionType}</span>
                    <span className="userwallet-transaction-date">{new Date(transaction.transactionDate).toLocaleString()}</span>
                  </div>
                  <div className="userwallet-transaction-details">
                    <span className="userwallet-transaction-reference">{transaction.reference}</span>
                    <span className={`userwallet-transaction-amount ${transaction.transactionType === 'DEPOSIT' ? 'credit' : 'debit'}`}>{transaction.transactionType === 'DEPOSIT' ? '+' : '-'}R {transaction.amount.toFixed(2)}</span>
                  </div>
                  <div className="userwallet-transaction-balance">Balance: R {transaction.balanceAfter.toFixed(2)}</div>
                </div>
              ))}
            </div>
            {filteredTransactions.length > itemsPerPage && (
              <div className="userwallet-pagination">
                <button onClick={() => setTransactionPage(p => Math.max(1, p - 1))} disabled={transactionPage === 1} className="cyberpunk-btn-secondary">Previous</button>
                <span>{transactionPage} / {Math.ceil(filteredTransactions.length / itemsPerPage)}</span>
                <button onClick={() => setTransactionPage(p => Math.min(Math.ceil(filteredTransactions.length / itemsPerPage), p + 1))} disabled={transactionPage === Math.ceil(filteredTransactions.length / itemsPerPage)} className="cyberpunk-btn-secondary">Next</button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="userwallet-orders">
            <div className="userwallet-filters">
              <h3>Filter Orders</h3>
              <div className="userwallet-filter-row">
                <select className="userwallet-select" value={orderFilters.status} onChange={(e) => setOrderFilters({...orderFilters, status: e.target.value})}>
                  <option value="">All Status</option>
                  <option value="PENDING">Pending</option>
                  <option value="PROCESSING">Processing</option>
                  <option value="SHIPPED">Shipped</option>
                  <option value="DELIVERED">Delivered</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
                <input type="date" className="userwallet-input" placeholder="Start Date" value={orderFilters.startDate} onChange={(e) => setOrderFilters({...orderFilters, startDate: e.target.value})} />
                <input type="date" className="userwallet-input" placeholder="End Date" value={orderFilters.endDate} onChange={(e) => setOrderFilters({...orderFilters, endDate: e.target.value})} />
                <input type="number" className="userwallet-input" placeholder="Min Amount" value={orderFilters.minAmount} onChange={(e) => setOrderFilters({...orderFilters, minAmount: e.target.value})} />
                <input type="number" className="userwallet-input" placeholder="Max Amount" value={orderFilters.maxAmount} onChange={(e) => setOrderFilters({...orderFilters, maxAmount: e.target.value})} />
              </div>
            </div>
            <div className="userwallet-orders-grid">
              {paginatedOrders.length === 0 ? <p className="userwallet-empty">No orders found</p> : paginatedOrders.map(order => (
                <div key={order.orderID} className="userwallet-order-card">
                  <div className="userwallet-order-header">
                    <span className="userwallet-order-id">Order #{order.orderID}</span>
                    <span className={`userwallet-order-status ${order.status.toLowerCase()}`}>{order.status}</span>
                  </div>
                  <div className="userwallet-order-body">
                    <p className="userwallet-order-date">{new Date(order.createdDateTime).toLocaleDateString()}</p>
                    <p className="userwallet-order-items">{order.items?.length || 0} item(s)</p>
                    <p className="userwallet-order-amount">R {order.totalAmount.toFixed(2)}</p>
                  </div>
                  <button className="cyberpunk-btn-secondary userwallet-order-view">View Details</button>
                </div>
              ))}
            </div>
            {filteredOrders.length > itemsPerPage && (
              <div className="userwallet-pagination">
                <button onClick={() => setOrderPage(p => Math.max(1, p - 1))} disabled={orderPage === 1} className="cyberpunk-btn-secondary">Previous</button>
                <span>{orderPage} / {Math.ceil(filteredOrders.length / itemsPerPage)}</span>
                <button onClick={() => setOrderPage(p => Math.min(Math.ceil(filteredOrders.length / itemsPerPage), p + 1))} disabled={orderPage === Math.ceil(filteredOrders.length / itemsPerPage)} className="cyberpunk-btn-secondary">Next</button>
              </div>
            )}
          </div>
        )}
      </div>

      <TopUpModal isOpen={showTopUpModal} onClose={() => setShowTopUpModal(false)} onSuccess={handleTopUp} />
    </div>
  );
};

export default UserWalletPage;
