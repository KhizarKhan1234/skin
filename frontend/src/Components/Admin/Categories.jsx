import React, { useState, useEffect } from 'react'
import axios from 'axios'

const API_BASE = 'http://localhost:5000/api/v1'

const DEFAULT_CATEGORIES = [
  'Lip Care', 'Serum', 'Moisturizer', 'Cleanser', 'Toner', 'Sunscreen', 'Eye Care', 'Body Care'
]

const CATEGORY_COLORS = {
  'Lip Care': '#e91e63',
  'Serum': '#9c27b0',
  'Moisturizer': '#2196f3',
  'Cleanser': '#00bcd4',
  'Toner': '#4caf50',
  'Sunscreen': '#ff9800',
  'Eye Care': '#795548',
  'Body Care': '#607d8b',
}

const getColor = (name) => {
  if (CATEGORY_COLORS[name]) return CATEGORY_COLORS[name]
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  const h = Math.abs(hash) % 360
  return `hsl(${h}, 60%, 55%)`
}

export default function Categories() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [newCategory, setNewCategory] = useState('')
  const [editingIdx, setEditingIdx] = useState(null)
  const [editValue, setEditValue] = useState('')
  const [search, setSearch] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const { data } = await axios.get(`${API_BASE}/products`)
      if (data.success) setProducts(data.products)
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  // Derive categories from products
  const categoryMap = {}
  products.forEach(p => {
    const cat = p.category || 'Uncategorized'
    if (!categoryMap[cat]) categoryMap[cat] = []
    categoryMap[cat].push(p)
  })

  // Also include default categories that have 0 products
  DEFAULT_CATEGORIES.forEach(c => {
    if (!categoryMap[c]) categoryMap[c] = []
  })

  const allCategories = Object.entries(categoryMap)
    .map(([name, prods]) => ({
      name,
      count: prods.length,
      totalValue: prods.reduce((sum, p) => sum + (parseFloat(p.price) || 0), 0),
      inStock: prods.filter(p => p.stock === 'In Stock').length,
      featured: prods.filter(p => p.featured).length,
    }))
    .sort((a, b) => b.count - a.count)

  const filtered = allCategories.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  )

  const totalProducts = products.length
  const totalCategories = allCategories.length
  const activeCategories = allCategories.filter(c => c.count > 0).length

  // Add new category (just adds to default list, will show with 0 products)
  const addCategory = () => {
    if (!newCategory.trim()) return
    if (DEFAULT_CATEGORIES.includes(newCategory.trim())) return
    DEFAULT_CATEGORIES.push(newCategory.trim())
    setNewCategory('')
    setShowAdd(false)
    // Force re-render
    setProducts([...products])
  }

  // Rename category across all products
  const renameCategory = async (oldName, newName) => {
    if (!newName.trim() || oldName === newName.trim()) {
      setEditingIdx(null)
      return
    }
    try {
      const productsInCategory = products.filter(p => p.category === oldName)
      for (const p of productsInCategory) {
        await axios.put(`${API_BASE}/product/${p._id}`, { ...p, category: newName.trim() })
      }
      // Update default categories list
      const idx = DEFAULT_CATEGORIES.indexOf(oldName)
      if (idx !== -1) DEFAULT_CATEGORIES[idx] = newName.trim()
      
      await fetchProducts()
      setEditingIdx(null)
    } catch (error) {
      console.error('Error renaming category:', error)
    }
  }

  // Delete = reassign products to Uncategorized
  const deleteCategory = async () => {
    if (!deleteTarget) return
    try {
      const productsInCategory = products.filter(p => p.category === deleteTarget)
      for (const p of productsInCategory) {
        await axios.put(`${API_BASE}/product/${p._id}`, { ...p, category: 'Uncategorized' })
      }
      const idx = DEFAULT_CATEGORIES.indexOf(deleteTarget)
      if (idx !== -1) DEFAULT_CATEGORIES.splice(idx, 1)
      
      await fetchProducts()
      setDeleteTarget(null)
    } catch (error) {
      console.error('Error deleting category:', error)
    }
  }

  return (
    <div className="categories-admin-page">
      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="modal-overlay">
          <div className="confirm-modal">
            <h3>Delete Category?</h3>
            <p>"{deleteTarget}" will be removed. Products in this category will be moved to "Uncategorized".</p>
            <div className="confirm-actions">
              <button className="btn-cancel" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button className="btn-danger" onClick={deleteCategory}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Category Modal */}
      {showAdd && (
        <div className="modal-overlay">
          <div className="confirm-modal" style={{ minWidth: 380, textAlign: 'left' }}>
            <h3 style={{ marginBottom: 16 }}>Add New Category</h3>
            <div className="form-group">
              <label>Category Name</label>
              <input
                className="form-input"
                value={newCategory}
                onChange={e => setNewCategory(e.target.value)}
                placeholder="e.g. Face Mask"
                onKeyDown={e => e.key === 'Enter' && addCategory()}
                autoFocus
              />
            </div>
            <div className="confirm-actions" style={{ marginTop: 16 }}>
              <button className="btn-cancel" onClick={() => setShowAdd(false)}>Cancel</button>
              <button className="btn-primary" onClick={addCategory}>Add Category</button>
            </div>
          </div>
        </div>
      )}

      <header className="page-topbar">
        <div>
          <h1 className="page-title">CATEGORIES</h1>
          <p className="page-subtitle">Manage your product categories.</p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div className="search-box" style={{ minWidth: 200 }}>
            <SearchIcon />
            <input value={search} onChange={e => setSearch(e.target.value)} type="text" placeholder="Search categories..." />
          </div>
          <button className="btn-primary" onClick={() => setShowAdd(true)}>+ Add Category</button>
        </div>
      </header>

      {/* Stats */}
      <div className="product-stats-row">
        <div className="pstat-card"><span className="pstat-num">{totalCategories}</span><span className="pstat-lbl">Total Categories</span></div>
        <div className="pstat-card"><span className="pstat-num">{activeCategories}</span><span className="pstat-lbl">Active (has products)</span></div>
        <div className="pstat-card"><span className="pstat-num">{totalProducts}</span><span className="pstat-lbl">Total Products</span></div>
        <div className="pstat-card"><span className="pstat-num">{products.filter(p => p.featured).length}</span><span className="pstat-lbl">Featured Products</span></div>
      </div>

      {/* Categories Grid */}
      <div className="cat-admin-grid">
        {loading ? (
          <p style={{ color: 'var(--text-muted)', padding: 40, textAlign: 'center', gridColumn: '1 / -1' }}>Loading categories...</p>
        ) : filtered.map((cat, idx) => (
          <div key={cat.name} className="cat-admin-card">
            <div className="cat-admin-header">
              <div className="cat-admin-color" style={{ background: getColor(cat.name) }} />
              {editingIdx === idx ? (
                <input
                  className="form-input"
                  style={{ fontSize: 14, padding: '4px 8px', flex: 1 }}
                  value={editValue}
                  onChange={e => setEditValue(e.target.value)}
                  onBlur={() => renameCategory(cat.name, editValue)}
                  onKeyDown={e => e.key === 'Enter' && renameCategory(cat.name, editValue)}
                  autoFocus
                />
              ) : (
                <h3 className="cat-admin-name">{cat.name}</h3>
              )}
              <div className="cat-admin-actions">
                <button
                  className="btn-icon-edit"
                  title="Rename"
                  onClick={() => { setEditingIdx(idx); setEditValue(cat.name) }}
                >
                  <EditIcon />
                </button>
                <button
                  className="btn-icon-del"
                  title="Delete"
                  onClick={() => setDeleteTarget(cat.name)}
                >
                  <TrashIcon />
                </button>
              </div>
            </div>

            <div className="cat-admin-stats">
              <div className="cat-stat-item">
                <span className="cat-stat-num">{cat.count}</span>
                <span className="cat-stat-label">Products</span>
              </div>
              <div className="cat-stat-item">
                <span className="cat-stat-num">{cat.inStock}</span>
                <span className="cat-stat-label">In Stock</span>
              </div>
              <div className="cat-stat-item">
                <span className="cat-stat-num">{cat.featured}</span>
                <span className="cat-stat-label">Featured</span>
              </div>
              <div className="cat-stat-item">
                <span className="cat-stat-num">${cat.totalValue.toFixed(0)}</span>
                <span className="cat-stat-label">Value</span>
              </div>
            </div>

            {/* Product progress bar */}
            <div className="cat-admin-bar-wrap">
              <div
                className="cat-admin-bar"
                style={{
                  width: `${totalProducts > 0 ? (cat.count / totalProducts) * 100 : 0}%`,
                  background: getColor(cat.name)
                }}
              />
            </div>
            <span className="cat-admin-pct">
              {totalProducts > 0 ? ((cat.count / totalProducts) * 100).toFixed(1) : 0}% of products
            </span>
          </div>
        ))}
        {!loading && filtered.length === 0 && (
          <p style={{ color: 'var(--text-muted)', padding: 40, textAlign: 'center', gridColumn: '1 / -1' }}>No categories found.</p>
        )}
      </div>
    </div>
  )
}

/* Icons */
function SearchIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 15, height: 15 }}><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
}
function EditIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 15, height: 15 }}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
}
function TrashIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 15, height: 15 }}><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" /></svg>
}
