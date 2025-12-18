import React, { useState } from "react";
import "./AdminPage.css";
import { ReactComponent as InventoryIcon } from "/src/assets/icons/Admin/Inventory-sidenav-icon.svg";
import { ReactComponent as UsersIcon } from "/src/assets/icons/Admin/user-management-sidenav-ico.svg";
import { ReactComponent as OrdersIcon } from "/src/assets/icons/Admin/orders-sidenav-icon.svg";
import { ReactComponent as SiteLogo } from "/src/assets/icons/Site/LordOfTheRigz-Logo-svg.svg";

const AdminPage = () => {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const toggleSidebar = () => {
        if (window.innerWidth <= 768) {
            setMobileOpen(!mobileOpen);
        } else {
            setCollapsed(!collapsed);
        }
    };

    return (
        <div className="admin-layout">

            {/* SIDEBAR */}
            <aside
                className={`admin-sider 
          ${collapsed ? "collapsed" : ""} 
          ${mobileOpen ? "open" : ""}
        `}
            >
                <div className="sider-logo">
                    <SiteLogo className="site-logo-icon"/>
                </div>

                <ul className="sider-menu">
                    <li className="menu-item">
                       <InventoryIcon className="menu-icon" />
                        <span className="menu-label">Product Management</span>
                    </li>
                    <li className="menu-item">
                        <UsersIcon className="menu-icon" />
                        <span className="menu-label">User Management</span>
                    </li>
                    <li className="menu-item">
                        <OrdersIcon className="menu-icon" />
                        <span className="menu-label">Order Management</span>
                    </li>
                </ul>
            </aside>

            {/* MAIN AREA */}
            <div className="admin-main">

                {/* HEADER */}
                <header className="admin-header">
                    <button className="collapse-btn" onClick={toggleSidebar}>
                        {collapsed || mobileOpen ? "☰" : "✕"}
                    </button>
                    <span className="admin-header-title">
                        Admin Control Panel
                    </span>
                </header>

                {/* CONTENT */}
                <main className="admin-content">
                    Content || we'll display admin functionality here.
                </main>
            </div>
        </div>
    );
};

export default AdminPage;
