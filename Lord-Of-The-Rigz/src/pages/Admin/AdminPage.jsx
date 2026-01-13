import React, {useState} from "react";
//adding react router
import {Outlet, useNavigate} from "react-router-dom";
import "./AdminPage.css";
import {ReactComponent as InventoryIcon} from "/src/assets/icons/Admin/Inventory-sidenav-icon.svg";
import {ReactComponent as UsersIcon} from "/src/assets/icons/Admin/user-management-sidenav-ico.svg";
import {ReactComponent as OrdersIcon} from "/src/assets/icons/Admin/orders-sidenav-icon.svg";
import {ReactComponent as SiteLogo} from "/src/assets/icons/Site/LordOfTheRigz-Logo-svg.svg";
import {UserRoundCog, WalletMinimal, Handshake} from "lucide-react";


const AdminPage = () => {
    //initiate a navigate instance i guess
    const navigate = useNavigate();
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const toggleSidebar = () => {
        if (window.innerWidth <= 768) {
            setMobileOpen(!mobileOpen);
        } else {
            setCollapsed(!collapsed);
        }
    };

    // Menu Items with routes
    const menuItems = [{
        id: "product-purchase", label: "Product Purchase", icon: InventoryIcon, path: "/admin/",
    }, {
        id: "product-management", label: "Product Management", icon: UsersIcon, path: "/admin/products",
    }, {
        id: "wallet-management", label: "Wallet", icon: WalletMinimal, path: "/admin/wallet", isLucide: true,
    }, {
        id: "order-history", label: "Order History", icon: OrdersIcon, path: "/admin/orders",
    }, {
        id: "supplier-management", label: "Supplier Management", icon: Handshake, path: "/admin/suppliers", isLucide: true,
    }, {
        id: "user-management", label: "UserManagement", icon: UserRoundCog, path: "/admin/users", isLucide: true,
    },];

    //menu click event handler
    const handleMenuClick = (path) => {
        //navigate to path
        navigate(path);
        //close mobile sidebar after click
        if (mobileOpen) {
            setMobileOpen(false);
        }
    };

    return (<div className="admin-layout">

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
                    {menuItems.map((item) => (<li
                            key={item.id}
                            className="menu-item"
                            onClick={() => handleMenuClick(item.path)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                    handleMenuClick(item.path);
                                }
                            }}
                        >
                            {item.isLucide ? (<item.icon className="menu-icon"/>) : (
                                <item.icon className="menu-icon"/>)}
                            <span className="menu-label">{item.label}</span>
                        </li>))}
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
                    <Outlet/> {/* Will render child routes here */}
                </main>
            </div>
        </div>);
};

export default AdminPage;
