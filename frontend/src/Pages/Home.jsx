import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Menu, Heart, ShoppingBag, Star, ArrowRight, Mail, Phone, Send, MapPin, Eye } from 'lucide-react'
import Navbar from '../Components/Store/Navbar'
import { useWishlist } from '../Context/WishlistContext'
import '../Components/Store/Store.css'

const API_BASE = 'http://localhost:5000/api/v1'

export default function Home() {
  const [products, setProducts] = useState([])
  const [banners, setBanners] = useState([])
  const [contactLoading, setContactLoading] = useState(false)
  const [contactSuccess, setContactSuccess] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [categories, setCategories] = useState([])
  const { toggleWishlist, isInWishlist } = useWishlist()

  const handleHomeContact = async (e) => {
    e.preventDefault()
    setContactLoading(true)
    const data = {
      name: e.target.name.value,
      email: e.target.email.value,
      phone: e.target.phone.value,
      subject: e.target.subject.value,
      message: e.target.message.value
    }
    try {
      const res = await axios.post(`${API_BASE}/contact`, data)
      if (res.data.success) {
        setContactSuccess('Message sent! We will reply within 2 hours.')
        e.target.reset()
        setTimeout(() => setContactSuccess(''), 5000)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setContactLoading(false)
    }
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`${API_BASE}/products`)
        setProducts(res.data.products)
      } catch (error) {
        console.error('Error fetching products:', error)
      }
      try {
        const bannerRes = await axios.get(`${API_BASE}/banners`)
        if (bannerRes.data.success) {
          setBanners(bannerRes.data.banners.filter(b => b.active))
        }
        // Extract unique categories from products
        const uniqueCats = ['All', ...new Set(res.data.products.map(p => p.category).filter(Boolean))]
        setCategories(uniqueCats)
      } catch (error) {
        console.error('Error fetching banners:', error)
      }
    }
    fetchData()
  }, [])

  return (
    <div className="storefront-root">
      <Navbar />
      <LiveViewer />

      {/* HERO SECTION / BANNER SLIDER */}
      {banners.length > 0 ? (
        <BannerSlider banners={banners} />
      ) : (
        <section className="hero">
          <div className="hero-left">
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="hero-title"
            >
              Glow Naturally <br /> with Organic Care
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="hero-desc"
            >
              Elevate your beauty with premium skincare that deeply nourishes, protects, and keeps your skin healthy, radiant, and glowing every day.
            </motion.p>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="hero-cta"
            >
              <a href="#shop" className="shop-now-btn">
                Shop now
                <div className="arrow-circle">
                  <ArrowRight size={14} />
                </div>
              </a>
            </motion.div>
          </div>

          <div className="hero-right">
            <div className="hero-stats">
              <div className="stat-avatars">
                <img src="https://i.pravatar.cc/100?u=1" alt="" className="stat-avatar" />
                <img src="https://i.pravatar.cc/100?u=2" alt="" className="stat-avatar" />
                <img src="https://i.pravatar.cc/100?u=3" alt="" className="stat-avatar" />
              </div>
              <p className="stat-text">More than 2 million people use Glowora. We're waiting for you</p>
            </div>

            <div className="hero-model-wrap">
              <img src="/hero-model.png" alt="Model" className="hero-model-img" />
            </div>

            <div className="curved-text-wrap">
              <div className="curved-text-pill">
                pure radiance in every drop with etheria's Experience pure radiance
              </div>
            </div>
          </div>
        </section>
      )}

      {/* PRODUCT SHOWCASE PANEL */}
      <section className="product-showcase">
        <div className="ps-left">
          <span className="ps-tag">Top-of-today</span>
          <h2 className="ps-title">Botanica Luxe Cream</h2>
          <div className="ps-price-wrap">
            <span className="ps-price">USD / $98</span>
            <div className="ps-cart-circle">
              <ShoppingBag size={18} />
            </div>
          </div>
          <p className="ps-desc">
            Deeply nourishes the skin, enhances radiance, and reduces early signs of aging for a youthful glow.
          </p>
          <div className="ps-organic">100% Organic</div>
        </div>
        <div className="ps-right">
          <div className="ps-bg-text">Glowora</div>
          <img src="/cream.png" alt="Product" className="ps-product-img" />
        </div>
      </section>

      {/* CATEGORY SECTION */}
      <section className="category-section">
        <div className="cat-header">
          <div style={{ textAlign: 'left' }}>
            <span className="cat-tag">— 01 Skincare</span>
            <h2 className="cat-title">Shop By Category to Find Your Glow</h2>
          </div>
          <div style={{ textAlign: 'left' }}>
             <span className="cat-tag">02 Body Care</span>
             <span className="cat-tag">03 Hair Care</span>
          </div>
        </div>

        <div className="cat-grid">
          <div className="cat-card">
            <img src="/cat-skincare.png" alt="Skincare" className="cat-img" />
            <div className="cat-overlay">
              <span>01 Skincare</span>
            </div>
            <div className="cat-arrow">
               <ArrowRight size={24} />
            </div>
          </div>
          <div className="cat-card">
            <img src="/cat-body.png" alt="Body Care" className="cat-img" />
            <div className="cat-overlay">
              <span>02 Body Care</span>
            </div>
            <div className="cat-arrow">
               <ArrowRight size={24} />
            </div>
          </div>
          <div className="cat-card">
            <img src="/cat-hair.png" alt="Hair Care" className="cat-img" />
            <div className="cat-overlay">
              <span>03 Hair Care</span>
            </div>
            <div className="cat-arrow">
               <ArrowRight size={24} />
            </div>
          </div>
        </div>
      </section>

      {/* PRODUCT GRID SECTION */}
      <section className="products-section" id="shop">
        <div className="products-header">
          <div className="ph-left">
            <h2 className="ph-title">Skin Care Products</h2>
            <div className="ph-filters">
              {categories.map(cat => (
                <button 
                  key={cat} 
                  className={`filter-btn ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
          <a href="/shop" className="see-all-btn">
            See All <ArrowRight size={16} />
          </a>
        </div>

        <div className="products-display">
          {products
            .filter(p => selectedCategory === 'All' || p.category === selectedCategory)
            .slice(0, 4) // Show top 4
            .map((prod, idx) => (
              <div key={prod._id} className={idx === 0 ? "prod-large-card" : "prod-small-card"}>
                <button 
                  className={`prod-wishlist-icon ${isInWishlist(prod._id) ? 'active' : ''}`}
                  onClick={(e) => { e.stopPropagation(); toggleWishlist({ id: prod._id, ...prod }); }}
                >
                  <Heart size={20} fill={isInWishlist(prod._id) ? "currentColor" : "none"} />
                </button>
                {idx === 0 ? (
                  <>
                    <button className="prod-arrow-btn" onClick={() => window.location.href=`/product/${prod._id}`}>
                      <ArrowRight size={28} />
                    </button>
                    <img src={prod.image} alt={prod.name} className="prod-img-large" />
                    <div className="prod-info-large">
                      <h3 className="prod-name">{prod.name}</h3>
                      <span className="prod-price">${prod.price}</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end' }}>
                       <button className="prod-arrow-btn" style={{ position: 'relative', top: 0, right: 0 }} onClick={() => window.location.href=`/product/${prod._id}`}>
                          <ArrowRight size={20} />
                       </button>
                    </div>
                    <img src={prod.image} alt={prod.name} className="prod-img-small" />
                    <div className="prod-info-small">
                      <h3 className="prod-name">{prod.name}</h3>
                      <span className="prod-price">${prod.price}</span>
                    </div>
                  </>
                )}
              </div>
            ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="testimonials">
        <h2 className="test-title">Loved by beauty lovers, trusted by millions</h2>
        <div className="test-grid">
          <TestimonialCard 
            name="Chloe Vivienne" 
            text="Absolutely love this website! The design is so elegant and easy to navigate. The product descriptions are detailed and I appreciate the ingredient transparency."
          />
          <TestimonialCard 
            name="Amara Simone" 
            text="I had the best experience shopping on this site. The product recommendations are spot on, and I was able to find everything I needed."
          />
          <TestimonialCard 
            name="Luna Jade" 
            text="I've shopped on so many beauty sites, but this one is by far the best! They have such an extensive range of products and offer detailed reviews."
          />
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section className="services-container" id="services">
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
           <span className="cat-tag">— Our Expertise</span>
           <h2 className="cat-title">Care Beyond Products</h2>
        </div>
        <div className="services-grid">
          <div className="service-card">
            <div className="service-icon"><Star size={32} /></div>
            <h3 className="service-card-title">Skin Analysis</h3>
            <p className="service-card-desc">Personalized routines created by our dermatological experts.</p>
          </div>
          <div className="service-card">
            <div className="service-icon"><Star size={32} /></div>
            <h3 className="service-card-title">Organic Consult</h3>
            <p className="service-card-desc">Guidance on switching to 100% sustainable beauty.</p>
          </div>
          <div className="service-card">
            <div className="service-icon"><Star size={32} /></div>
            <h3 className="service-card-title">Wellness Plans</h3>
            <p className="service-card-desc">Holistic beauty plans to complement your routine.</p>
          </div>
        </div>
      </section>

      {/* CONTACT SECTION (Same to Same Design) */}
      <section className="contact-bg contact-hero" id="contact" style={{ minHeight: 'auto', padding: '100px 4% 0' }}>
        <div className="contact-title-section">
          <h1 className="contact-main-title">Glow Naturally with Us <br /> – Contact Us</h1>
          <p className="contact-subtitle">Have a question? We're here to help you on your radiance journey.</p>
        </div>

        <div className="contact-hero-banner">
          <img src="/hero-model.png" alt="Contact Hero" className="hero-banner-img" />
        </div>

        <div className="contact-form-panel">
          <div className="form-container-wrap">
            <form className="contact-glow-form" onSubmit={handleHomeContact}>
              <div className="glow-form-grid">
                <input type="text" name="name" placeholder="Your Name" required />
                <input type="email" name="email" placeholder="Email Address" required />
                <input type="text" name="phone" placeholder="Your Phone (Optional)" />
                <input type="text" name="subject" placeholder="Subject" required />
                <textarea name="message" placeholder="Your Message" rows={4} className="full-width" required></textarea>
              </div>
              <button type="submit" className="glow-submit-query" disabled={contactLoading}>
                {contactLoading ? 'Sending...' : 'Send Your Query'}
              </button>
              {contactSuccess && <p className="success-txt" style={{ marginTop: 10, color: '#2ecc71', textAlign: 'center' }}>{contactSuccess}</p>}
            </form>
          </div>

          <div className="contact-options-panel">
            <div className="curved-accent-text">experience personalized care</div>
            <div className="direct-contact-icons">
               <div className="contact-icon-item">
                  <div className="icon-circle"><Mail size={20} /></div>
                  <span>Email</span>
               </div>
               <div className="contact-icon-item">
                  <div className="icon-circle"><Mail size={20} /></div>
                  <span>Chat</span>
               </div>
               <div className="contact-icon-item">
                  <div className="icon-circle"><Phone size={20} /></div>
                  <span>Call</span>
               </div>
            </div>
            <p className="respond-time">We respond in 2 hours.</p>
          </div>
        </div>
      </section>

      {/* FOOTER SECTION (DARK GREEN) */}
      <footer className="contact-footer-dark">
        <div className="footer-top-grid">
          <div className="footer-map-section">
            <div className="map-placeholder">
               <div className="map-pin-point"><MapPin fill="white" color="var(--glow-dark-green)" /></div>
            </div>
          </div>
          <div className="footer-address-section">
            <h2 className="footer-hq-title">Glowora HQ</h2>
            <p className="hq-address">1232 Ltmdinghia Street, Glownory Ooepbaola, TX 33023</p>
          </div>
        </div>
        <div className="footer-bottom-grid">
          <div className="footer-support-info">
            <div className="support-item"><span>Central customer service</span><h3>+1 800-GLOW-URA</h3></div>
            <div className="support-item"><span>Dedicated support email</span><h3>support@glowora.com</h3></div>
          </div>
          <div className="footer-faq-section">
            <h3 className="faq-title">Quick Answers</h3>
            <div className="faq-item"><span>What is a collapse question?</span><ArrowRight size={18} /></div>
            <div className="faq-item"><span>What is answers question?</span><ArrowRight size={18} /></div>
          </div>
        </div>
        <div className="footer-copyright-row" style={{ marginTop: 40 }}>
           <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14 }}>© 2024 Glowora. All rights reserved.</div>
        </div>
      </footer>
    </div>
  )
}

function LiveViewer() {
  const [viewers, setViewers] = useState(Math.floor(Math.random() * (45 - 12 + 1) + 12))

  useEffect(() => {
    const interval = setInterval(() => {
      // Small fluctuation: -2 to +3
      const change = Math.floor(Math.random() * 6) - 2
      setViewers(prev => Math.max(8, Math.min(prev + change, 60)))
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="live-viewer" style={{ margin: '20px 4%' }}>
      <div className="view-icon-wrap">
        <div className="view-pulse" />
        <Eye size={14} />
      </div>
      <p className="view-text"><span>{viewers} people</span> are viewing this right now</p>
    </div>
  )
}

function TestimonialCard({ name, text }) {
  return (
    <div className="test-card">
      <div className="test-stars">
        <Star size={14} fill="currentColor" />
        <Star size={14} fill="currentColor" />
        <Star size={14} fill="currentColor" />
        <Star size={14} fill="currentColor" />
        <Star size={14} fill="currentColor" />
      </div>
      <p className="test-text">"{text}"</p>
      <div className="test-user">
        <img src={`https://i.pravatar.cc/100?u=${name}`} alt="" className="user-avatar" />
        <span className="user-name">{name}</span>
      </div>
    </div>
  )
}

function BannerSlider({ banners }) {
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    if (banners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length)
    }, 5000);
    return () => clearInterval(interval);
  }, [banners.length]);

  if (!banners || banners.length === 0) return null;

  return (
    <section className="banner-slider-container">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="banner-slide"
          style={{ backgroundImage: `url(${banners[currentIndex].image})` }}
        >
          <div className="banner-slide-overlay">
            <h2 className="banner-slide-title">{banners[currentIndex].title}</h2>
            {banners[currentIndex].link && (
               <a href={banners[currentIndex].link} className="banner-slide-link">Discover More</a>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
      
      {banners.length > 1 && (
        <div className="banner-dots">
          {banners.map((_, idx) => (
            <button 
              key={idx} 
              className={`banner-dot ${idx === currentIndex ? 'active' : ''}`}
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  )
}
