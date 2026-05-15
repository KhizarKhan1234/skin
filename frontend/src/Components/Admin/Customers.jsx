import React, { useState, useEffect } from 'react'
import axios from 'axios'

const API_BASE = 'http://localhost:5000/api/v1'


const initialReviews = [
  { id: 1, customer: 'Sarah Miller',   email: 'sarah@email.com',   product: 'Liplights Cream Lip Gloss', rating: 5, title: 'Absolutely love this!', text: 'This lip gloss is my new favorite! It keeps my lips hydrated all day without feeling sticky. The shine is gorgeous and natural looking.', date: '12 Mar, 2024', status: 'Approved', reply: '', helpful: 24 },
  { id: 2, customer: 'James Wilson',    email: 'james@email.com',   product: 'AlphaRet Brightening Serum', rating: 4, title: 'Great results after 2 weeks', text: 'I was skeptical at first but after using this serum consistently for two weeks, I can see a visible difference in my skin tone. Highly recommend.', date: '10 Mar, 2024', status: 'Approved', reply: 'Thank you James! We love hearing about your glow-up journey! ✨', helpful: 18 },
  { id: 3, customer: 'Emily Chen',      email: 'emily@email.com',   product: 'Vitamin C Daily Moisturizer', rating: 5, title: 'Best moisturizer ever!', text: 'I have tried so many moisturizers and this one is by far the best. My skin feels soft, plump and glowing. Will definitely repurchase.', date: '08 Mar, 2024', status: 'Approved', reply: '', helpful: 31 },
  { id: 4, customer: 'Michael Brown',   email: 'michael@email.com', product: 'Gentle Foam Cleanser', rating: 3, title: 'Good but not great', text: 'The cleanser works fine but I expected more for the price. It does remove makeup well but leaves my skin a bit tight afterwards.', date: '05 Mar, 2024', status: 'Pending', reply: '', helpful: 7 },
  { id: 5, customer: 'Lisa Anderson',   email: 'lisa@email.com',    product: 'Retinol Night Cream', rating: 5, title: 'Transformed my skin!', text: 'After 3 months of using this night cream, my fine lines have noticeably reduced. My dermatologist even commented on how good my skin looks!', date: '02 Mar, 2024', status: 'Approved', reply: '', helpful: 42 },
  { id: 6, customer: 'David Kim',       email: 'david@email.com',   product: 'SPF 50 Sunscreen', rating: 4, title: 'No white cast!', text: 'Finally a sunscreen that does not leave a white cast on my skin. Lightweight formula and sits well under makeup. Only wish it came in a bigger size.', date: '28 Feb, 2024', status: 'Approved', reply: '', helpful: 15 },
  { id: 7, customer: 'Amanda Torres',   email: 'amanda@email.com',  product: 'Hyaluronic Acid Serum', rating: 2, title: 'Broke me out', text: 'Unfortunately this serum broke me out badly. My skin is normally not sensitive so I was surprised. Had to stop using after 3 days.', date: '25 Feb, 2024', status: 'Pending', reply: '', helpful: 3 },
  { id: 8, customer: 'Robert Taylor',   email: 'robert@email.com',  product: 'Eye Repair Cream', rating: 5, title: 'Dark circles gone!', text: 'This eye cream is magic. My under-eye dark circles have improved significantly in just one month. The texture is perfect  — not too thick, not too thin.', date: '22 Feb, 2024', status: 'Approved', reply: 'So glad you are loving the results, Robert! 🎉', helpful: 28 },
  { id: 9, customer: 'Jennifer Lopez',  email: 'jlo@email.com',     product: 'Liplights Cream Lip Gloss', rating: 1, title: 'Not what I expected', text: 'The color was completely different from what was shown on the website. Very disappointed with this purchase. Requesting a refund.', date: '20 Feb, 2024', status: 'Flagged', reply: '', helpful: 1 },
  { id: 10, customer: 'Chris Evans',    email: 'chris@email.com',   product: 'AlphaRet Brightening Serum', rating: 5, title: 'Game changer for men\'s skincare', text: 'As a guy who never used skincare before, this serum was a game changer. Easy to use, absorbs quickly, and the results speak for themselves.', date: '18 Feb, 2024', status: 'Approved', reply: '', helpful: 36 },
]

const TABS = ['All Reviews', 'Approved', 'Pending', 'Flagged']

export default function Customers() {
  const [reviews, setReviews] = useState([])
  const [activeTab, setActiveTab] = useState('All Reviews')
  const [search, setSearch] = useState('')
  const [view, setView] = useState('list')
  const [selected, setSelected] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [deleteId, setDeleteId] = useState(null)

  useEffect(() => {
    fetchReviews()
  }, [])

  const fetchReviews = async () => {
    try {
      const { data } = await axios.get(`${API_BASE}/reviews`)
      if (data.success) {
        setReviews(data.reviews)
      }
    } catch (error) {
      console.error('Error fetching reviews:', error)
    }
  }

  // Stats
  const avgRating = (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
  const totalReviews = reviews.length
  const fiveStar = reviews.filter(r => r.rating === 5).length
  const pending = reviews.filter(r => r.status === 'Pending').length

  // Filtering
  const filtered = reviews.filter(r => {
    const matchTab = activeTab === 'All Reviews' ? true : r.status === activeTab
    const matchSearch =
      r.customer.toLowerCase().includes(search.toLowerCase()) ||
      r.product.toLowerCase().includes(search.toLowerCase()) ||
      r.text.toLowerCase().includes(search.toLowerCase())
    return matchTab && matchSearch
  })

  // Actions
  const approveReview = async (id) => {
    try {
      const { data } = await axios.put(`${API_BASE}/review/${id}`, { status: 'Approved' })
      if (data.success) {
        setReviews(rs => rs.map(r => r._id === id ? data.review : r))
      }
    } catch (error) {
      console.error('Error approving review:', error)
    }
  }

  const flagReview = async (id) => {
    try {
      const { data } = await axios.put(`${API_BASE}/review/${id}`, { status: 'Flagged' })
      if (data.success) {
        setReviews(rs => rs.map(r => r._id === id ? data.review : r))
      }
    } catch (error) {
      console.error('Error flagging review:', error)
    }
  }

  const doDelete = async () => {
    try {
      const { data } = await axios.delete(`${API_BASE}/review/${deleteId}`)
      if (data.success) {
        setReviews(rs => rs.filter(r => r._id !== deleteId))
        setDeleteId(null)
        if (view === 'detail') setView('list')
      }
    } catch (error) {
      console.error('Error deleting review:', error)
    }
  }

  const submitReply = async (id) => {
    if (!replyText.trim()) return
    try {
      const { data } = await axios.put(`${API_BASE}/review/${id}`, { reply: replyText })
      if (data.success) {
        setReviews(rs => rs.map(r => r._id === id ? data.review : r))
        setReplyText('')
      }
    } catch (error) {
      console.error('Error submitting reply:', error)
    }
  }

  const openDetail = (r) => { setSelected(r); setReplyText(r.reply || ''); setView('detail') }

  // Rating distribution
  const ratingDist = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
    pct: Math.round((reviews.filter(r => r.rating === star).length / totalReviews) * 100)
  }))

  if (view === 'detail' && selected) {
    const review = reviews.find(r => r._id === selected._id) || selected
    return (
      <div className="reviews-admin-page">
        {deleteId && <DeleteModal onCancel={() => setDeleteId(null)} onConfirm={doDelete} />}
        <header className="page-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className="btn-back" onClick={() => setView('list')}>← Back</button>
            <div>
              <h1 className="page-title">REVIEW DETAILS</h1>
              <p className="page-subtitle">Review by {review.customer}</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {review.status !== 'Approved' && <button className="btn-approve" onClick={() => approveReview(review._id)}>✓ Approve</button>}
            {review.status !== 'Flagged' && <button className="btn-flag" onClick={() => flagReview(review._id)}>⚑ Flag</button>}
            <button className="btn-danger-sm" onClick={() => setDeleteId(review._id)}>Delete</button>
          </div>
        </header>

        <div className="review-detail-grid">
          <div className="rd-left">
            <div className="form-card">
              <h3 className="form-section-title">Review Content</h3>
              <div className="rd-rating-big">
                {[1,2,3,4,5].map(s => <span key={s} className={`rd-star ${s <= review.rating ? 'filled' : ''}`}>★</span>)}
                <span className="rd-rating-num">{review.rating}.0</span>
                <span className={`order-badge ${review.status === 'Approved' ? 'badge-fulfilled' : review.status === 'Pending' ? 'badge-pending' : 'badge-unfulfilled'}`}>● {review.status}</span>
              </div>
              <h3 className="rd-title">{review.title}</h3>
              <p className="rd-body">{review.text}</p>
              <div className="rd-meta">
                <span>👍 {review.helpful} people found this helpful</span>
                <span>📅 {review.date}</span>
              </div>
            </div>

            <div className="form-card">
              <h3 className="form-section-title">Admin Reply</h3>
              {review.reply && (
                <div className="rd-existing-reply">
                  <div className="reply-header">
                    <span className="reply-badge">Admin Response</span>
                  </div>
                  <p className="reply-text">{review.reply}</p>
                </div>
              )}
              <div className="form-group" style={{ marginTop: review.reply ? 16 : 0 }}>
                <label>{review.reply ? 'Update Reply' : 'Write a Reply'}</label>
                <textarea className="form-textarea" rows={4} value={replyText} onChange={e => setReplyText(e.target.value)} placeholder="Thank the customer or address their concerns..." />
              </div>
              <button className="btn-primary" style={{ marginTop: 12 }} onClick={() => submitReply(review._id)}>
                {review.reply ? 'Update Reply' : 'Submit Reply'}
              </button>
            </div>
          </div>

          <div className="rd-right">
            <div className="form-card">
              <h3 className="form-section-title">Customer Info</h3>
              <div className="rd-customer-avatar">{review.customer.split(' ').map(n => n[0]).join('')}</div>
              <div className="od-row" style={{ marginTop: 12 }}><span className="od-lbl">Name</span><span className="od-val">{review.customer}</span></div>
              <div className="od-row"><span className="od-lbl">Email</span><span className="od-val" style={{ color: 'var(--accent)' }}>{review.email}</span></div>
            </div>
            <div className="form-card">
              <h3 className="form-section-title">Product</h3>
              <div className="rd-product-name">{review.product}</div>
              <div className="od-row" style={{ marginTop: 12 }}><span className="od-lbl">Rating Given</span><span className="od-val">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span></div>
              <div className="od-row"><span className="od-lbl">Date</span><span className="od-val">{review.date}</span></div>
              <div className="od-row"><span className="od-lbl">Helpful Votes</span><span className="od-val">{review.helpful}</span></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="reviews-admin-page">
      {deleteId && <DeleteModal onCancel={() => setDeleteId(null)} onConfirm={doDelete} />}

      <header className="page-topbar">
        <div>
          <h1 className="page-title">CUSTOMER REVIEWS</h1>
          <p className="page-subtitle">Manage and respond to customer feedback.</p>
        </div>
        <div className="search-box" style={{ minWidth: 220 }}>
          <SearchIcon />
          <input value={search} onChange={e => setSearch(e.target.value)} type="text" placeholder="Search reviews..." />
        </div>
      </header>

      {/* Stats Row */}
      <div className="review-stats-row">
        <div className="rstat-card rstat-rating">
          <div className="rstat-big-num">{avgRating}</div>
          <div className="rstat-stars">{'★'.repeat(Math.round(avgRating))}{'☆'.repeat(5 - Math.round(avgRating))}</div>
          <div className="rstat-lbl">Average Rating</div>
        </div>
        <div className="rstat-card">
          <div className="rstat-num">{totalReviews}</div>
          <div className="rstat-lbl">Total Reviews</div>
          <div className="rstat-trend up">▲ 12% this month</div>
        </div>
        <div className="rstat-card">
          <div className="rstat-num">{fiveStar}</div>
          <div className="rstat-lbl">5-Star Reviews</div>
          <div className="rstat-trend up">▲ {Math.round((fiveStar / totalReviews) * 100)}% of total</div>
        </div>
        <div className="rstat-card">
          <div className="rstat-num">{pending}</div>
          <div className="rstat-lbl">Pending Approval</div>
          {pending > 0 && <div className="rstat-trend warn">Needs attention</div>}
        </div>
      </div>

      {/* Rating Distribution */}
      <div className="rating-dist-card">
        <h3 className="card-title" style={{ marginBottom: 16 }}>Rating Distribution</h3>
        <div className="rating-bars">
          {ratingDist.map(d => (
            <div key={d.star} className="rbar-row">
              <span className="rbar-label">{d.star} ★</span>
              <div className="rbar-track">
                <div className="rbar-fill" style={{ width: `${d.pct}%`, background: d.star >= 4 ? '#4caf50' : d.star === 3 ? '#f9a825' : '#f44336' }} />
              </div>
              <span className="rbar-count">{d.count}</span>
              <span className="rbar-pct">{d.pct}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="orders-toolbar" style={{ marginTop: 24 }}>
        <div className="order-tabs">
          {TABS.map(t => (
            <button key={t} className={`order-tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
              {t}
              {t === 'Pending' && pending > 0 && <span className="tab-badge">{pending}</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      <div className="reviews-list">
        {filtered.map(r => (
          <div key={r._id} className="review-card-item">
            <div className="rci-top">
              <div className="rci-left">
                <div className="rci-avatar">{r.customer.split(' ').map(n => n[0]).join('')}</div>
                <div className="rci-info">
                  <div className="rci-name">{r.customer}</div>
                  <div className="rci-product">on <strong>{r.product}</strong></div>
                </div>
              </div>
              <div className="rci-right">
                <div className="rci-stars">
                  {[1,2,3,4,5].map(s => <span key={s} style={{ color: s <= r.rating ? '#f9a825' : 'var(--text-dim)', fontSize: 14 }}>★</span>)}
                </div>
                <span className={`order-badge ${r.status === 'Approved' ? 'badge-fulfilled' : r.status === 'Pending' ? 'badge-pending' : 'badge-unfulfilled'}`}>● {r.status}</span>
              </div>
            </div>
            <div className="rci-title">{r.title}</div>
            <div className="rci-text">{r.text}</div>
            {r.reply && (
              <div className="rci-reply">
                <span className="reply-badge-sm">Admin</span> {r.reply}
              </div>
            )}
            <div className="rci-bottom">
              <div className="rci-meta">
                <span>📅 {r.date}</span>
                <span>👍 {r.helpful}</span>
              </div>
              <div className="action-btns">
                <button className="btn-icon-view" title="View Details" onClick={() => openDetail(r)}><EyeIcon /></button>
                {r.status !== 'Approved' && <button className="btn-icon-approve" title="Approve" onClick={() => approveReview(r._id)}>✓</button>}
                {r.status !== 'Flagged' && <button className="btn-icon-flag" title="Flag" onClick={() => flagReview(r._id)}>⚑</button>}
                <button className="btn-icon-del" title="Delete" onClick={() => setDeleteId(r._id)}><TrashIcon /></button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="empty-state">No reviews found.</div>
        )}
      </div>
    </div>
  )
}

function DeleteModal({ onCancel, onConfirm }) {
  return (
    <div className="modal-overlay">
      <div className="confirm-modal">
        <h3>Delete Review?</h3>
        <p>This action cannot be undone.</p>
        <div className="confirm-actions">
          <button className="btn-cancel" onClick={onCancel}>Cancel</button>
          <button className="btn-danger" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  )
}

function SearchIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 15, height: 15 }}><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
}
function EyeIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 15, height: 15 }}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
}
function TrashIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 15, height: 15 }}><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" /></svg>
}
