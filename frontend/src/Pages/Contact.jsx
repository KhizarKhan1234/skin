import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, Phone, Send, MapPin } from 'lucide-react'
import Navbar from '../Components/Store/Navbar'
import axios from 'axios'

const API_BASE = 'http://localhost:5000/api/v1'

export default function Contact() {
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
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
        setSuccess('Query Sent Successfully!')
        e.target.reset()
        setTimeout(() => setSuccess(''), 5000)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="storefront-root contact-bg">
      <Navbar />

      <section className="contact-hero">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="contact-title-section"
        >
          <h1 className="contact-main-title">Glow Naturally with Us <br /> – Contact Us Now </h1>
          <p className="contact-subtitle">Have a question? We're here to help you on your radiance journey.</p>
        </motion.div>

        <div className="contact-hero-banner">
          <img src="/hero-model.png" alt="Contact Hero" className="hero-banner-img" />
        </div>

        <div className="contact-form-panel">
          <div className="form-container-wrap">
            <form className="contact-glow-form" onSubmit={handleSubmit}>
              <div className="glow-form-grid">
                <input type="text" name="name" placeholder="Your Name" required />
                <input type="email" name="email" placeholder="Email Address" required />
                <input type="text" name="phone" placeholder="Your Phone (Optional)" />
                <input type="text" name="subject" placeholder="Subject" />
                <textarea name="message" placeholder="Your Message" rows={4} className="full-width"></textarea>
              </div>
              <button type="submit" className="glow-submit-query">
                {loading ? 'Sending...' : 'Send Your Query'}
              </button>
              {success && <p className="success-txt">{success}</p>}
            </form>
          </div>

          <div className="contact-options-panel">
            <div className="curved-accent-text">
              experience personalized glow
            </div>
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
        <div classname="footer-top-grid">
          <div className="footer-map-section">
            <div className="map-placeholder">
              <div className="map-pin-point"><MapPin fill="white" color="var(--glow-dark-green)" /></div>
            </div>
          </div>

          <div className="footer-address-section">
            <h2 className="footer-hq-title">Glowora HQ</h2>
            <p className="hq-address">
              1545 Ltmdinghia Street,<br />
              Glownory Ooepbaola, TX 56456
            </p>
          </div>
        </div>

        <div className="footer-bottom-grid">
          <div className="footer-support-info">
            <div className="support-item">
              <span>Central customer service</span>
              <h3>+2 800-GLOW-URA</h3>
            </div>
            <div className="support-item">
              <span>Dedicated support email</span>
              <h3>support123@glowora.com</h3>
            </div>
            <div className="footer-socials">
              <span>Follow Our Journey</span>
              <div className="social-row">
                <Mail size={20} />
                <Phone size={20} />
                <Send size={20} />
              </div>
            </div>
          </div>

          <div className="footer-faq-section">
            <h3 className="faq-title">Quick Answers to your common questions.</h3>
            <div className="faq-item">
              <span>What is a collapse question?</span>
              <Phone size={18} />
            </div>
            <div className="faq-item">
              <span>What is answers question?</span>
              <Phone size={18} />
            </div>
            <div className="faq-item">
              <span>What is twinning question?</span>
              <Phone size={18} />
            </div>
          </div>
        </div>

        <div className="footer-copyright-row">
          <div className="social-icons-bottom">
            <Mail size={18} />
            <Phone size={18} />
            <Send size={18} />
          </div>
        </div>
      </footer>
    </div>
  )
}
