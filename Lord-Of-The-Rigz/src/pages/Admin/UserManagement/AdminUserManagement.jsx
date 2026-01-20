import React, { useState, useEffect } from 'react';
import { Icon } from '../../components/common/SiteIcons';
import api from '../../services/api/api';
import './AdminUserManagement.css';

const AdminUserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await api.get('/users');
            setUsers(response.data);
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleUserStatus = async (userId, currentStatus) => {
        try {
            await api.patch(`/users/${userId}/toggle-status`);
            fetchUsers();
            alert(`User ${currentStatus ? 'deactivated' : 'activated'} successfully`);
        } catch (error) {
            alert('Failed to update user status');
            console.error(error);
        }
    };

// Continuing from filteredUsers...
    const filteredUsers = users.filter(u => {
        const matchesSearch = u.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             u.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             u.lastName?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = roleFilter === 'all' || u.role === roleFilter;
        return matchesSearch && matchesRole;
    });

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner" />
                <p>Loading users...</p>
            </div>
        );
    }

    return (
        <div className="admin-user-management">
            <div className="page-header">
                <h1>
                    <Icon name="Users" size={36} />
                    User Management
                </h1>
                <div className="header-controls">
                    <div className="search-box">
                        <Icon name="MagnifyingGlass" size={18} />
                        <input
                            type="text"
                            placeholder="Search users..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="role-filter">
                        <option value="all">All Roles</option>
                        <option value="Admin">Admin</option>
                        <option value="User">User</option>
                    </select>
                </div>
            </div>

            <div className="users-table-container">
                <table className="users-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Username</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredUsers.map(user => (
                            <tr key={user.id}>
                                <td>#{user.id}</td>
                                <td>{user.firstName} {user.lastName}</td>
                                <td>{user.email}</td>
                                <td>{user.username}</td>
                                <td>
                                    <span className={`role-badge ${user.role?.toLowerCase()}`}>
                                        {user.role}
                                    </span>
                                </td>
                                <td>
                                    <span className={`status-badge ${user.isActive ? 'active' : 'inactive'}`}>
                                        {user.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td>
                                    <button
                                        className={`btn-toggle ${user.isActive ? 'deactivate' : 'activate'}`}
                                        onClick={() => toggleUserStatus(user.id, user.isActive)}
                                    >
                                        <Icon name={user.isActive ? 'LockSimple' : 'LockSimpleOpen'} size={16} />
                                        {user.isActive ? 'Deactivate' : 'Activate'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminUserManagement;

                
