// src/pages/UserProfilePage.jsx
import React, { useState, useEffect } from 'react';
import {useAuthLegacy} from "../../../../context/AuthContext.jsx";
import {Icon} from "../../../../assets/icons/SiteIcons.jsx"
import api from "../../../../services/api/api.js";
import './UserProfilePage.css';

const UserProfilePage = () => {
    const { user, logout } = useAuthLegacy();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phoneNumber: '',
        address: ''
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await api.get(`/users/${user.userId || user.sub}`);
            setProfile(response.data);
            setFormData({
                firstName: response.data.firstName || '',
                lastName: response.data.lastName || '',
                email: response.data.email || '',
                phoneNumber: response.data.phoneNumber || '',
                address: response.data.address || ''
            });
        } catch (error) {
            console.error('Error fetching profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/users/${user.userId || user.sub}`, formData);
            alert('Profile updated successfully');
            setEditing(false);
            fetchProfile();
        } catch (error) {
            alert('Failed to update profile');
            console.error(error);
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner" />
                <p>Loading profile...</p>
            </div>
        );
    }

    return (
        <div className="user-profile-page">
            <div className="profile-header">
                <h1>
                    <Icon name="UserCircle" size={36} weight="duotone" />
                    My Profile
                </h1>
                <button onClick={logout} className="btn-logout">
                    <Icon name="SignOut" size={18} />
                    Logout
                </button>
            </div>

            <div className="profile-content">
                <div className="profile-card">
                    <div className="profile-avatar">
                        <Icon name="User" size={80} weight="duotone" />
                    </div>

                    <div className="profile-info">
                        <h2>{profile?.firstName} {profile?.lastName}</h2>
                        <p className="profile-email">{profile?.email}</p>
                        <p className="profile-role">Role: {user?.role || 'User'}</p>
                    </div>

                    {!editing ? (
                        <button onClick={() => setEditing(true)} className="btn-edit">
                            <Icon name="PencilSimple" size={18} />
                            Edit Profile
                        </button>
                    ) : (
                        <form onSubmit={handleSubmit} className="profile-form">
                            <div className="form-row">
                                <div className="form-group">
                                    <label>First Name</label>
                                    <input
                                        type="text"
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Last Name</label>
                                    <input
                                        type="text"
                                        name="lastName"
                                        value={formData.lastName}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Phone Number</label>
                                <input
                                    type="tel"
                                    name="phoneNumber"
                                    value={formData.phoneNumber}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="form-group">
                                <label>Address</label>
                                <textarea
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    rows="3"
                                />
                            </div>

                            <div className="form-actions">
                                <button type="button" onClick={() => setEditing(false)} className="btn-cancel">
                                    Cancel
                                </button>
                                <button type="submit" className="btn-save">
                                    <Icon name="FloppyDisk" size={18} />
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default UserProfilePage;
