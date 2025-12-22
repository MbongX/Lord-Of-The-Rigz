import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import Header from './components/Common/Header'
import Footer from './components/Common/Footer'
import {StorefrontPage} from './pages/StorefrontPage'
import AdminPage from './pages/Admin/AdminPage.jsx'
import Products from "./components/Products/Products.jsx";
import './App.css'
import RegisterProduct from "./pages/Admin/InventoryManagement/RegisterProduct.jsx";
import {AppProviders} from "./context/AppProviders.jsx"
import ProductManagement from "./pages/Admin/ProductManagement/ProductManagement.jsx";
import { Toaster } from "react-hot-toast";

function AppLayout() {
    const location = useLocation();

    // Detect if the route starts with /admin
    const isAdminRoute = location.pathname.startsWith("/admin");

    return (
        <div className="app-container">
            {/* Only show global header/footer on NON-admin routes */}
            {!isAdminRoute && <Header />}

            <main className="app-main">
                <Routes>
                    <Route path="/" element={<StorefrontPage />} />
                    <Route path="/admin/*" element={<AdminPage />} />
                    <Route path="/Products" element={<Products />} />
                    <Route path="/admin/AddProduct" element={<RegisterProduct />} />
                    <Route path="/admin/ProductManagement" element={<ProductManagement />} />
                </Routes>
            </main>

            {!isAdminRoute && <Footer />}
        </div>
    );
}

function App() {
    return (
        <>
          <Router>
            <AppProviders>
                <AppLayout />
                <Toaster position="top-right" reverseOrder={false} />
            </AppProviders>
          </Router>
        </>

    );
}

export default App;
