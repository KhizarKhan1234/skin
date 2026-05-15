import React, { useState, useEffect } from 'react'
import axios from 'axios'

const API_BASE = 'http://localhost:5000/api/v1'

export default function Overview() {
  const [orders, setOrders] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [ordersRes, productsRes] = await Promise.all([
        axios.get(`${API_BASE}/orders`),
        axios.get(`${API_BASE}/products`)
      ])
      if (ordersRes.data.success) setOrders(ordersRes.data.orders)
      if (productsRes.data.success) setProducts(productsRes.data.products)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  // Calculate dynamic stats
  const totalRevenue = orders.reduce((sum, o) => sum + (parseFloat(o.total) || 0), 0)
  const totalOrders = orders.length
  const totalProducts = products.length
  const completedOrders = orders.filter(o =>
    o.fulfillment?.toLowerCase() === 'fulfilled' || o.payment?.toLowerCase() === 'paid'
  ).length
  const netProfit = totalRevenue * 0.35 // ~35% profit margin estimate

  const formatCurrency = (num) => {
    if (num >= 1000000) return `$${(num / 1000000).toFixed(1)}M`
    if (num >= 1000) return `$${(num / 1000).toFixed(1)}K`
    return `$${num.toFixed(2)}`
  }

  const formatNumber = (num) => {
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
    return num.toLocaleString()
  }

  // Monthly revenue data for chart
  const getMonthlyRevenue = () => {
    const monthly = Array(12).fill(0)
    orders.forEach(o => {
      const date = new Date(o.createdAt || o.date)
      if (!isNaN(date.getTime())) {
        const month = date.getMonth()
        monthly[month] += parseFloat(o.total) || 0
      }
    })
    return monthly
  }

  // Top selling products from orders
  const getTopProducts = () => {
    const productCount = {}
    orders.forEach(o => {
      if (o.product) {
        const name = o.product.toUpperCase()
        productCount[name] = (productCount[name] || 0) + (o.items || 1)
      }
    })
    return Object.entries(productCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name, count], i) => ({ rank: i + 1, name, count }))
  }

  // Recent 5 orders
  const recentOrders = [...orders].slice(0, 5)
  const topProducts = getTopProducts()

  return (
    <div className="overview-page">
      <header className="page-topbar">
        <div>
          <h1 className="page-title">OVERVIEW</h1>
          <p className="page-subtitle">Welcome back! Here's what happening today.</p>
        </div>
        <div className="search-box">
          <SearchIcon />
          <input type="text" placeholder="Search..." />
        </div>
      </header>

      <section className="stat-cards">
        <StatCard 
          label="Total Revenue" 
          value={loading ? '...' : formatCurrency(totalRevenue)} 
          change={totalOrders > 0 ? `${totalOrders} orders` : 'No orders yet'} 
          icon={<RevenueIcon />} 
        />
        <StatCard 
          label="Total Orders" 
          value={loading ? '...' : formatNumber(totalOrders)} 
          change={`${completedOrders} completed`} 
          icon={<OrdersIcon />} 
        />
        <StatCard 
          label="Products" 
          value={loading ? '...' : formatNumber(totalProducts)} 
          change={`${products.filter(p => p.stock === 'In Stock').length} in stock`} 
          icon={<VisitsIcon />} 
        />
        <StatCard 
          label="Net Profit" 
          value={loading ? '...' : formatCurrency(netProfit)} 
          change="~35% margin" 
          icon={<ProfitIcon />} 
        />
      </section>

      <div className="analytics-row">
        <div className="chart-card">
          <div className="card-header">
            <h2 className="card-title">Revenue Analytics</h2>
            <select className="year-select">
              <option>This year</option>
            </select>
          </div>
          <div className="chart-wrapper">
            <RevenueChart monthlyData={getMonthlyRevenue()} />
          </div>
        </div>

        <div className="performers-card">
          <h2 className="card-title">Top Performers</h2>
          <p className="performers-subtitle">By units sold from orders.</p>
          <div className="performers-list">
            {topProducts.length > 0 ? topProducts.map(p => (
              <PerformerItem key={p.rank} rank={String(p.rank)} name={p.name} id="" sales={formatNumber(p.count)} />
            )) : (
              <p style={{ color: '#8a8fa3', fontSize: 13, textAlign: 'center', padding: 20 }}>No order data yet.</p>
            )}
          </div>
        </div>
      </div>

      <section className="orders-card">
        <h2 className="card-title">Recent Orders</h2>
        <table className="orders-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Product</th>
              <th>Date</th>
              <th>Customer</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {recentOrders.length > 0 ? recentOrders.map(o => (
              <OrderRow
                key={o._id}
                id={o.orderId}
                product={o.product}
                date={o.date || new Date(o.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                customer={o.customer}
                amount={`$${parseFloat(o.total).toFixed(2)}`}
                status={o.fulfillment || o.payment || 'Pending'}
              />
            )) : (
              <tr><td colSpan={6} style={{ textAlign: 'center', color: '#8a8fa3', padding: 40 }}>No orders yet.</td></tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  )
}

function StatCard({ label, value, change, icon }) {
  return (
    <div className="stat-card">
      <div className="stat-icon-wrap">{icon}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-change">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
          <polyline points="18 15 12 9 6 15" />
        </svg>
        {change}
      </div>
    </div>
  )
}

function PerformerItem({ rank, name, id, sales }) {
  return (
    <div className="performer-item">
      <div className="performer-info">
        <div className="performer-name">{name}</div>
        {id && <div className="performer-id">ID: {id}</div>}
      </div>
      <div className="performer-rank">{rank}</div>
      <div className="performer-sales">
        <div className="performer-count">{sales}</div>
        <div className="performer-sold">SOLD</div>
      </div>
    </div>
  )
}

function OrderRow({ id, product, date, customer, amount, status }) {
  return (
    <tr>
      <td>{id}</td>
      <td>{product}</td>
      <td>{date}</td>
      <td>{customer}</td>
      <td>{amount}</td>
      <td>
        <span className={`status-badge ${status.toLowerCase()}`}>
          {status}
        </span>
      </td>
    </tr>
  )
}

function RevenueChart({ monthlyData = [] }) {
  const maxVal = Math.max(...monthlyData, 1)
  const chartH = 230
  const chartW = 740
  const padL = 50
  const padT = 20

  // Scale data points to chart area
  const points = monthlyData.map((val, i) => ({
    x: padL + (i * (chartW / 11)),
    y: padT + chartH - (val / maxVal) * chartH
  }))

  // Build smooth path
  const buildPath = () => {
    if (points.length === 0) return ''
    let d = `M ${points[0].x} ${points[0].y}`
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1]
      const curr = points[i]
      const cpx = (prev.x + curr.x) / 2
      d += ` C ${cpx} ${prev.y}, ${cpx} ${curr.y}, ${curr.x} ${curr.y}`
    }
    return d
  }

  const linePath = buildPath()
  const areaPath = linePath + ` V ${padT + chartH} H ${points[0]?.x || padL} Z`

  // Y-axis labels
  const yLabels = [0, 1, 2, 3, 4, 5].map(i => Math.round(maxVal - (maxVal / 5) * i))

  return (
    <svg viewBox="0 0 800 300" className="chart-svg">
      <defs>
        <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#00c896" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#00c896" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Grid lines */}
      {[0, 1, 2, 3, 4, 5].map(i => (
        <line key={i} x1={padL} y1={padT + (i * chartH / 5)} x2={padL + chartW} y2={padT + (i * chartH / 5)} stroke="#252830" strokeWidth="1" strokeDasharray="4" />
      ))}
      
      {/* Area fill */}
      {points.length > 0 && (
        <path d={areaPath} fill="url(#gradient)" />
      )}
      
      {/* Line */}
      {points.length > 0 && (
        <path d={linePath} stroke="#00c896" strokeWidth="3" fill="none" />
      )}
      
      {/* Data points */}
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="4" fill="#00c896" stroke="#1a1d24" strokeWidth="2" />
      ))}

      {/* X Labels */}
      {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month, i) => (
        <text key={month} x={padL + i * (chartW / 11)} y="285" fill="#8a8fa3" fontSize="10" textAnchor="middle">{month}</text>
      ))}
      
      {/* Y Labels */}
      {yLabels.map((val, i) => (
        <text key={i} x="25" y={padT + (i * chartH / 5) + 4} fill="#8a8fa3" fontSize="10" textAnchor="middle">${val}</text>
      ))}
    </svg>
  )
}

/* --- Icons --- */
function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  )
}

function RevenueIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  )
}

function VisitsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function ProfitIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  )
}

function OrdersIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
      <path d="M3 6h18" />
    </svg>
  )
}
