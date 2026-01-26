import React, {useState,useEffect} from "react";
import {Icon} from "../../assets/icons/SiteIcons.jsx";
import {useAuthLegacy} from "../../context/AuthContext.jsx";

const ProfileDropDown = () => {
    const [open, setOpen] = useState(false);

    const {
        user,
        isAuthenticated,
        isAdmin,
    } = useAuthLegacy();


    //menu-items
    const items = [
        {
            key: 'profile',
            label: 'Profile',
            icon: <Icon.UserIcon size={20} />,
            path: "", /* To be defined */
        },
        {
            key: 'wallet',
            label: 'Wallet',
            icon: <Icon.WalletIcon size={20} weight="bold" />,
            path: "", /* To be defined */
        },
            {
                key: 'admin-dashboard',
                label: 'Admin Dashboard',
                icon: <Icon.ShieldCheckeredIcon size={20} weight={"fill"} />,
                path: "", /* To be defined */
            },
        {
            key: 'logout',
            label: "Logout",
            icon: <Icon.SignOut size={20} weight={"bold"} />,
            path: "", /* To be defined */
        }
    ];

    return (
        <div
            className="dropdown"
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
        >
        <button
            className="dropdown-toggle"
        >
            {user.email || user.Username }
            <Icon.CaretDownIcon size={32} weight="bold" />
        </button>

        {open && (
            <ul className="dropdown-menu">
                {items.map((item) => (
                    <li key={item.key} className="dropdown-item">
                        {item.icon}
                        <span>{item.label}</span>
                    </li>
                ))}
            </ul>
        )}
        </div>
    );
};

export default ProfileDropDown;