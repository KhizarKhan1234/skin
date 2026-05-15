import React, { useState, useEffect } from 'react'
import { Heart, ShoppingBag, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../../Context/CartContext'
import { useWishlist } from '../../Context/WishlistContext'
import axios from 'axios'

const API_BASE = 'http://localhost:5000/api/v1'

export default function Navbar() {
  const [announcement, setAnnouncement] = useState(null)
  const [showAnnouncement, setShowAnnouncement] = useState(true)
  const { getCartCount } = useCart()
  const { getWishlistCount } = useWishlist()

  useEffect(() => {
    const fetchAnnouncement = async () => {
      try {
        const { data } = await axios.get(`${API_BASE}/announcement`)
        if (data.success && data.announcement && data.announcement.isActive) {
          setAnnouncement(data.announcement)
        }
      } catch (error) {
        console.error('Error fetching announcement:', error)
      }
    }
    fetchAnnouncement()
  }, [])

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* ANNOUNCEMENT BAR */}
      {announcement && showAnnouncement && (
        <div className="announcement-bar">
          <div className="announcement-text">
            <span className="announcement-sparkle">✨</span>
            {announcement.text}
            <span className="announcement-sparkle">✨</span>
          </div>
          <button 
            className="announcement-close" 
            onClick={() => setShowAnnouncement(false)}
            aria-label="Close announcement"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <nav className="navbar">
        <div className="nav-left">
          <Link to="/">
            <img src="/logo.png" alt="Glowora Logo" style={{ height: '60px' }} />
          </Link>
        </div>
        
        <div className="nav-menu-links">
          <Link to="/" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Home</Link>
          <a href="#shop" onClick={(e) => { e.preventDefault(); scrollToSection('shop'); }}>Product</a>
          <Link to="/blogs">Blogs</Link>
          <a href="#services" onClick={(e) => { e.preventDefault(); scrollToSection('services'); }}>Service</a>
          <a href="#contact" onClick={(e) => { e.preventDefault(); scrollToSection('contact'); }}>Contact</a>
        </div>

        <div className="nav-right">
          <Link to="/wishlist" className="nav-icon-btn">
            <Heart size={22} />
            {getWishlistCount() > 0 && <span className="wishlist-badge">{getWishlistCount()}</span>}
          </Link>
          <Link to="/cart" className="nav-cart-btn">
            <ShoppingBag size={20} />
            {getCartCount() > 0 && <span className="cart-badge">{getCartCount()}</span>}
          </Link>
        </div>
      </nav>
    </>
  )
}
