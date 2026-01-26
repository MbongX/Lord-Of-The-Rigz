import React, { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import "./AdminPage.css";
import { ReactComponent as InventoryIcon } from "/src/assets/icons/Admin/Inventory-sidenav-icon.svg";
import { ReactComponent as UsersIcon } from "/src/assets/icons/Admin/user-management-sidenav-ico.svg";
import { ReactComponent as OrdersIcon } from "/src/assets/icons/Admin/orders-sidenav-icon.svg";
import { ReactComponent as SiteLogo } from "/src/assets/icons/Site/LordOfTheRigz-Logo-svg.svg";
import { UserRoundCog, WalletMinimal, Handshake } from "lucide-react";

const AdminPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const toggleSidebar = () => {
        if (window.innerWidth <= 768) {
            setMobileOpen(!mobileOpen);
        } else {
            setCollapsed(!collapsed);
        }
    };

    // Close mobile sidebar when route changes
    useEffect(() => {
        setMobileOpen(false);
    }, [location.pathname]);

    // Menu Items with routes
    const menuItems = [
        {
            id: "product-purchase",
            label: "Product Purchase",
            icon: InventoryIcon,
            path: "/admin/",
        },
        {
            id: "product-management",
            label: "Product Management",
            icon: UsersIcon,
            path: "/admin/product-management",
        },
        {
            id: "wallet-management",
            label: "Wallet",
            icon: WalletMinimal,
            path: "/admin/wallet-management",
            isLucide: true,
        },
        {
            id: "order-history",
            label: "Order Management",
            icon: OrdersIcon,
            path: "/admin/order-management",
        },
        {
            id: "supplier-management",
            label: "Supplier Management",
            icon: Handshake,
            path: "/admin/supplier-management",
            isLucide: true,
        },
        {
            id: "user-management",
            label: "User Management",
            icon: UserRoundCog,
            path: "/admin/user-management",
            isLucide: true,
        },
        {
            id: "reporting",
            label: "Reporting",
            icon: Handshake,
            path: "/admin/reporting",
            isLucide: false,
        },
        {
            id:"user-backorders",
            label: "BackOrders",
            icon: Handshake,
            path: "/admin/backorder",
            isLucide:false,
        }
    ];

    const handleMenuClick = (path) => {
        navigate(path);
    };

    // Check if current path matches menu item
    const isActive = (path) => {
        if (path === "/admin/") {
            return location.pathname === "/admin" || location.pathname === "/admin/";
        }
        return location.pathname.startsWith(path);
    };

    return (
        <div className="admin-layout">
            {/* Overlay for mobile */}
            {mobileOpen && (
                <div className="admin-overlay" onClick={() => setMobileOpen(false)} />
            )}

            {/* SIDEBAR */}
            <aside
                className={`admin-sider 
          ${collapsed ? "collapsed" : ""} 
          ${mobileOpen ? "open" : ""}
        `}
            >
                <div className="sider-logo">
                    <SiteLogo className="site-logo-icon" />
                </div>

                <ul className="sider-menu">
                    {menuItems.map((item) => (
                        <li
                            key={item.id}
                            className={`menu-item ${isActive(item.path) ? "active" : ""}`}
                            onClick={() => handleMenuClick(item.path)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                    handleMenuClick(item.path);
                                }
                            }}
                        >
                            {item.isLucide ? (
                                <item.icon className="menu-icon" />
                            ) : (
                                <item.icon className="menu-icon" />
                            )}
                            <span className="menu-label">{item.label}</span>
                        </li>
                    ))}
                </ul>
            </aside>

            {/* MAIN AREA */}
            <div className="admin-main">
                {/* HEADER */}
                <header className="admin-header">
                    <button className="collapse-btn" onClick={toggleSidebar}>
                        {collapsed || mobileOpen ? "☰" : "✕"}
                    </button>
                    <span className="admin-header-title">Admin Control Panel</span>
                </header>

                {/* CONTENT */}
                <main className="admin-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminPage;
