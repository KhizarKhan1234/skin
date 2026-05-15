import React, { useState, useEffect } from 'react'
import axios from 'axios'

const API_BASE = 'http://localhost:5000/api/v1'

const TABS = ['All', 'Income', 'Expenses', 'Pending']
const METHODS = ['Stripe', 'PayPal', 'Apple Pay', 'G Pay', 'Bank']
const PAYMENT_METHODS_MAP = {
  'paid': 'Stripe',
  'pending': 'Stripe',
  'cod': 'Bank',
}

const PAYOUT_EMPTY = { amount: '', method: 'Bank', note: '' }

export default function Wallet() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('All')
  const [search, setSearch] = useState('')
  const [showPayout, setShowPayout] = useState(false)
  const [payoutForm, setPayoutForm] = useState(PAYOUT_EMPTY)
  const [view, setView] = useState('list') // 'list' | 'detail'
  const [selectedTx, setSelectedTx] = useState(null)

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      const { data } = await axios.get(`${API_BASE}/orders`)
      if (data.success && data.orders) {
        // Convert orders to wallet transactions
        const orderTransactions = data.orders.map((order, index) => {
          const paymentStatus = (order.payment || '').toLowerCase()
          const fulfillment = (order.fulfillment || '').toLowerCase()
          
          // Determine transaction status
          let status = 'Pending'
          if (paymentStatus === 'paid' || fulfillment === 'fulfilled') {
            status = 'Completed'
          }

          // Determine payment method
          let method = 'Stripe'
          if (order.delivery && order.delivery.toLowerCase().includes('cod')) {
            method = 'Bank'
          } else if (PAYMENT_METHODS_MAP[paymentStatus]) {
            method = PAYMENT_METHODS_MAP[paymentStatus]
          }

          // Format date
          let dateStr = order.date
          if (!dateStr && order.createdAt) {
            dateStr = new Date(order.createdAt).toLocaleDateString('en-GB', { 
              day: '2-digit', month: 'short', year: 'numeric' 
            })
          }

          return {
            id: order.orderId || `TXN-${String(index + 1).padStart(3, '0')}`,
            type: 'credit',
            label: `Order ${order.orderId || '#' + (index + 1)} Payment`,
            amount: parseFloat(order.total) || 0,
            date: dateStr || 'N/A',
            method: method,
            status: status,
            customer: order.customer || 'Unknown',
            _orderId: order._id,
          }
        })

        setTransactions(orderTransactions)
      }
    } catch (error) {
      console.error('Error fetching orders for wallet:', error)
    } finally {
      setLoading(false)
    }
  }

  // Calculations
  const totalIncome = transactions.filter(t => t.type === 'credit' && t.status === 'Completed').reduce((s, t) => s + t.amount, 0)
  const totalExpenses = transactions.filter(t => t.type === 'debit' && t.status === 'Completed').reduce((s, t) => s + t.amount, 0)
  const balance = totalIncome - totalExpenses
  const pendingAmount = transactions.filter(t => t.status === 'Pending').reduce((s, t) => s + t.amount, 0)
  const pendingCount = transactions.filter(t => t.status === 'Pending').length

  // Monthly data for mini chart (last 6 months)
  const getMonthlyData = () => {
    const now = new Date()
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const months = []
    
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthIdx = d.getMonth()
      const year = d.getFullYear()

      const monthTotal = transactions
        .filter(t => t.type === 'credit')
        .filter(t => {
          const txDate = parseTransactionDate(t.date)
          return txDate && txDate.getMonth() === monthIdx && txDate.getFullYear() === year
        })
        .reduce((sum, t) => sum + t.amount, 0)

      months.push({ month: monthNames[monthIdx], value: monthTotal })
    }
    return months
  }

  const parseTransactionDate = (dateStr) => {
    if (!dateStr || dateStr === 'N/A') return null
    const d = new Date(dateStr)
    return isNaN(d.getTime()) ? null : d
  }

  const monthlyData = getMonthlyData()
  const maxMonthlyValue = Math.max(...monthlyData.map(m => m.value), 1)

  // Payment method breakdown
  const getMethodBreakdown = () => {
    return METHODS.map(m => {
      const methodTxs = transactions.filter(t => t.method === m)
      return {
        method: m,
        count: methodTxs.length,
        total: methodTxs.reduce((s, t) => s + t.amount, 0)
      }
    }).filter(m => m.count > 0)
  }

  // Filtering
  const filtered = transactions.filter(t => {
    const matchTab =
      activeTab === 'All' ? true :
      activeTab === 'Income' ? t.type === 'credit' :
      activeTab === 'Expenses' ? t.type === 'debit' :
      activeTab === 'Pending' ? t.status === 'Pending' : true
    const matchSearch =
      t.label.toLowerCase().includes(search.toLowerCase()) ||
      t.id.toLowerCase().includes(search.toLowerCase()) ||
      t.customer.toLowerCase().includes(search.toLowerCase())
    return matchTab && matchSearch
  })

  // Request payout
  const submitPayout = () => {
    if (!payoutForm.amount || parseFloat(payoutForm.amount) <= 0) return
    const newTx = {
      id: `TXN-${String(transactions.length + 1).padStart(3, '0')}`,
      type: 'debit',
      label: `Payout to ${payoutForm.method}${payoutForm.note ? ' – ' + payoutForm.note : ''}`,
      amount: parseFloat(payoutForm.amount),
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      method: payoutForm.method,
      status: 'Pending',
      customer: '—',
    }
    setTransactions(ts => [newTx, ...ts])
    setPayoutForm(PAYOUT_EMPTY)
    setShowPayout(false)
  }

  // Export CSV
  const exportCSV = () => {
    const header = 'ID,Type,Label,Amount,Date,Method,Status,Customer'
    const rows = transactions.map(t => `${t.id},${t.type},${t.label},$${t.amount.toFixed(2)},${t.date},${t.method},${t.status},${t.customer}`)
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'wallet_transactions.csv'; a.click()
  }

  if (view === 'detail' && selectedTx) {
    return (
      <div className="wallet-admin-page">
        <header className="page-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className="btn-back" onClick={() => setView('list')}>← Back</button>
            <div>
              <h1 className="page-title">TRANSACTION DETAILS</h1>
              <p className="page-subtitle">{selectedTx.id}</p>
            </div>
          </div>
        </header>
        <div className="wallet-detail-grid">
          <div className="form-card">
            <h3 className="form-section-title">Transaction Summary</h3>
            <div className="w-detail-amount">
              <span className={selectedTx.type === 'credit' ? 'w-credit' : 'w-debit'}>
                {selectedTx.type === 'credit' ? '+' : '−'}${selectedTx.amount.toFixed(2)}
              </span>
              <span className={`order-badge ${selectedTx.status === 'Completed' ? 'badge-fulfilled' : 'badge-pending'}`}>● {selectedTx.status}</span>
            </div>
            <div className="od-row"><span className="od-lbl">Transaction ID</span><span className="od-val" style={{ fontFamily: 'monospace' }}>{selectedTx.id}</span></div>
            <div className="od-row"><span className="od-lbl">Description</span><span className="od-val">{selectedTx.label}</span></div>
            <div className="od-row"><span className="od-lbl">Type</span><span className="od-val"><span className={`order-badge ${selectedTx.type === 'credit' ? 'badge-fulfilled' : 'badge-unfulfilled'}`}>{selectedTx.type === 'credit' ? '↓ Income' : '↑ Expense'}</span></span></div>
            <div className="od-row"><span className="od-lbl">Date</span><span className="od-val">{selectedTx.date}</span></div>
            <div className="od-row"><span className="od-lbl">Payment Method</span><span className="od-val"><span className="w-method-badge">{selectedTx.method}</span></span></div>
            <div className="od-row"><span className="od-lbl">Customer</span><span className="od-val">{selectedTx.customer}</span></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="wallet-admin-page">
      {/* Payout Modal */}
      {showPayout && (
        <div className="modal-overlay">
          <div className="confirm-modal" style={{ minWidth: 400, textAlign: 'left' }}>
            <h3 style={{ marginBottom: 20 }}>Request Payout</h3>
            <div className="form-group">
              <label>Amount (AUD)</label>
              <div className="input-prefix"><span>$</span><input className="form-input" type="number" step="0.01" value={payoutForm.amount} onChange={e => setPayoutForm(f => ({ ...f, amount: e.target.value }))} placeholder="0.00" /></div>
            </div>
            <div className="form-group">
              <label>Payout Method</label>
              <select className="form-select" value={payoutForm.method} onChange={e => setPayoutForm(f => ({ ...f, method: e.target.value }))}>
                <option>Bank</option>
                <option>PayPal</option>
                <option>Stripe</option>
              </select>
            </div>
            <div className="form-group">
              <label>Note (optional)</label>
              <input className="form-input" value={payoutForm.note} onChange={e => setPayoutForm(f => ({ ...f, note: e.target.value }))} placeholder="Monthly payout..." />
            </div>
            <div className="w-available-info">
              Available balance: <strong>${balance.toFixed(2)} AUD</strong>
            </div>
            <div className="confirm-actions" style={{ marginTop: 20 }}>
              <button className="btn-cancel" onClick={() => setShowPayout(false)}>Cancel</button>
              <button className="btn-primary" onClick={submitPayout}>Request Payout</button>
            </div>
          </div>
        </div>
      )}

      <header className="page-topbar">
        <div>
          <h1 className="page-title">WALLET</h1>
          <p className="page-subtitle">Your earnings, payouts and transaction history.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn-outline-action" onClick={exportCSV}>↑ Export</button>
          <button className="btn-primary" onClick={() => setShowPayout(true)}>💳 Request Payout</button>
        </div>
      </header>

      {/* Balance Cards */}
      <div className="wallet-cards-row">
        <div className="wcard wcard-balance">
          <div className="wcard-icon"><WalletBigIcon /></div>
          <div>
            <div className="wcard-lbl">Available Balance</div>
            <div className="wcard-big">{loading ? '...' : `$${balance.toFixed(2)}`}</div>
            <div className="wcard-sub">AUD</div>
          </div>
        </div>
        <div className="wcard">
          <div className="wcard-icon-sm income-icon">↓</div>
          <div>
            <div className="wcard-lbl">Total Income</div>
            <div className="wcard-num">{loading ? '...' : `$${totalIncome.toFixed(2)}`}</div>
          </div>
          <div className="wcard-trend up">▲ {transactions.length > 0 ? `${transactions.filter(t => t.type === 'credit').length} orders` : '0'}</div>
        </div>
        <div className="wcard">
          <div className="wcard-icon-sm expense-icon">↑</div>
          <div>
            <div className="wcard-lbl">Total Expenses</div>
            <div className="wcard-num">{loading ? '...' : `$${totalExpenses.toFixed(2)}`}</div>
          </div>
          <div className="wcard-trend down">{transactions.filter(t => t.type === 'debit').length} payouts</div>
        </div>
        <div className="wcard">
          <div className="wcard-icon-sm pending-icon">◷</div>
          <div>
            <div className="wcard-lbl">Pending</div>
            <div className="wcard-num">{loading ? '...' : `$${pendingAmount.toFixed(2)}`}</div>
          </div>
          <div className="wcard-trend warn">{pendingCount} txn</div>
        </div>
      </div>

      {/* Revenue Chart + Payment Methods */}
      <div className="wallet-mid-row">
        <div className="form-card">
          <h3 className="form-section-title">Monthly Revenue</h3>
          <div className="w-mini-chart">
            {monthlyData.map((m, i) => (
              <div key={i} className="w-bar-col">
                <div className="w-bar-wrap">
                  <div className="w-bar" style={{ height: `${(m.value / maxMonthlyValue) * 100}%` }} />
                </div>
                <div className="w-bar-label">{m.month}</div>
                <div className="w-bar-val">${m.value.toFixed(0)}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="form-card">
          <h3 className="form-section-title">Payment Methods</h3>
          <div className="w-methods-list">
            {getMethodBreakdown().length > 0 ? getMethodBreakdown().map(m => (
              <div key={m.method} className="w-method-row">
                <span className="w-method-badge">{m.method}</span>
                <div className="w-method-info">
                  <span className="w-method-count">{m.count} transactions</span>
                  <span className="w-method-total">${m.total.toFixed(2)}</span>
                </div>
              </div>
            )) : (
              <p style={{ color: 'var(--text-muted)', fontSize: 13, padding: 20, textAlign: 'center' }}>No transaction data yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Tabs + Search */}
      <div className="orders-toolbar" style={{ marginTop: 24 }}>
        <div className="order-tabs">
          {TABS.map(t => (
            <button key={t} className={`order-tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>{t}</button>
          ))}
        </div>
        <div className="search-box" style={{ minWidth: 220 }}>
          <SearchIcon />
          <input value={search} onChange={e => setSearch(e.target.value)} type="text" placeholder="Search transactions..." />
        </div>
      </div>

      {/* Transactions Table */}
      <div className="product-table-card">
        <table className="prod-table">
          <thead>
            <tr>
              <th>Transaction</th>
              <th>Description</th>
              <th>Customer</th>
              <th>Method</th>
              <th>Date</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="empty-state">Loading transactions...</td></tr>
            ) : filtered.map(t => (
              <tr key={t.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div className={`tx-type-icon ${t.type}`}>{t.type === 'credit' ? '↓' : '↑'}</div>
                    <span style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--text-muted)' }}>{t.id}</span>
                  </div>
                </td>
                <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{t.label}</td>
                <td>{t.customer}</td>
                <td><span className="w-method-badge">{t.method}</span></td>
                <td style={{ color: 'var(--text-muted)' }}>{t.date}</td>
                <td>
                  <span className={t.type === 'credit' ? 'w-credit' : 'w-debit'}>
                    {t.type === 'credit' ? '+' : '−'}${t.amount.toFixed(2)}
                  </span>
                </td>
                <td><span className={`order-badge ${t.status === 'Completed' ? 'badge-fulfilled' : 'badge-pending'}`}>● {t.status}</span></td>
                <td>
                  <button className="btn-icon-view" title="View" onClick={() => { setSelectedTx(t); setView('detail') }}><EyeIcon /></button>
                </td>
              </tr>
            ))}
            {!loading && filtered.length === 0 && (
              <tr><td colSpan={8} className="empty-state">No transactions found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        <span>{filtered.length} of {transactions.length} transactions</span>
      </div>
    </div>
  )
}

/* Icons */
function SearchIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 15, height: 15 }}><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
}
function EyeIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 15, height: 15 }}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
}
function WalletBigIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ width: 40, height: 40 }}>
      <rect x="1" y="4" width="22" height="16" rx="3" ry="3" />
      <line x1="1" y1="10" x2="23" y2="10" />
      <circle cx="18" cy="15" r="1.5" fill="currentColor" />
    </svg>
  )
}
