import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import AdminPanel from './Pages/AdminPanel'
import Home from './Pages/Home'
import Blogs from './Pages/Blogs'
import Services from './Pages/Services'
import Contact from './Pages/Contact'
import ProductDetail from './Pages/ProductDetail'
import Cart from './Pages/Cart'
import Wishlist from './Pages/Wishlist'
import Checkout from './Pages/Checkout'
import { CartProvider } from './Context/CartContext'
import { WishlistProvider } from './Context/WishlistContext'

function App() {
  return (
    <WishlistProvider>
      <CartProvider>
        <Router>
          <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/blogs" element={<Blogs />} />
          <Route path="/services" element={<Services />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/admin/*" element={<AdminPanel />} />
        </Routes>
      </Router>
    </CartProvider>
  </WishlistProvider>
  )
}

export default App
