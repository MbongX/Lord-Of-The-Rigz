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
import './App.css'

// Import other admin pages (create these)
// import SupplierManagement from "./pages/Admin/SupplierManagement"
// import OrderHistory from "./pages/Admin/OrderHistory"
// etc.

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
                    <Route path="/" element={<StorefrontPage />} />
                    <Route path="/products" element={<Products />} />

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
            <AppProviders>
                <AppLayout />
                <Toaster position="top-right" reverseOrder={false} />
            </AppProviders>
        </Router>
    );
}

export default App;
