import React, { useState, useEffect } from 'react';
import {Icon, Icons} from "../../../assets/icons/SiteIcons.jsx"
//import api from '../../services/api/api';
import { useUsersContext } from "../../../context/UsersContext.jsx";
import './AdminUserManagement.css';
import RoleBadges from './RoleBadges.jsx'


const AdminUserManagement = () => {
    const [user, setUser] = useState([]);
    //const
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');

    // State Deps
    const {
        users,
        getAllUsers,
        getUserByID,
        getUserByEmail,
        updateUserById
    } = useUsersContext();

    useEffect(() => {
        console.log("-=: Admin User Management Mounted :=-");

        const fetchUsers = async () => {
            try {
                setLoading(true);
                const user = await getAllUsers();

                console.log("📞 getAllUsers() called from AdminUserManagement");
                console.log("📤 Get All Users Data Dump From Admin User Management Component: ", user);

                if (!user) return;

                setUser(user);

                //setUsers(response.data);
            } catch (error) {
                console.error(error);
                console.error('Error fetching users:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, [getAllUsers]);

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


    const filteredUsers = user.filter(u => {
        const term = searchTerm.toLowerCase();
        const matchesSearch = u.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             u.emailAddress?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             u.firstname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             u.lastname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             u.idNumber?.toString().toLowerCase().includes(searchTerm.toString().toLowerCase()) ||
                             u.passportNumber?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesRole = roleFilter === 'all' || (Array.isArray(u.roles) && u.roles.some(r => r.role.toLowerCase() === roleFilter.toLowerCase()));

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
                    <Icon name="UsersIcon" size={36} />
                    User Management
                </h1>
                <div className="header-controls">
                    <div className="search-box">
                        {/* <Icons name="MagnifyingGlassIcon" size={18} /> */}
                        <input
                            type="text"
                            placeholder="Search users..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="role-filter">
                        <option value="all">All Roles</option>
                        <option value="SuperUser">SuperUser</option>
                        <option value="User">User</option>
                    </select>
                </div>
            </div>

            <div className="users-table-container">
                <table className="users-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Firstname</th>
                            <th>Middlename</th>
                            <th>Lastname</th>
                            <th>ID Number</th>
                            <th>Passport Number</th>
                            <th>Date Of Birth</th>
                            <th>Gender</th>
                            <th>Ethnicity</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Username</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Created At</th>
                            <th>Updated At</th>
                            <th></th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredUsers.map(user => (
                            <tr key={user.id}>
                                <td>#{user.userID}</td>
                                <td>{user.firstname}</td>
                                <td>{user.middlename}</td>
                                <td>{user.lastname}</td>
                                <td>{user.idNumber}</td>
                                <td>{user.passportNumber}</td>
                                <td>{user.dob}</td>
                                <td>{user.gender}</td>
                                <td>{user.ethnicGroup}</td>
                                <td>{user.emailAddress}</td>
                                <td>{user.contactNumber}</td>
                                <td>{user.username}</td>
                                <td>
                                    <RoleBadges roles={user.roles} />
                                </td>
                                <td>{user.accountStatus}</td>
                                <td>{user.createdDateTime}</td>
                                <td>{user.lastUpdatedDateTime}</td>

                                <td>
                                    <span className={`status-badge ${user.accountStatus.toLowerCase() === 'active' ? 'active' : user.accountStatus.toLowerCase() === 'inactive' ? 'inactive' : 'pending-verification' }`}>
                                        {user.accountStatus.toLowerCase() === 'active' ? 'Active' : user.accountStatus.toLowerCase() === 'inactive' ? 'Inactive' : 'Pending Verification'}
                                    </span>
                                </td>
                                <td>
                                    {/* Activate Button */}
                                    <button
                                        className={`btn-toggle ${user.accountStatus ? 'deactivate' : 'activate'}`}
                                        onClick={() => toggleUserStatus(user.id, user.isActive)}
                                    >
                                        {/*<Icons name={user.accountStatus ? 'LockSimpleIcon' : 'LockSimpleOpenIcon'} size={16} />*/}
                                        {user.accountStatus ? 'Deactivate' : 'Activate'}
                                    </button>
                                    <button className="btn-toggle edit-user">

                                        Edit User
                                    </button>
                                    <button className="btn-toggle delete-user">

                                        Delete User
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

                
