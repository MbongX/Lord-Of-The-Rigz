import React, { useState, useEffect } from 'react';
import {Icon, Icons} from "../../../assets/icons/SiteIcons.jsx"
//import api from '../../services/api/api';
import { useUsersContext } from "../../../context/UsersContext.jsx";
import "../../../styles/admin-styles.css";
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
        updateUserById,
        updateAccountStatus
    } = useUsersContext();

    //Update template
    const [request, setRequest] = useState(
        {
            UserID: '',
            AccountStatus: ''
        }
    );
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

    useEffect(() => {
        console.log("-=: Admin User Management Mounted :=-");



        fetchUsers();
    }, [getAllUsers]);

    const toggleUserStatus = async (id,newAccountStatus) => {
        try {
            setLoading(true);
            console.log('-=: Toggle User Function Called :=-')
            setRequest(
                {
                    UserID: id,
                    AccountStatus: newAccountStatus
                }
            );
            console.log('Payload Dump : ', request);
            const results = await updateAccountStatus(                {
                UserID: id,
                AccountStatus: newAccountStatus
            });

            console.log("-=: Result Dump from calling Toggle User Function :=-");
            console.log(results.data);
            const payload = results.data;
            fetchUsers();

            alert(`User ${results.accountStatus.toLowerCase() === 'inactive' ? 'deactivated' : 'activated'} successfully`);
        } catch (error) {
            alert('Failed to update user status');
            console.error(error);
        }
        finally {
            {
                setLoading(false);
            }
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
        <div className="admin-page">
            <div className="page-header">
                <div className="header-left">
                    <h1>
                        <Icon name="UsersIcon" size={36} />
                        User Management
                    </h1>
                </div>
                <div className="header-controls">
                    <div className="search-box">
                        {/* <Icons name="MagnifyingGlassIcon" size={18} /> */}
                        <input
                            type="text"
                            className="form-control"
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

            <div className="admin-card">
                <div className="card-header">
                    <h2 className="card-title">Users List</h2>
                </div>
                <div className="admin-table">
                    <table>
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
                                <td>
                                    <span className={`status-badge ${user.accountStatus.toLowerCase() === 'active' ? 'active' : user.accountStatus.toLowerCase() === 'inactive' ? 'inactive' : 'pending-verification' }`}>
                                        {user.accountStatus.toLowerCase() === 'active' ? 'Active' : user.accountStatus.toLowerCase() === 'inactive' ? 'Inactive' : 'Pending Verification'}
                                    </span>
                                </td>
                                <td>{user.createdDateTime}</td>
                                <td>{user.lastUpdatedDateTime}</td>


                                <td>
                                    {/* Activate Button */}
                                    <button
                                        className={`btn-toggle ${user.accountStatus.toLowerCase() === 'active' ? 'deactivate' : user.accountStatus.toLowerCase() === 'inactive' || user.accountStatus.toLowerCase() === 'pending verification' ? 'activate' : 'Pending Verification'}`}
                                        onClick={() => toggleUserStatus(user.userID, user.accountStatus.toLowerCase() === 'active' ? 'Inactive' : 'Active')}
                                    >
                                        <Icon name={user.accountStatus.toLowerCase() === 'active' ? 'LockSimpleOpenIcon' : 'LockSimpleIcon'} size={16} />
                                        {user.accountStatus.toLowerCase() === 'active' ? 'Deactivate' : user.accountStatus.toLowerCase() === 'inactive' || user.accountStatus.toLowerCase() === 'pending verification' ? 'Activate' : 'Pending Verification'}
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
        </div>
    );
};

export default AdminUserManagement;

                
