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
import TopUpModal from "./components/Common/TopUpModal.jsx";
import './App.css'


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
                    {/* Public Routes */}
                    <Route path="/" element={ <ProtectedRoute requireFundedWallet={false}>
                        <StorefrontPage /> </ProtectedRoute> } />
                    <Route path="/wallet/topup" element={<TopUpModal />} />
                    <Route path="/products" element={<Products />} />
                    <Route path="/orders/:orderId" element={ <ProtectedRoute>
                        <OrderConfirmationPage />
                    </ProtectedRoute>} />


                    {/* Admin Routes (Nested) */}
                    <Route path="/admin" element={<AdminPage />}>
                        {/* These routes show INSIDE AdminPage's <Outlet /> */}
                        <Route path="products" element={<ProductManagement />} />
                        <Route path="products/register" element={<RegisterProduct />} />

                        {/* Add other admin pages here */}
                        {/* <Route path="suppliers" element={<SupplierManagement />} /> */}
                        {/* <Route path="orders" element={<OrderHistory />} /> */}
                    </Route>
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
