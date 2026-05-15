import React from 'react'
import { motion } from 'framer-motion'
import { Calendar, User, ArrowRight } from 'lucide-react'
import Navbar from '../Components/Store/Navbar'

const blogPosts = [
  {
    id: 1,
    title: "5 Secrets to Achieving a Natural Glow",
    excerpt: "Discover the daily habits and ingredients that can transform your skin from dull to radiant in just weeks.",
    date: "October 15, 2023",
    author: "Dr. Sarah Chen",
    image: "/cat-skincare.png"
  },
  {
    id: 2,
    title: "The Importance of Organic Ingredients",
    excerpt: "Why what you put on your skin matters just as much as what you put in your body. Exploring organic skincare.",
    date: "december 20, 2023",
    author: "Elena Rossi",
    image: "/cat-body.png"
  },
  {
    id: 3,
    title: "How to Build a Sustainable Routine",
    excerpt: "Sustainability meets skincare. Learn how to minimize waste while maximizing your results with these tips.",
    date: "december 16, 2023",
    author: "Marcus Thorne",
    image: "/cat-hair.png"
  }
]

export default function Blogs() {
  return (
    <div className="storefront-root">
      <Navbar />

      <section className="page-header">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="ph-title"
        >
          Glowora Journal
        </motion.h1>
        <p className="ph-subtitle">Insights into organic beauty, skincare science, and holistic wellness.</p>
      </section>

      <section className="blog-grid-container">
        <div className="blog-grid">
          {blogPosts.map((post, index) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="blog-card"
            >
              <div className="blog-img-wrap">
                <img src={post.image} alt={post.title} className="blog-img" />
              </div>
              <div className="blog-content">
                <div className="blog-meta">
                  <span className="meta-item"><Calendar size={14} /> {post.date}</span>
                  <span className="meta-item"><User size={14} /> {post.author}</span>
                </div>
                <h2 className="blog-title">{post.title}</h2>
                <p className="blog-excerpt">{post.excerpt}</p>
                <a href={`/blog/${post.id}`} className="read-more">
                  Read Article <ArrowRight size={16} />
                </a>
              </div>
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
