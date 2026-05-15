import React, { useState, useEffect } from 'react'
import axios from 'axios'

const API_BASE = 'http://localhost:5000/api/v1'


const initialOrders = [
  { id: '#1002', date: '11 Feb, 2024', customer: 'Wade Warren',   email: 'wade@email.com',   payment: 'Pending', total: 20.00, delivery: 'N/A', items: 2, fulfillment: 'Unfulfilled', product: 'Lip Gloss' },
  { id: '#1004', date: '13 Feb, 2024', customer: 'Esther Howard',  email: 'esther@email.com', payment: 'Success', total: 22.00, delivery: 'N/A', items: 3, fulfillment: 'Fulfilled',   product: 'Face Serum' },
  { id: '#1007', date: '15 Feb, 2024', customer: 'Jenny Wilson',   email: 'jenny@email.com',  payment: 'Pending', total: 25.00, delivery: 'N/A', items: 1, fulfillment: 'Unfulfilled', product: 'Eye Cream' },
  { id: '#1009', date: '17 Feb, 2024', customer: 'Guy Hawkins',    email: 'guy@email.com',    payment: 'Success', total: 27.00, delivery: 'N/A', items: 5, fulfillment: 'Fulfilled',   product: 'Moisturizer' },
  { id: '#1011', date: '19 Feb, 2024', customer: 'Jacob Jones',    email: 'jacob@email.com',  payment: 'Pending', total: 32.00, delivery: 'N/A', items: 4, fulfillment: 'Unfulfilled', product: 'Sunscreen SPF50' },
  { id: '#1013', date: '21 Feb, 2024', customer: 'Kristin Watson', email: 'kristin@email.com',payment: 'Success', total: 25.00, delivery: 'N/A', items: 3, fulfillment: 'Fulfilled',   product: 'Toner' },
  { id: '#1015', date: '23 Feb, 2024', customer: 'Albert Flores',  email: 'albert@email.com', payment: 'Pending', total: 28.00, delivery: 'N/A', items: 2, fulfillment: 'Unfulfilled', product: 'Cleanser' },
  { id: '#1018', date: '25 Feb, 2024', customer: 'Eleanor Pena',   email: 'eleanor@email.com',payment: 'Success', total: 35.00, delivery: 'N/A', items: 1, fulfillment: 'Fulfilled',   product: 'Night Cream' },
  { id: '#1019', date: '27 Feb, 2024', customer: 'Theresa Webb',   email: 'theresa@email.com',payment: 'Pending', total: 20.00, delivery: 'N/A', items: 2, fulfillment: 'Unfulfilled', product: 'Vitamin C Serum' },
  { id: '#1021', date: '28 Feb, 2024', customer: 'Darrell Steward',email: 'darrell@email.com',payment: 'Success', total: 45.00, delivery: 'Shipped', items: 3, fulfillment: 'Fulfilled', product: 'Retinol Cream' },
  { id: '#1023', date: '01 Mar, 2024', customer: 'Cameron Williamson', email: 'cameron@email.com', payment: 'Pending', total: 18.00, delivery: 'N/A', items: 1, fulfillment: 'Unfulfilled', product: 'Lip Balm' },
  { id: '#1025', date: '03 Mar, 2024', customer: 'Brooklyn Simmons', email: 'brooklyn@email.com', payment: 'Success', total: 55.00, delivery: 'Shipped', items: 4, fulfillment: 'Fulfilled', product: 'Skin Kit Bundle' },
]

const TABS = ['All', 'Unfulfilled', 'Unpaid', 'Open', 'Closed']

const NEW_ORDER_EMPTY = {
  id: '', date: '', customer: '', email: '', payment: 'Pending',
  total: '', delivery: 'N/A', items: 1, fulfillment: 'Unfulfilled', product: '',
}

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [activeTab, setActiveTab] = useState('All')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState([])
  const [view, setView] = useState('list') // 'list' | 'detail' | 'create'
  const [detailOrder, setDetailOrder] = useState(null)
  const [form, setForm] = useState(NEW_ORDER_EMPTY)
  const [deleteId, setDeleteId] = useState(null)
  const [sortField, setSortField] = useState('date')
  const [sortDir, setSortDir] = useState('desc')

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      const { data } = await axios.get(`${API_BASE}/orders`)
      if (data.success) {
        // Map backend orderId to id if needed, but we'll use orderId directly in JSX
        setOrders(data.orders.map(o => ({ ...o, id: o.orderId })))
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
    }
  }

  // Filtering
  const filtered = orders.filter(o => {
    const matchesTab =
      activeTab === 'All' ? true :
      activeTab === 'Unfulfilled' ? o.fulfillment === 'Unfulfilled' :
      activeTab === 'Unpaid' ? o.payment === 'Pending' :
      activeTab === 'Open' ? o.fulfillment === 'Unfulfilled' :
      activeTab === 'Closed' ? o.fulfillment === 'Fulfilled' : true
    const matchesSearch =
      o.customer.toLowerCase().includes(search.toLowerCase()) ||
      o.id.toLowerCase().includes(search.toLowerCase()) ||
      o.product.toLowerCase().includes(search.toLowerCase())
    return matchesTab && matchesSearch
  })

  // Stats
  const totalOrders = orders.length
  const fulfilled = orders.filter(o => o.fulfillment === 'Fulfilled').length
  const unfulfilled = orders.filter(o => o.fulfillment === 'Unfulfilled').length
  const returns = 0

  // Select all
  const allSelected = filtered.length > 0 && filtered.every(o => selected.includes(o.id))
  const toggleAll = () => allSelected ? setSelected([]) : setSelected(filtered.map(o => o.id))
  const toggleOne = (id) => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id])

  // Delete
  const doDelete = async () => {
    try {
      // If deleteId starts with #, find the _id
      const orderToDelete = orders.find(o => o.id === deleteId || o._id === deleteId)
      if (!orderToDelete) return

      const { data } = await axios.delete(`${API_BASE}/order/${orderToDelete._id}`)
      if (data.success) {
        setOrders(o => o.filter(x => x._id !== orderToDelete._id))
        setDeleteId(null)
        if (view === 'detail') setView('list')
      }
    } catch (error) {
      console.error('Error deleting order:', error)
    }
  }

  // Create order
  const openCreate = () => { setForm({ ...NEW_ORDER_EMPTY, id: `#${1000 + orders.length + 1}`, date: new Date().toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' }) }); setView('create') }
  const saveOrder = async () => {
    if (!form.customer || !form.total) return
    try {
      const orderData = {
        ...form,
        orderId: form.id,
        total: parseFloat(form.total),
        items: parseInt(form.items)
      }

      const { data } = await axios.post(`${API_BASE}/order/new`, orderData)
      if (data.success) {
        setOrders(o => [...o, { ...data.order, id: data.order.orderId }])
        setView('list')
      }
    } catch (error) {
      console.error('Error saving order:', error)
      alert('Error saving order. Check console for details.')
    }
  }

  // Sort
  const handleSort = (field) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortField(field); setSortDir('asc') }
  }

  const sorted = [...filtered].sort((a, b) => {
    let av = a[sortField], bv = b[sortField]
    if (typeof av === 'string') av = av.toLowerCase(), bv = bv.toLowerCase()
    if (av < bv) return sortDir === 'asc' ? -1 : 1
    if (av > bv) return sortDir === 'asc' ? 1 : -1
    return 0
  })

  // Export CSV
  const exportCSV = () => {
    const header = 'Order,Date,Customer,Email,Payment,Total,Delivery,Items,Fulfillment,Product'
    const rows = orders.map(o => `${o.id},${o.date},${o.customer},${o.email},${o.payment},$${o.total},${o.delivery},${o.items},${o.fulfillment},${o.product}`)
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'orders.csv'; a.click()
  }

  if (view === 'detail' && detailOrder) {
    return (
      <div className="orders-admin-page">
        <header className="page-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className="btn-back" onClick={() => setView('list')}>← Back</button>
            <div>
              <h1 className="page-title">ORDER {detailOrder.id}</h1>
              <p className="page-subtitle">{detailOrder.date} · {detailOrder.customer}</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn-outline-action" onClick={() => { setForm({ ...detailOrder }); setView('edit') }}>Edit Order</button>
            <button className="btn-danger-sm" onClick={() => setDeleteId(detailOrder.id)}>Delete</button>
          </div>
        </header>
        <div className="order-detail-grid">
          <div className="od-left">
            <div className="form-card">
              <h3 className="form-section-title">Order Summary</h3>
              <div className="od-row"><span className="od-lbl">Order ID</span><span className="od-val">{detailOrder.id}</span></div>
              <div className="od-row"><span className="od-lbl">Date</span><span className="od-val">{detailOrder.date}</span></div>
              <div className="od-row"><span className="od-lbl">Product</span><span className="od-val">{detailOrder.product}</span></div>
              <div className="od-row"><span className="od-lbl">Items</span><span className="od-val">{detailOrder.items} item{detailOrder.items > 1 ? 's' : ''}</span></div>
              <div className="od-row"><span className="od-lbl">Delivery</span><span className="od-val">{detailOrder.delivery}</span></div>
              <div className="od-row"><span className="od-lbl">Total</span><span className="od-val" style={{ color: '#fff', fontWeight: 700, fontSize: 18 }}>${parseFloat(detailOrder.total).toFixed(2)} AUD</span></div>
            </div>
            <div className="form-card">
              <h3 className="form-section-title">Status</h3>
              <div className="od-row">
                <span className="od-lbl">Payment</span>
                <span className={`order-badge ${detailOrder.payment === 'Success' ? 'badge-success' : 'badge-pending'}`}>● {detailOrder.payment}</span>
              </div>
              <div className="od-row">
                <span className="od-lbl">Fulfillment</span>
                <span className={`order-badge ${detailOrder.fulfillment === 'Fulfilled' ? 'badge-fulfilled' : 'badge-unfulfilled'}`}>● {detailOrder.fulfillment}</span>
              </div>
            </div>
          </div>
          <div className="od-right">
            <div className="form-card">
              <h3 className="form-section-title">Customer Information</h3>
              <div className="od-customer-avatar">{detailOrder.customer.split(' ').map(n => n[0]).join('')}</div>
              <div className="od-row" style={{ marginTop: 16 }}><span className="od-lbl">Name</span><span className="od-val">{detailOrder.customer}</span></div>
              <div className="od-row"><span className="od-lbl">Email</span><span className="od-val" style={{ color: '#e91e8c' }}>{detailOrder.email}</span></div>
            </div>
            <div className="form-card od-timeline">
              <h3 className="form-section-title">Order Timeline</h3>
              <div className="timeline-item done"><div className="tl-dot" /><div><div className="tl-label">Order Placed</div><div className="tl-date">{detailOrder.date}</div></div></div>
              <div className={`timeline-item ${detailOrder.payment === 'Success' ? 'done' : ''}`}><div className="tl-dot" /><div><div className="tl-label">Payment {detailOrder.payment === 'Success' ? 'Confirmed' : 'Pending'}</div><div className="tl-date">{detailOrder.payment === 'Success' ? detailOrder.date : 'Awaiting payment'}</div></div></div>
              <div className={`timeline-item ${detailOrder.fulfillment === 'Fulfilled' ? 'done' : ''}`}><div className="tl-dot" /><div><div className="tl-label">{detailOrder.fulfillment === 'Fulfilled' ? 'Fulfilled & Shipped' : 'Awaiting Fulfillment'}</div><div className="tl-date">{detailOrder.fulfillment === 'Fulfilled' ? detailOrder.date : 'Not yet shipped'}</div></div></div>
            </div>
          </div>
        </div>
        {deleteId && <DeleteModal onCancel={() => setDeleteId(null)} onConfirm={doDelete} />}
      </div>
    )
  }

  if (view === 'create' || view === 'edit') {
    return (
      <div className="orders-admin-page">
        <header className="page-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className="btn-back" onClick={() => setView('list')}>← Back</button>
            <div>
              <h1 className="page-title">{view === 'create' ? 'CREATE ORDER' : 'EDIT ORDER'}</h1>
              <p className="page-subtitle">{view === 'create' ? 'Add a new order manually.' : `Editing order ${form.id}`}</p>
            </div>
          </div>
          <button className="btn-primary" onClick={saveOrder}>Save Order</button>
        </header>
        <div className="prod-form-grid">
          <div className="form-col-main">
            <div className="form-card">
              <h3 className="form-section-title">Order Details</h3>
              <div className="form-group"><label>Order ID</label><input className="form-input" value={form.id} onChange={e => setForm(f => ({ ...f, id: e.target.value }))} /></div>
              <div className="form-group"><label>Date</label><input className="form-input" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} placeholder="11 Feb, 2024" /></div>
              <div className="form-group"><label>Product</label><input className="form-input" value={form.product} onChange={e => setForm(f => ({ ...f, product: e.target.value }))} placeholder="e.g. Lip Gloss" /></div>
              <div className="form-group"><label>Items Count</label><input className="form-input" type="number" min="1" value={form.items} onChange={e => setForm(f => ({ ...f, items: e.target.value }))} /></div>
              <div className="form-group"><label>Total (AUD) *</label><div className="input-prefix"><span>$</span><input className="form-input" type="number" step="0.01" value={form.total} onChange={e => setForm(f => ({ ...f, total: e.target.value }))} placeholder="25.00" /></div></div>
              <div className="form-group"><label>Delivery</label>
                <select className="form-select" value={form.delivery} onChange={e => setForm(f => ({ ...f, delivery: e.target.value }))}>
                  <option>N/A</option><option>Shipped</option><option>Delivered</option><option>Returned</option>
                </select>
              </div>
            </div>
          </div>
          <div className="form-col-side">
            <div className="form-card">
              <h3 className="form-section-title">Customer</h3>
              <div className="form-group"><label>Customer Name *</label><input className="form-input" value={form.customer} onChange={e => setForm(f => ({ ...f, customer: e.target.value }))} placeholder="Full name" /></div>
              <div className="form-group"><label>Email</label><input className="form-input" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="customer@email.com" /></div>
            </div>
            <div className="form-card">
              <h3 className="form-section-title">Status</h3>
              <div className="form-group"><label>Payment Status</label>
                <select className="form-select" value={form.payment} onChange={e => setForm(f => ({ ...f, payment: e.target.value }))}>
                  <option>Pending</option><option>Success</option>
                </select>
              </div>
              <div className="form-group"><label>Fulfillment Status</label>
                <select className="form-select" value={form.fulfillment} onChange={e => setForm(f => ({ ...f, fulfillment: e.target.value }))}>
                  <option>Unfulfilled</option><option>Fulfilled</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="orders-admin-page">
      {deleteId && <DeleteModal onCancel={() => setDeleteId(null)} onConfirm={doDelete} />}

      <header className="page-topbar">
        <div>
          <h1 className="page-title">ORDERS</h1>
          <p className="page-subtitle">Jan 1 – Mar 31, 2024</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button className="btn-outline-action" onClick={exportCSV}>↑ Export</button>
          <button className="btn-outline-action">More actions ▾</button>
          <button className="btn-primary" onClick={openCreate}>+ Create order</button>
        </div>
      </header>

      {/* Stats */}
      <div className="order-stats-row">
        <div className="ostat-card">
          <div className="ostat-lbl">Total Orders</div>
          <div className="ostat-num">{totalOrders}</div>
          <div className="ostat-trend up">▲ 25.2% last week</div>
        </div>
        <div className="ostat-card">
          <div className="ostat-lbl">Order items over time</div>
          <div className="ostat-num">{orders.reduce((s, o) => s + o.items, 0)}</div>
          <div className="ostat-trend up">▲ 18.2% last week</div>
        </div>
        <div className="ostat-card">
          <div className="ostat-lbl">Returns Orders</div>
          <div className="ostat-num">{returns}</div>
          <div className="ostat-trend down">▼ 1.2% last week</div>
        </div>
        <div className="ostat-card">
          <div className="ostat-lbl">Fulfilled orders over time</div>
          <div className="ostat-num">{fulfilled}</div>
          <div className="ostat-trend up">▲ 12.2% last week</div>
        </div>
      </div>

      {/* Tabs + Search */}
      <div className="orders-toolbar">
        <div className="order-tabs">
          {TABS.map(t => (
            <button key={t} className={`order-tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>{t}</button>
          ))}
          <button className="order-tab">+ Add</button>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div className="search-box" style={{ minWidth: 200 }}>
            <SearchIcon />
            <input value={search} onChange={e => setSearch(e.target.value)} type="text" placeholder="Search orders..." />
          </div>
          {selected.length > 0 && (
            <button className="btn-danger-sm" onClick={() => { setOrders(o => o.filter(x => !selected.includes(x.id))); setSelected([]) }}>
              Delete {selected.length} selected
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="product-table-card">
        <table className="prod-table orders-table-ext">
          <thead>
            <tr>
              <th style={{ width: 36 }}><input type="checkbox" checked={allSelected} onChange={toggleAll} className="order-checkbox" /></th>
              <th onClick={() => handleSort('id')} className="sortable">Order {sortField === 'id' ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}</th>
              <th onClick={() => handleSort('date')} className="sortable">Date {sortField === 'date' ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}</th>
              <th onClick={() => handleSort('customer')} className="sortable">Customer {sortField === 'customer' ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}</th>
              <th>Payment</th>
              <th onClick={() => handleSort('total')} className="sortable">Total {sortField === 'total' ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}</th>
              <th>Delivery</th>
              <th>Items</th>
              <th>Fulfillment</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map(o => (
              <tr key={o.id}>
                <td><input type="checkbox" checked={selected.includes(o.id)} onChange={() => toggleOne(o.id)} className="order-checkbox" /></td>
                <td><span className="order-id-link" onClick={() => { setDetailOrder(o); setView('detail') }}>{o.id}</span></td>
                <td style={{ color: '#8a8fa3' }}>{o.date}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div className="cust-avatar-sm">{o.customer.split(' ').map(n => n[0]).join('')}</div>
                    {o.customer}
                  </div>
                </td>
                <td><span className={`order-badge ${o.payment === 'Success' ? 'badge-success' : 'badge-pending'}`}>● {o.payment}</span></td>
                <td style={{ fontWeight: 700, color: '#fff' }}>${parseFloat(o.total).toFixed(2)}</td>
                <td style={{ color: '#8a8fa3' }}>{o.delivery}</td>
                <td style={{ color: '#8a8fa3' }}>{o.items} item{o.items > 1 ? 's' : ''}</td>
                <td><span className={`order-badge ${o.fulfillment === 'Fulfilled' ? 'badge-fulfilled' : 'badge-unfulfilled'}`}>● {o.fulfillment}</span></td>
                <td>
                  <div className="action-btns">
                    <button className="btn-icon-view" title="View" onClick={() => { setDetailOrder(o); setView('detail') }}><EyeIcon /></button>
                    <button className="btn-icon-edit" title="Edit" onClick={() => { setForm({ ...o }); setView('edit') }}><EditIcon /></button>
                    <button className="btn-icon-del" title="Delete" onClick={() => setDeleteId(o.id)}><TrashIcon /></button>
                  </div>
                </td>
              </tr>
            ))}
            {sorted.length === 0 && (
              <tr><td colSpan={10} style={{ textAlign: 'center', color: '#8a8fa3', padding: 48 }}>No orders found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        <span>{sorted.length} of {orders.length} orders</span>
        {selected.length > 0 && <span style={{ color: '#e91e8c' }}>{selected.length} selected</span>}
      </div>
    </div>
  )
}

function DeleteModal({ onCancel, onConfirm }) {
  return (
    <div className="modal-overlay">
      <div className="confirm-modal">
        <h3>Delete Order?</h3>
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
function EditIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 15, height: 15 }}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
}
function TrashIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 15, height: 15 }}><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" /></svg>
}
