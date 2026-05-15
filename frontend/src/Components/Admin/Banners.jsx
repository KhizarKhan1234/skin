import React, { useState, useEffect } from 'react'
import axios from 'axios'

const API_BASE = 'http://localhost:5000/api/v1'

export default function Banners() {
  const [banners, setBanners] = useState([])
  const [loading, setLoading] = useState(false)
  const [view, setView] = useState('list') // 'list' | 'add'
  const [form, setForm] = useState({ title: '', image: '', link: '/', active: true })

  useEffect(() => {
    fetchBanners()
  }, [])

  const fetchBanners = async () => {
    try {
      const { data } = await axios.get(`${API_BASE}/banners`)
      if (data.success) {
        setBanners(data.banners)
      }
    } catch (error) {
      console.error('Error fetching banners:', error)
    }
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setForm(f => ({ ...f, image: reader.result }))
      }
      reader.readAsDataURL(file)
    }
  }

  const saveBanner = async () => {
    if (!form.title || !form.image) return
    setLoading(true)
    try {
      const { data } = await axios.post(`${API_BASE}/banner/new`, form)
      if (data.success) {
        setBanners(prev => [data.banner, ...prev])
        setView('list')
        setForm({ title: '', image: '', link: '/', active: true })
      }
    } catch (error) {
      console.error('Error saving banner:', error)
    } finally {
      setLoading(false)
    }
  }

  const deleteBanner = async (id) => {
    if (!window.confirm('Delete this banner?')) return
    try {
      const { data } = await axios.delete(`${API_BASE}/banner/${id}`)
      if (data.success) {
        setBanners(prev => prev.filter(b => b._id !== id))
      }
    } catch (error) {
      console.error('Error deleting banner:', error)
    }
  }

  const toggleStatus = async (banner) => {
    try {
      const { data } = await axios.put(`${API_BASE}/banner/${banner._id}`, { active: !banner.active })
      if (data.success) {
        setBanners(prev => prev.map(b => b._id === banner._id ? data.banner : b))
      }
    } catch (error) {
      console.error('Error toggling banner status:', error)
    }
  }

  return (
    <div className="banners-admin-page">
      <header className="page-topbar">
        <div>
          <h1 className="page-title">HOMEPAGE BANNERS</h1>
          <p className="page-subtitle">Manage hero sliders and promotional banners.</p>
        </div>
        {view === 'list' ? (
          <button className="btn-primary" onClick={() => setView('add')}>+ Add Banner</button>
        ) : (
          <button className="btn-back" onClick={() => setView('list')}>← Back to List</button>
        )}
      </header>

      {view === 'add' && (
        <div className="form-card" style={{ maxWidth: 600, margin: '0 auto' }}>
          <h3 className="form-section-title">Upload New Banner</h3>
          <div className="form-group">
            <label>Banner Title</label>
            <input className="form-input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Summer Glow Collection" />
          </div>
          <div className="form-group">
            <label>Redirect Link</label>
            <input className="form-input" value={form.link} onChange={e => setForm(f => ({ ...f, link: e.target.value }))} placeholder="e.g. /category/serums" />
          </div>
          <div className="form-group">
            <label>Banner Image</label>
            <div className="file-upload-wrapper">
              <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} id="banner-upload" />
              <label htmlFor="banner-upload" className="btn-add-benefit" style={{ display: 'block', textAlign: 'center', cursor: 'pointer', borderStyle: 'dashed' }}>
                {form.image ? 'Change Image' : 'Click to Upload Banner Image'}
              </label>
            </div>
            {form.image && <img src={form.image} alt="preview" className="img-preview" style={{ maxHeight: 200, width: '100%', marginTop: 12 }} />}
          </div>
          <button className="btn-primary" style={{ width: '100%', marginTop: 20 }} onClick={saveBanner} disabled={loading}>
            {loading ? 'Saving...' : 'Save Banner'}
          </button>
        </div>
      )}

      {view === 'list' && (
        <div className="banner-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
          {banners.map(banner => (
            <div key={banner._id} className="form-card" style={{ padding: 12 }}>
              <img src={banner.image} alt={banner.title} style={{ width: '100%', borderRadius: 8, height: 160, objectFit: 'cover' }} />
              <div style={{ marginTop: 12 }}>
                <h4 style={{ fontSize: 16, fontWeight: 700 }}>{banner.title}</h4>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Link: {banner.link}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: banner.active ? '#4caf50' : '#f44336' }}>
                      {banner.active ? 'Active' : 'Inactive'}
                    </span>
                    <div className={`toggle-switch ${banner.active ? 'on' : ''}`} style={{ width: 34, height: 18 }} onClick={() => toggleStatus(banner)}>
                      <div className="toggle-knob" style={{ width: 14, height: 14, left: banner.active ? 16 : 2 }} />
                    </div>
                  </div>
                  <button className="btn-icon-del" onClick={() => deleteBanner(banner._id)}>
                    <TrashIcon />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {banners.length === 0 && (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 40, color: 'var(--text-dim)' }}>
              No banners uploaded yet.
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function TrashIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 15, height: 15 }}><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" /></svg>
}
