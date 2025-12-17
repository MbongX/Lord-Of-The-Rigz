import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { ProductProvider } from './context/ProductContext'
import { CartProvider } from './context/CartContext'
import Header from './components/Common/Header'
import Footer from './components/Common/Footer'
import StorefrontPage from './pages/StorefrontPage'
import AdminPage from './pages/AdminPage'
import './App.css'
import Products from "./components/Products/Products.jsx";

function App() {
    return (
        <Router>
            <ProductProvider>
                <CartProvider>
                    <div className="app-container">
                        <Header />
                        <main className="app-main">
                            <Routes>
                                <Route path="/" element={<StorefrontPage />} />
                                <Route path="/admin/*" element={<AdminPage />} />
                                <Route path="/Products" element={<Products />} />
                            </Routes>
                        </main>
                        <Footer />
                    </div>
                </CartProvider>
            </ProductProvider>
        </Router>
    )
}
export default App
