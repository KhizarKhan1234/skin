import React from 'react'
import { motion } from 'framer-motion'
import { Sparkles, Leaf, ShieldCheck, HeartPulse } from 'lucide-react'
import Navbar from '../Components/Store/Navbar'

const services = [
  {
    icon: <Sparkles size={32} />,
    title: "Personalized Skincare Analysis",
    desc: "Our experts analyze your skin type and concerns to create a customized routine just for you."
  },
  {
    icon: <Leaf size={32} />,
    title: "Organic Product Consultation",
    desc: "Detailed guidance on switching to a 100% organic and sustainable beauty routine."
  },
  {
    icon: <ShieldCheck size={32} />,
    title: "Dermatological Support",
    desc: "Access to professional advice for sensitive skin and complex skin conditions."
  },
  {
    icon: <HeartPulse size={32} />,
    title: "Holistic Wellness Plans",
    desc: "Beauty from within. We provide dietary and lifestyle plans to complement your topical routine."
  }
]

export default function Services() {
  return (
    <div className="storefront-root">
      <Navbar />
      
      <section className="page-header">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="ph-title"
        >
          Our Services
        </motion.h1>
        <p className="ph-subtitle">Beyond products, we provide the care and expertise your skin deserves.</p>
      </section>

      <section className="services-container">
        <div className="services-grid">
          {services.map((service, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className="service-card"
            >
              <div className="service-icon">{service.icon}</div>
              <h3 className="service-card-title">{service.title}</h3>
              <p className="service-card-desc">{service.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <footer style={{ padding: '60px 4%', borderTop: '1px solid var(--glow-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
           <img src="/logo.png" alt="Glowora Logo" style={{ height: '40px' }} />
        </div>
        <div style={{ color: 'var(--glow-text-muted)', fontSize: 14 }}>
          © 2024 Glowora. All rights reserved.
        </div>
      </footer>
    </div>
  )
}
