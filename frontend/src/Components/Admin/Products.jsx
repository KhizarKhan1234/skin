import React, { useState, useEffect } from 'react'
import axios from 'axios'

const API_BASE = 'http://localhost:5000/api/v1'


const initialProducts = [
  {
    id: 1,
    name: 'Liplights Cream Lip Gloss',
    tagline: 'Hydrate. Volumize. Shine. A dew-it-all gloss your lips will love.',
    description: 'Sophisticated Medical Grade Skincare takes the guesswork out of finding the perfect routine for you with a Reputable Double Bay Skincare Routine.',
    price: 28.00,
    subscriptionPrice: 22.40,
    subscriptionDiscount: 20,
    category: 'Lip Care',
    stock: 'In Stock',
    rating: 4.3,
    reviews: 13,
    image: 'https://images.unsplash.com/photo-1586495777744-4e6ffeef9e7b?w=400&q=80',
    benefits: ['24h hydration and repair', 'Hydrates, volumizes and adds shine', 'Multitasking non-sticky dewy gloss'],
    featured: true,
  },
  {
    id: 2,
    name: 'AlphaRet Brightening Serum',
    tagline: 'The latest innovation in retinoid renewal delivering remarkable results.',
    description: 'Actives are ingredients scientifically proven to make a visible change to the skin at face value and on a cellular level.',
    price: 89.00,
    subscriptionPrice: 71.20,
    subscriptionDiscount: 20,
    category: 'Serum',
    stock: 'In Stock',
    rating: 4.7,
    reviews: 42,
    image: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=400&q=80',
    benefits: ['Evens skin tone & hydrates', 'Gives sheer, natural glow', 'Hides imperfections'],
    featured: false,
  },
]

const EMPTY_PRODUCT = {
  name: '', tagline: '', description: '', price: '', subscriptionPrice: '',
  subscriptionDiscount: 20, category: '', stock: 'In Stock',
  rating: 5.0, reviews: 0, image: '', benefits: ['', '', ''], featured: false,
}

// Helper to get unique categories
const getUniqueCategories = (products) => {
  const cats = [...new Set(products.map(p => p.category).filter(Boolean))]
  return cats.length > 0 ? cats : ['Serum', 'Moisturizer', 'Cleanser']
}

export default function Products() {
  const [products, setProducts] = useState([])
  const [view, setView] = useState('list') // 'list' | 'add' | 'edit' | 'detail'
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState(EMPTY_PRODUCT)
  const [deleteId, setDeleteId] = useState(null)
  const [search, setSearch] = useState('')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [showNewCategory, setShowNewCategory] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')

  const dynamicCategories = getUniqueCategories(products)

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const { data } = await axios.get(`${API_BASE}/products`)
      if (data.success) {
        setProducts(data.products)
      }
    } catch (error) {
      console.error('Error fetching products:', error)
    }
  }

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  )

  const openAdd = () => { setForm(EMPTY_PRODUCT); setFormError(''); setView('add') }
  const openEdit = (p) => { setForm({ ...p, benefits: [...p.benefits] }); setFormError(''); setSelected(p._id); setView('edit') }
  const openDetail = (p) => { setSelected(p); setView('detail') }
  const backToList = () => { setView('list'); setSelected(null); setFormError('') }

  const handleFormChange = (field, value) => setForm(f => ({ ...f, [field]: value }))
  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      const img = new Image()
      const reader = new FileReader()
      reader.onloadend = () => {
        img.onload = () => {
          // Resize to max 800px width to keep size small
          const maxW = 800
          const scale = img.width > maxW ? maxW / img.width : 1
          canvas.width = img.width * scale
          canvas.height = img.height * scale
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
          const compressed = canvas.toDataURL('image/jpeg', 0.75)
          setForm(f => ({ ...f, image: compressed }))
        }
        img.src = reader.result
      }
      reader.readAsDataURL(file)
    }
  }
  const handleBenefit = (i, val) => {
    const b = [...form.benefits]; b[i] = val; setForm(f => ({ ...f, benefits: b }))
  }
  const addBenefit = () => setForm(f => ({ ...f, benefits: [...f.benefits, ''] }))
  const removeBenefit = (i) => setForm(f => ({ ...f, benefits: f.benefits.filter((_, idx) => idx !== i) }))

  const saveProduct = async () => {
    setFormError('')
    // Validate required fields
    if (!form.name.trim()) { setFormError('Product Name is required.'); return }
    if (!form.price) { setFormError('Price is required.'); return }
    if (!form.description.trim()) { setFormError('Description is required.'); return }

    setSaving(true)
    try {
      const productData = {
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
        price: parseFloat(form.price),
        subscriptionPrice: parseFloat(form.subscriptionPrice) || 0,
        subscriptionDiscount: parseFloat(form.subscriptionDiscount) || 0,
        rating: parseFloat(form.rating) || 5.0,
        reviews: parseInt(form.reviews) || 0,
        benefits: form.benefits.filter(b => b.trim() !== '')
      }

      if (view === 'add') {
        const { data } = await axios.post(`${API_BASE}/product/new`, productData)
        if (data.success) {
          setProducts(p => [...p, data.product])
          backToList()
        } else {
          setFormError(data.message || 'Failed to save product.')
        }
      } else {
        const { data } = await axios.put(`${API_BASE}/product/${selected}`, productData)
        if (data.success) {
          setProducts(p => p.map(x => x._id === selected ? data.product : x))
          backToList()
        } else {
          setFormError(data.message || 'Failed to update product.')
        }
      }
    } catch (error) {
      console.error('Error saving product:', error)
      const msg = error?.response?.data?.message || 'Server error. Make sure backend is running.'
      setFormError(msg)
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = (id) => setDeleteId(id)
  const doDelete = async () => {
    try {
      const { data } = await axios.delete(`${API_BASE}/product/${deleteId}`)
      if (data.success) {
        setProducts(p => p.filter(x => x._id !== deleteId))
        setDeleteId(null)
      }
    } catch (error) {
      console.error('Error deleting product:', error)
    }
  }

  return (
    <div className="products-admin-page">
      {deleteId && (
        <div className="modal-overlay">
          <div className="confirm-modal">
            <h3>Delete Product?</h3>
            <p>This action cannot be undone.</p>
            <div className="confirm-actions">
              <button className="btn-cancel" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn-danger" onClick={doDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {view === 'list' && (
        <>
          <header className="page-topbar">
            <div>
              <h1 className="page-title">PRODUCTS</h1>
              <p className="page-subtitle">Manage your skincare product catalog.</p>
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <div className="search-box" style={{ minWidth: 200 }}>
                <SearchIcon />
                <input value={search} onChange={e => setSearch(e.target.value)} type="text" placeholder="Search products..." />
              </div>
              <button className="btn-primary" onClick={openAdd}>+ Add Product</button>
            </div>
          </header>

          <div className="product-stats-row">
            <div className="pstat-card"><span className="pstat-num">{products.length}</span><span className="pstat-lbl">Total Products</span></div>
            <div className="pstat-card"><span className="pstat-num">{products.filter(p => p.stock === 'In Stock').length}</span><span className="pstat-lbl">In Stock</span></div>
            <div className="pstat-card"><span className="pstat-num">{products.filter(p => p.featured).length}</span><span className="pstat-lbl">Featured</span></div>
            <div className="pstat-card"><span className="pstat-num">{[...new Set(products.map(p => p.category))].length}</span><span className="pstat-lbl">Categories</span></div>
          </div>

          <div className="product-table-card">
            <table className="prod-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Subscription</th>
                  <th>Rating</th>
                  <th>Stock</th>
                  <th>Featured</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p._id}>
                    <td>
                      <div className="prod-name-cell">
                        <img src={p.image} alt={p.name} className="prod-thumb" onError={e => e.target.style.display='none'} />
                        <div>
                          <div className="prod-name">{p.name}</div>
                          <div className="prod-tagline">{p.tagline}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="tag tag-purple">{p.category}</span></td>
                    <td><span className="prod-price">${parseFloat(p.price || 0).toFixed(2)}</span></td>
                    <td><span className="prod-price" style={{ color: '#4caf50' }}>${parseFloat(p.subscriptionPrice || 0).toFixed(2)}</span></td>
                    <td>
                      <div className="rating-cell">
                        <StarIcon /><span>{p.rating}</span><span className="rev-count">({p.reviews})</span>
                      </div>
                    </td>
                    <td><span className={`status-badge ${p.stock === 'In Stock' ? 'completed' : 'cancelled'}`}>{p.stock}</span></td>
                    <td>{p.featured ? <span className="tag tag-pink">Yes</span> : <span className="tag tag-cyan" style={{ opacity: 0.5 }}>No</span>}</td>
                    <td>
                      <div className="action-btns">
                        <button className="btn-icon-view" title="View" onClick={() => openDetail(p)}><EyeIcon /></button>
                        <button className="btn-icon-edit" title="Edit" onClick={() => openEdit(p)}><EditIcon /></button>
                        <button className="btn-icon-del" title="Delete" onClick={() => confirmDelete(p._id)}><TrashIcon /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={8} style={{ textAlign: 'center', color: '#8a8fa3', padding: 40 }}>No products found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {(view === 'add' || view === 'edit') && (
        <>
          <header className="page-topbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button className="btn-back" onClick={backToList}>← Back</button>
              <div>
                <h1 className="page-title">{view === 'add' ? 'ADD PRODUCT' : 'EDIT PRODUCT'}</h1>
                <p className="page-subtitle">{view === 'add' ? 'Add a new skincare product to your catalog.' : 'Update product details.'}</p>
              </div>
            </div>
            <button className="btn-primary" onClick={saveProduct} disabled={saving} style={{ opacity: saving ? 0.7 : 1 }}>
              {saving ? 'Saving...' : 'Save Product'}
            </button>
          </header>

          {formError && (
            <div style={{
              background: '#2d1a1a', border: '1px solid #e53935', color: '#ff6b6b',
              borderRadius: 8, padding: '10px 16px', margin: '0 0 16px 0', fontSize: 14
            }}>
              ⚠️ {formError}
            </div>
          )}
          <div className="prod-form-grid">
            <div className="form-col-main">
              <div className="form-card">
                <h3 className="form-section-title">Basic Information</h3>
                <div className="form-group">
                  <label>Product Name *</label>
                  <input className="form-input" value={form.name} onChange={e => handleFormChange('name', e.target.value)} placeholder="e.g. Liplights Cream Lip Gloss" />
                </div>
                <div className="form-group">
                  <label>Tagline</label>
                  <input className="form-input" value={form.tagline} onChange={e => handleFormChange('tagline', e.target.value)} placeholder="Short catchy tagline shown on frontend" />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea className="form-textarea" rows={4} value={form.description} onChange={e => handleFormChange('description', e.target.value)} placeholder="Full product description..." />
                </div>
                <div className="form-group">
                  <label>Product Image</label>
                  <div className="file-upload-wrapper">
                    <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} id="product-image-upload" />
                    <label htmlFor="product-image-upload" className="btn-add-benefit" style={{ display: 'block', textAlign: 'center', cursor: 'pointer', borderStyle: 'dashed' }}>
                      {form.image ? 'Change Image' : 'Upload Product Image'}
                    </label>
                  </div>
                  {form.image && <img src={form.image} alt="preview" className="img-preview" style={{ marginTop: '12px' }} onError={e => e.target.style.display='none'} />}
                </div>
              </div>

              <div className="form-card">
                <h3 className="form-section-title">Benefits / Features</h3>
                <p className="form-hint">These appear as checkmarks on the frontend product page.</p>
                {form.benefits.map((b, i) => (
                  <div key={i} className="benefit-row">
                    <span className="benefit-check">✓</span>
                    <input className="form-input" value={b} onChange={e => handleBenefit(i, e.target.value)} placeholder={`Benefit ${i + 1}`} />
                    <button className="btn-remove" onClick={() => removeBenefit(i)}>✕</button>
                  </div>
                ))}
                <button className="btn-add-benefit" onClick={addBenefit}>+ Add Benefit</button>
              </div>
            </div>

            <div className="form-col-side">
              <div className="form-card">
                <h3 className="form-section-title">Pricing</h3>
                <div className="form-group">
                  <label>One-Time Price (AUD) *</label>
                  <div className="input-prefix"><span>$</span><input className="form-input" type="number" step="0.01" value={form.price} onChange={e => handleFormChange('price', e.target.value)} placeholder="28.00" /></div>
                </div>
                <div className="form-group">
                  <label>Subscription Price (AUD)</label>
                  <div className="input-prefix"><span>$</span><input className="form-input" type="number" step="0.01" value={form.subscriptionPrice} onChange={e => handleFormChange('subscriptionPrice', e.target.value)} placeholder="22.40" /></div>
                </div>
                <div className="form-group">
                  <label>Subscription Discount (%)</label>
                  <input className="form-input" type="number" value={form.subscriptionDiscount} onChange={e => handleFormChange('subscriptionDiscount', e.target.value)} placeholder="20" />
                </div>
              </div>

              <div className="form-card">
                <h3 className="form-section-title">Details</h3>
                <div className="form-group">
                  <label>Category</label>
                  {!showNewCategory ? (
                    <div style={{ display: 'flex', gap: 10 }}>
                      <select className="form-select" value={form.category} onChange={e => handleFormChange('category', e.target.value)}>
                        <option value="">Select Category</option>
                        {dynamicCategories.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <button className="btn-outline-action" type="button" onClick={() => setShowNewCategory(true)} style={{ padding: '0 15px', height: 44 }}>+</button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: 10 }}>
                      <input 
                        className="form-input" 
                        placeholder="New Category Name" 
                        value={newCategoryName} 
                        onChange={e => setNewCategoryName(e.target.value)}
                        autoFocus
                      />
                      <button 
                        className="btn-primary" 
                        type="button" 
                        onClick={() => {
                          if (newCategoryName.trim()) {
                            handleFormChange('category', newCategoryName.trim())
                            setShowNewCategory(false)
                            setNewCategoryName('')
                          }
                        }}
                      >Add</button>
                      <button className="btn-back" type="button" onClick={() => setShowNewCategory(false)}>✕</button>
                    </div>
                  )}
                </div>
                <div className="form-group">
                  <label>Stock Status</label>
                  <select className="form-select" value={form.stock} onChange={e => handleFormChange('stock', e.target.value)}>
                    <option>In Stock</option>
                    <option>Out of Stock</option>
                    <option>Pre-Order</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Rating (0–5)</label>
                  <input className="form-input" type="number" min="0" max="5" step="0.1" value={form.rating} onChange={e => handleFormChange('rating', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Reviews Count</label>
                  <input className="form-input" type="number" value={form.reviews} onChange={e => handleFormChange('reviews', e.target.value)} />
                </div>
                <div className="form-group form-toggle-group">
                  <label>Featured Product</label>
                  <div className={`toggle-switch ${form.featured ? 'on' : ''}`} onClick={() => handleFormChange('featured', !form.featured)}>
                    <div className="toggle-knob" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {view === 'detail' && selected && (
        <>
          <header className="page-topbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button className="btn-back" onClick={backToList}>← Back</button>
              <div>
                <h1 className="page-title">PRODUCT DETAIL</h1>
                <p className="page-subtitle">Frontend preview of how this product appears to customers.</p>
              </div>
            </div>
            <button className="btn-primary" onClick={() => openEdit(selected)}>Edit Product</button>
          </header>

          <div className="detail-preview-card">
            <div className="detail-left">
              <img src={selected.image} alt={selected.name} className="detail-main-img" onError={e => e.target.style.display='none'} />
            </div>
            <div className="detail-right">
              <div className="detail-rating">
                {[1,2,3,4,5].map(s => <span key={s} style={{ color: s <= Math.round(selected.rating) ? '#f9a825' : '#3a3e4a', fontSize: 18 }}>★</span>)}
                <span className="detail-rating-num">{selected.rating}</span>
                <span className="detail-reviews">{selected.reviews} Reviews</span>
              </div>
              <h2 className="detail-prod-name">{selected.name}</h2>
              <p className="detail-tagline">{selected.tagline}</p>
              <p className="detail-desc">{selected.description}</p>
              <div className="detail-benefits">
                {selected.benefits.map((b, i) => <div key={i} className="detail-benefit-item"><span className="benefit-check-green">✓</span>{b}</div>)}
              </div>
              <div className="detail-pricing">
                <div className="pricing-option selected-opt">
                  <span className="pricing-dot" />
                  <div>
                    <span className="pricing-label">One-time delivery</span>
                    <span className="pricing-val">${parseFloat(selected.price).toFixed(2)} AUD</span>
                  </div>
                </div>
                <div className="pricing-option">
                  <span className="pricing-dot" />
                  <div>
                    <span className="pricing-label">Subscription</span>
                    <span className="pricing-val">${parseFloat(selected.subscriptionPrice).toFixed(2)} AUD
                      <span className="discount-badge">-{selected.subscriptionDiscount}%</span>
                    </span>
                  </div>
                </div>
              </div>
              <div className="detail-stock-row">
                <span>Quantity</span>
                <div className="qty-control"><button>−</button><span>1</span><button>+</button></div>
                <span className="in-stock-badge">● In Stock</span>
              </div>
              <div className="detail-actions">
                <button className="btn-add-to-cart">Add to Cart 🛒</button>
                <button className="btn-buy-now">Buy Now</button>
              </div>
              <div className="payment-methods">
                <span>Apple Pay</span><span>G Pay</span><span>Shop Pay</span><span>Klarna</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function SearchIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 15, height: 15 }}><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
}
function StarIcon() {
  return <svg viewBox="0 0 24 24" fill="#f9a825" style={{ width: 13, height: 13 }}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
}
function EyeIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 15, height: 15 }}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
}
function EditIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 15, height: 15 }}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
}
function TrashIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 15, height: 15 }}><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" /></svg>
}
