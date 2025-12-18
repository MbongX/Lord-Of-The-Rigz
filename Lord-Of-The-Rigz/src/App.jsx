import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import { ProductProvider } from './context/ProductContext'
import { CartProvider } from './context/CartContext'
import Header from './components/Common/Header'
import Footer from './components/Common/Footer'
import StorefrontPage from './pages/StorefrontPage'
import AdminPage from './pages/Admin/AdminPage.jsx'
import Products from "./components/Products/Products.jsx";
import './App.css'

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
                <ProductProvider>
                    <CartProvider>
                        <AppLayout />
                    </CartProvider>
                </ProductProvider>
          </Router>
        </>

    );
}

export default App;
