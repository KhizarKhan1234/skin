import React, { useState, useEffect } from 'react'
import axios from 'axios'

export default function Settings() {
  const [activeSection, setActiveSection] = useState('profile')
  const [saved, setSaved] = useState(false)

  const [profile, setProfile] = useState({
    name: 'Khizar Khan', email: 'khizar@khizarkhan.com', phone: '+61 412 345 678',
    role: 'Admin', bio: 'Passionate about clean skincare. Managing Khizar Khan since 2022.',
    avatar: '',
  })

  const [store, setStore] = useState({
    storeName: 'Khizar Khan Skincare', tagline: 'Premium Medical Grade Skincare',
    email: 'hello@khizarkhan.com', phone: '+61 2 9876 5432',
    address: '42 Double Bay Road, Sydney NSW 2028, Australia',
    currency: 'AUD', timezone: 'Australia/Sydney', language: 'English',
  })

  const [notifications, setNotifications] = useState({
    orderEmail: true, orderPush: true,
    reviewEmail: true, reviewPush: false,
    stockEmail: true, stockPush: true,
    promoEmail: false, promoPush: false,
    weeklyReport: true, monthlyReport: true,
  })

  const [security, setSecurity] = useState({
    currentPassword: '', newPassword: '', confirmPassword: '',
    twoFactor: true, sessionTimeout: '30',
    loginAlerts: true,
  })

  const [shipping, setShipping] = useState({
    freeShippingMin: '50', flatRate: '9.95',
    expressRate: '19.95', internationalRate: '29.95',
    processingDays: '2', enableInternational: true,
  })

  const [payments, setPayments] = useState({
    stripe: true, paypal: true, applePay: true, gPay: true,
    afterpay: false, klarna: true,
    testMode: false,
  })

  const [announcement, setAnnouncement] = useState({
    text: 'For a limited time, enjoy a 20% discount on all our products!',
    isActive: true
  })

  useEffect(() => {
    fetchAnnouncement()
  }, [])

  const fetchAnnouncement = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/v1/announcement')
      if (data.success) {
        setAnnouncement(data.announcement)
      }
    } catch (error) {
      console.error('Error fetching announcement:', error)
    }
  }

  const saveAnnouncement = async () => {
    try {
      await axios.put('http://localhost:5000/api/v1/announcement', announcement)
      showSaved()
    } catch (error) {
      console.error('Error saving announcement:', error)
    }
  }

  const showSaved = () => { setSaved(true); setTimeout(() => setSaved(false), 2000) }

  const sections = [
    { id: 'profile', label: 'Profile', icon: '👤' },
    { id: 'store', label: 'Store', icon: '🏪' },
    { id: 'notifications', label: 'Notifications', icon: '🔔' },
    { id: 'security', label: 'Security', icon: '🔒' },
    { id: 'shipping', label: 'Shipping', icon: '📦' },
    { id: 'payments', label: 'Payments', icon: '💳' },
    { id: 'announcement', label: 'Announcement', icon: '📢' },
  ]

  return (
    <div className="settings-admin-page">
      {saved && <div className="save-toast">✓ Settings saved successfully!</div>}

      <header className="page-topbar">
        <div>
          <h1 className="page-title">SETTINGS</h1>
          <p className="page-subtitle">Manage your store preferences and account.</p>
        </div>
        <button className="btn-primary" onClick={showSaved}>Save Changes</button>
      </header>

      <div className="settings-layout">
        {/* Sidebar nav */}
        <div className="settings-nav">
          {sections.map(s => (
            <button key={s.id} className={`settings-nav-item ${activeSection === s.id ? 'active' : ''}`} onClick={() => setActiveSection(s.id)}>
              <span className="snav-icon">{s.icon}</span>{s.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="settings-content">

          {/* ===== PROFILE ===== */}
          {activeSection === 'profile' && (
            <div className="settings-section">
              <div className="form-card">
                <h3 className="form-section-title">Personal Information</h3>
                <div className="profile-avatar-row">
                  <div className="settings-avatar">{profile.name.split(' ').map(n => n[0]).join('')}</div>
                  <div>
                    <div className="settings-avatar-name">{profile.name}</div>
                    <div className="settings-avatar-role">{profile.role}</div>
                  </div>
                </div>
                <div className="settings-form-grid">
                  <div className="form-group">
                    <label>Full Name</label>
                    <input className="form-input" value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input className="form-input" type="email" value={profile.email} onChange={e => setProfile(p => ({ ...p, email: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input className="form-input" value={profile.phone} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label>Role</label>
                    <select className="form-select" value={profile.role} onChange={e => setProfile(p => ({ ...p, role: e.target.value }))}>
                      <option>Admin</option><option>Manager</option><option>Editor</option>
                    </select>
                  </div>
                </div>
                <div className="form-group" style={{ marginTop: 16 }}>
                  <label>Bio</label>
                  <textarea className="form-textarea" rows={3} value={profile.bio} onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))} />
                </div>
              </div>
            </div>
          )}

          {/* ===== STORE ===== */}
          {activeSection === 'store' && (
            <div className="settings-section">
              <div className="form-card">
                <h3 className="form-section-title">Store Information</h3>
                <div className="settings-form-grid">
                  <div className="form-group">
                    <label>Store Name</label>
                    <input className="form-input" value={store.storeName} onChange={e => setStore(s => ({ ...s, storeName: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label>Tagline</label>
                    <input className="form-input" value={store.tagline} onChange={e => setStore(s => ({ ...s, tagline: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label>Contact Email</label>
                    <input className="form-input" type="email" value={store.email} onChange={e => setStore(s => ({ ...s, email: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label>Contact Phone</label>
                    <input className="form-input" value={store.phone} onChange={e => setStore(s => ({ ...s, phone: e.target.value }))} />
                  </div>
                </div>
                <div className="form-group" style={{ marginTop: 16 }}>
                  <label>Store Address</label>
                  <textarea className="form-textarea" rows={2} value={store.address} onChange={e => setStore(s => ({ ...s, address: e.target.value }))} />
                </div>
              </div>
              <div className="form-card" style={{ marginTop: 20 }}>
                <h3 className="form-section-title">Regional Settings</h3>
                <div className="settings-form-grid">
                  <div className="form-group">
                    <label>Currency</label>
                    <select className="form-select" value={store.currency} onChange={e => setStore(s => ({ ...s, currency: e.target.value }))}>
                      <option>AUD</option><option>USD</option><option>EUR</option><option>GBP</option><option>PKR</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Timezone</label>
                    <select className="form-select" value={store.timezone} onChange={e => setStore(s => ({ ...s, timezone: e.target.value }))}>
                      <option>Australia/Sydney</option><option>Asia/Karachi</option><option>America/New_York</option><option>Europe/London</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Language</label>
                    <select className="form-select" value={store.language} onChange={e => setStore(s => ({ ...s, language: e.target.value }))}>
                      <option>English</option><option>Urdu</option><option>Arabic</option><option>French</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===== NOTIFICATIONS ===== */}
          {activeSection === 'notifications' && (
            <div className="settings-section">
              <div className="form-card">
                <h3 className="form-section-title">Notification Preferences</h3>
                <div className="notif-table">
                  <div className="notif-header-row">
                    <span></span><span className="notif-col-lbl">Email</span><span className="notif-col-lbl">Push</span>
                  </div>
                  <NotifRow label="New Orders" desc="Get notified when a new order is placed"
                    email={notifications.orderEmail} push={notifications.orderPush}
                    onEmail={() => setNotifications(n => ({ ...n, orderEmail: !n.orderEmail }))}
                    onPush={() => setNotifications(n => ({ ...n, orderPush: !n.orderPush }))} />
                  <NotifRow label="Customer Reviews" desc="When a customer leaves a new review"
                    email={notifications.reviewEmail} push={notifications.reviewPush}
                    onEmail={() => setNotifications(n => ({ ...n, reviewEmail: !n.reviewEmail }))}
                    onPush={() => setNotifications(n => ({ ...n, reviewPush: !n.reviewPush }))} />
                  <NotifRow label="Low Stock Alerts" desc="When a product is running low on stock"
                    email={notifications.stockEmail} push={notifications.stockPush}
                    onEmail={() => setNotifications(n => ({ ...n, stockEmail: !n.stockEmail }))}
                    onPush={() => setNotifications(n => ({ ...n, stockPush: !n.stockPush }))} />
                  <NotifRow label="Promotions" desc="Marketing and promotional updates"
                    email={notifications.promoEmail} push={notifications.promoPush}
                    onEmail={() => setNotifications(n => ({ ...n, promoEmail: !n.promoEmail }))}
                    onPush={() => setNotifications(n => ({ ...n, promoPush: !n.promoPush }))} />
                </div>
              </div>
              <div className="form-card" style={{ marginTop: 20 }}>
                <h3 className="form-section-title">Reports</h3>
                <ToggleRow label="Weekly Sales Report" desc="Receive a summary every Monday"
                  value={notifications.weeklyReport} onToggle={() => setNotifications(n => ({ ...n, weeklyReport: !n.weeklyReport }))} />
                <ToggleRow label="Monthly Analytics Report" desc="Full analytics report on the 1st of each month"
                  value={notifications.monthlyReport} onToggle={() => setNotifications(n => ({ ...n, monthlyReport: !n.monthlyReport }))} />
              </div>
            </div>
          )}

          {/* ===== SECURITY ===== */}
          {activeSection === 'security' && (
            <div className="settings-section">
              <div className="form-card">
                <h3 className="form-section-title">Change Password</h3>
                <div className="form-group">
                  <label>Current Password</label>
                  <input className="form-input" type="password" value={security.currentPassword} onChange={e => setSecurity(s => ({ ...s, currentPassword: e.target.value }))} placeholder="••••••••" />
                </div>
                <div className="settings-form-grid">
                  <div className="form-group">
                    <label>New Password</label>
                    <input className="form-input" type="password" value={security.newPassword} onChange={e => setSecurity(s => ({ ...s, newPassword: e.target.value }))} placeholder="••••••••" />
                  </div>
                  <div className="form-group">
                    <label>Confirm Password</label>
                    <input className="form-input" type="password" value={security.confirmPassword} onChange={e => setSecurity(s => ({ ...s, confirmPassword: e.target.value }))} placeholder="••••••••" />
                  </div>
                </div>
                {security.newPassword && security.confirmPassword && security.newPassword !== security.confirmPassword && (
                  <div className="settings-error">⚠ Passwords do not match</div>
                )}
                <button className="btn-primary" style={{ marginTop: 16 }} onClick={showSaved}>Update Password</button>
              </div>
              <div className="form-card" style={{ marginTop: 20 }}>
                <h3 className="form-section-title">Security Options</h3>
                <ToggleRow label="Two-Factor Authentication" desc="Add an extra layer of security to your account"
                  value={security.twoFactor} onToggle={() => setSecurity(s => ({ ...s, twoFactor: !s.twoFactor }))} />
                <ToggleRow label="Login Alerts" desc="Get notified when someone logs into your account"
                  value={security.loginAlerts} onToggle={() => setSecurity(s => ({ ...s, loginAlerts: !s.loginAlerts }))} />
                <div className="form-group" style={{ marginTop: 16 }}>
                  <label>Session Timeout (minutes)</label>
                  <select className="form-select" style={{ maxWidth: 200 }} value={security.sessionTimeout} onChange={e => setSecurity(s => ({ ...s, sessionTimeout: e.target.value }))}>
                    <option value="15">15 minutes</option>
                    <option value="30">30 minutes</option>
                    <option value="60">1 hour</option>
                    <option value="120">2 hours</option>
                    <option value="never">Never</option>
                  </select>
                </div>
              </div>
              <div className="form-card" style={{ marginTop: 20 }}>
                <h3 className="form-section-title" style={{ color: '#f44336' }}>Danger Zone</h3>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>Irreversible actions. Please be careful.</p>
                <div style={{ display: 'flex', gap: 12 }}>
                  <button className="btn-danger-sm">Delete Account</button>
                  <button className="btn-outline-action">Export All Data</button>
                </div>
              </div>
            </div>
          )}

          {/* ===== SHIPPING ===== */}
          {activeSection === 'shipping' && (
            <div className="settings-section">
              <div className="form-card">
                <h3 className="form-section-title">Shipping Rates</h3>
                <div className="settings-form-grid">
                  <div className="form-group">
                    <label>Free Shipping Minimum ($)</label>
                    <div className="input-prefix"><span>$</span><input className="form-input" type="number" value={shipping.freeShippingMin} onChange={e => setShipping(s => ({ ...s, freeShippingMin: e.target.value }))} /></div>
                  </div>
                  <div className="form-group">
                    <label>Flat Rate Shipping</label>
                    <div className="input-prefix"><span>$</span><input className="form-input" type="number" step="0.01" value={shipping.flatRate} onChange={e => setShipping(s => ({ ...s, flatRate: e.target.value }))} /></div>
                  </div>
                  <div className="form-group">
                    <label>Express Shipping</label>
                    <div className="input-prefix"><span>$</span><input className="form-input" type="number" step="0.01" value={shipping.expressRate} onChange={e => setShipping(s => ({ ...s, expressRate: e.target.value }))} /></div>
                  </div>
                  <div className="form-group">
                    <label>International Shipping</label>
                    <div className="input-prefix"><span>$</span><input className="form-input" type="number" step="0.01" value={shipping.internationalRate} onChange={e => setShipping(s => ({ ...s, internationalRate: e.target.value }))} /></div>
                  </div>
                </div>
              </div>
              <div className="form-card" style={{ marginTop: 20 }}>
                <h3 className="form-section-title">Processing</h3>
                <div className="form-group">
                  <label>Processing Time (Days)</label>
                  <select className="form-select" style={{ maxWidth: 200 }} value={shipping.processingDays} onChange={e => setShipping(s => ({ ...s, processingDays: e.target.value }))}>
                    <option value="1">1 day</option><option value="2">2 days</option><option value="3">3 days</option><option value="5">5 days</option><option value="7">7 days</option>
                  </select>
                </div>
                <ToggleRow label="Enable International Shipping" desc="Allow orders from outside Australia"
                  value={shipping.enableInternational} onToggle={() => setShipping(s => ({ ...s, enableInternational: !s.enableInternational }))} />
              </div>
            </div>
          )}

          {/* ===== PAYMENTS ===== */}
          {activeSection === 'payments' && (
            <div className="settings-section">
              <div className="form-card">
                <h3 className="form-section-title">Payment Gateways</h3>
                <p className="form-hint" style={{ marginTop: -8 }}>Enable or disable payment methods for your store.</p>
                <PaymentToggle label="Stripe" desc="Credit/Debit cards via Stripe" icon="💳"
                  value={payments.stripe} onToggle={() => setPayments(p => ({ ...p, stripe: !p.stripe }))} />
                <PaymentToggle label="PayPal" desc="PayPal checkout integration" icon="🅿️"
                  value={payments.paypal} onToggle={() => setPayments(p => ({ ...p, paypal: !p.paypal }))} />
                <PaymentToggle label="Apple Pay" desc="Apple Pay for iOS and Safari users" icon="🍎"
                  value={payments.applePay} onToggle={() => setPayments(p => ({ ...p, applePay: !p.applePay }))} />
                <PaymentToggle label="Google Pay" desc="Google Pay checkout" icon="🔵"
                  value={payments.gPay} onToggle={() => setPayments(p => ({ ...p, gPay: !p.gPay }))} />
                <PaymentToggle label="Afterpay" desc="Buy now, pay later with Afterpay" icon="🟢"
                  value={payments.afterpay} onToggle={() => setPayments(p => ({ ...p, afterpay: !p.afterpay }))} />
                <PaymentToggle label="Klarna" desc="Flexible payment options with Klarna" icon="🟡"
                  value={payments.klarna} onToggle={() => setPayments(p => ({ ...p, klarna: !p.klarna }))} />
              </div>
              <div className="form-card" style={{ marginTop: 20 }}>
                <h3 className="form-section-title">Developer Settings</h3>
                <ToggleRow label="Test Mode" desc="Enable test/sandbox mode for all payment gateways"
                  value={payments.testMode} onToggle={() => setPayments(p => ({ ...p, testMode: !p.testMode }))} />
                {payments.testMode && <div className="settings-warn">⚠ Test mode is active. No real payments will be processed.</div>}
              </div>
            </div>
          )}

          {/* ===== ANNOUNCEMENT ===== */}
          {activeSection === 'announcement' && (
            <div className="settings-section">
              <div className="form-card">
                <h3 className="form-section-title">Announcement Bar</h3>
                <p className="form-hint" style={{ marginTop: -8 }}>Manage the text displayed at the very top of your website.</p>
                
                <div className="form-group" style={{ marginBottom: 24 }}>
                  <label>Announcement Text</label>
                  <textarea 
                    className="form-textarea" 
                    rows={2} 
                    value={announcement.text} 
                    onChange={e => setAnnouncement(prev => ({ ...prev, text: e.target.value }))}
                    placeholder="e.g. Free shipping on orders over $50!"
                  />
                </div>

                <ToggleRow 
                  label="Show Announcement Bar" 
                  desc="Toggle visibility of the top bar on the storefront"
                  value={announcement.isActive} 
                  onToggle={() => setAnnouncement(prev => ({ ...prev, isActive: !prev.isActive }))} 
                />

                <button 
                  className="btn-primary" 
                  style={{ marginTop: 24, width: '100%' }} 
                  onClick={saveAnnouncement}
                >
                  Update Bar
                </button>
              </div>
              <div className="form-card" style={{ marginTop: 20 }}>
                <h3 className="form-section-title">Preview</h3>
                <div style={{ 
                  background: 'linear-gradient(90deg, #A8BDB1 0%, #D1B69C 50%, #F4DFDC 100%)',
                  padding: '10px 20px',
                  borderRadius: 8,
                  color: '#5D6366',
                  textAlign: 'center',
                  fontSize: 13,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  opacity: announcement.isActive ? 1 : 0.3
                }}>
                  {announcement.text || 'Your announcement will appear here'}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* Reusable sub-components */
function NotifRow({ label, desc, email, push, onEmail, onPush }) {
  return (
    <div className="notif-row">
      <div className="notif-info">
        <div className="notif-label">{label}</div>
        <div className="notif-desc">{desc}</div>
      </div>
      <div className={`toggle-switch ${email ? 'on' : ''}`} onClick={onEmail}><div className="toggle-knob" /></div>
      <div className={`toggle-switch ${push ? 'on' : ''}`} onClick={onPush}><div className="toggle-knob" /></div>
    </div>
  )
}

function ToggleRow({ label, desc, value, onToggle }) {
  return (
    <div className="toggle-row">
      <div className="toggle-row-info">
        <div className="toggle-row-label">{label}</div>
        <div className="toggle-row-desc">{desc}</div>
      </div>
      <div className={`toggle-switch ${value ? 'on' : ''}`} onClick={onToggle}><div className="toggle-knob" /></div>
    </div>
  )
}

function PaymentToggle({ label, desc, icon, value, onToggle }) {
  return (
    <div className={`payment-toggle-row ${value ? 'active' : ''}`}>
      <div className="pt-icon">{icon}</div>
      <div className="pt-info">
        <div className="pt-label">{label}</div>
        <div className="pt-desc">{desc}</div>
      </div>
      <div className={`toggle-switch ${value ? 'on' : ''}`} onClick={onToggle}><div className="toggle-knob" /></div>
    </div>
  )
}
