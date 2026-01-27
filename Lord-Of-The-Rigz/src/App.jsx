import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import Header from './components/Common/Header'
import Footer from './components/Common/Footer'
import StorefrontPage from './pages/Home/StorefrontPage.jsx'
import AdminPage from './pages/Admin/AdminPage.jsx'
import Products from "./components/Products/Products.jsx"
import RegisterProduct from "./pages/Admin/InventoryManagement/RegisterProduct.jsx"
import ProductManagement from "./pages/Admin/ProductManagement/ProductManagement.jsx"
import { AppProviders } from "./context/AppProviders.jsx"
import { Toaster } from "react-hot-toast"
import {Auth0Provider} from "@auth0/auth0-react";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import TopUpModal from "./pages/User/Wallet/TopUpModal.jsx";
import OrderConfirmationPage from "./pages/User/Wallet/Orders/OrderConfirmationPage.jsx";
import './App.css'
import AdminWalletManagement from "./pages/Admin/WalletManagement/AdminWalletManagement.jsx";
import AdminOrdersPage from "./pages/Admin/OrderManagement/AdminOrdersPage.jsx";
import OrderDetailsModal from "./pages/Admin/OrderManagement/OrderDetailsModal.jsx";
import SupplierManagement from "./pages/Admin/SupplierManagement/SupplierManagement.jsx";
import AdminUserManagement from "./pages/Admin/UserManagement/AdminUserManagement.jsx";
import AdminBackorder from "./pages/Admin/Backorder/AdminBackorder.jsx";
import UserWalletPage from "./pages/User/Wallet/UserWalletPage.jsx";
import UserProfilePage from "./pages/User/Dashboard/Profile/UserProfilePage.jsx"
// import SupplierManagement from "./pages/Admin/SupplierManagement"
// import OrderHistory from "./pages/Admin/OrderHistory"


function AppLayout() {
    const location = useLocation();
    const isAdminRoute = location.pathname.startsWith("/admin");

    return (
        <div className="app-container">
            {/* Only show global header/footer on NON-admin routes */}
            {!isAdminRoute && <Header />}

            <main className="app-main">
                <Routes>
                    {/* Public Routes || Storefront - Open to everyone */}
                    <Route path="/"
                           element={
                                <ProtectedRoute requireFundedWallet={false}>
                                    <StorefrontPage />
                                </ProtectedRoute>
                           }
                    />
                    <Route path="/wallet/topup"
                           element={
                                <TopUpModal open={true} />
                           }
                    />
                    <Route path="/products"
                           element={
                                <Products />
                           }
                    />
                    <Route path="/orders/:orderId"
                           element={
                            <ProtectedRoute>
                                <OrderConfirmationPage />
                            </ProtectedRoute>}
                    />
                    <Route path="/wallet"
                           element={
                                <UserWalletPage />
                           }
                    />
                    <Route path="/user/profile"
                           element={
                            <UserProfilePage/>
                           }
                    />
                    {/* Admin Routes (Nested) */}
                    <Route path="/admin"
                           element={
                        <AdminPage />
                    }
                    />
                        {/*Product Management*/}
                        <Route path="/admin/product-management"
                               element={
                                  <ProductManagement />
                               }
                        />
                        <Route path="/admin/product-management/register"
                               element={
                                  <RegisterProduct />}
                        />
                        {/*Wallet management*/}
                        <Route path="/admin/wallet-management"
                               element={
                                  <AdminWalletManagement />
                               }
                        />
                        <Route path="/admin/wallet/top-up"
                               element={
                                  <TopUpModal open={true} />
                               }
                        />
                        {/*Order Management*/}
                        <Route path="/admin/order-management"
                               element={
                                  <AdminOrdersPage />
                               }
                        />
                        <Route path="/admin/order-management/details"
                               element={
                                  <OrderDetailsModal />
                               }
                        />
                        {/*Supplier Management*/}
                        <Route path="/admin/supplier-management"
                               element={
                                  <SupplierManagement />
                               }
                        />

                        {/*User Management*/}
                        <Route path="/admin/user-management"
                               element={
                                  <AdminUserManagement />
                               }
                        />

                        {/* back Order */}
                        <Route path="/admin/backorder"
                              element={
                                <AdminBackorder/>
                              }
                        />
                </Routes>
            </main>

            {!isAdminRoute && <Footer />}
        </div>
    );
}

function App() {
    return (
        <Router>
            <Auth0Provider
                domain={import.meta.env.VITE_AUTH0_DOMAIN}
                clientId={import.meta.env.VITE_AUTH0_CLIENT_ID}
                redirectUri={window.location.origin}
                audience={import.meta.env.VITE_AUTH0_AUDIENCE}
            >
                <AppProviders>
                    <AppLayout />
                    <Toaster position="top-right" reverseOrder={false} />
                </AppProviders>
            </Auth0Provider>
        </Router>
    )
}

export default App;
