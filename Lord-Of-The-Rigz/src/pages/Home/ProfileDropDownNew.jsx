import React, { useState } from "react";
import { Icon } from "../../assets/icons/SiteIcons.jsx";
import { useAuthLegacy } from "../../context/AuthContext.jsx";
import "./ProfileDropDown.css";
import { ShieldCheckeredIcon, UsersThreeIcon } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";

const ProfileDropDown = () => {
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);

    const {
        user,
        isAuthenticated,
        isAdmin,
        logout
    } = useAuthLegacy();

    if (!user) {
        return <div className="dropdown-placeholder">Loading profile...</div>;
    }

    //menu-items
    const items = [
        {
            key: 'profile',
            label: 'Profile',
            icon: "UserIcon",
            path: "/user/profile",
        },
        {
            key: 'wallet',
            label: 'Wallet',
            icon: "WalletIcon",
            path: "/wallet",
        },
        {
            key: 'admin-dashboard',
            label: 'Admin Dashboard',
            icon: "ShieldCheckeredIcon",
            path: "/admin",
        },
        {
            key: 'logout',
            label: "Logout",
            icon: "UsersThreeIcon",
            path: "/", // This won't be used for logout
        }
    ];

    const handleMenuClick = (path, key) => {
        if (key === 'logout') {
            logout({ returnTo: window.location.origin });
        } else {
            navigate(path);
        }
    };

    return (
        <div
            className="dropdown"
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
        >
            <button
                className="dropdown-toggle"
            >
                {user.email || user.Username}
            </button>

            {open && (
                <ul className="dropdown-menu">
                    {items.map((item) => (
                        <li
                            key={item.key}
                            className="dropdown-item"
                            onClick={() => handleMenuClick(item.path, item.key)}
                            role="button"
                        >
                            {
                                <Icon name={item.icon} size={20} weight="fill" /> || <span>•</span>
                            }
                            <span>{item.label}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default ProfileDropDown;
