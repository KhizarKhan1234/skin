import { useState, useEffect } from 'react'
import Sidebar from '../Components/Admin/Sidebar'
import Overview from '../Components/Admin/Overview'
import Products from '../Components/Admin/Products'
import Orders from '../Components/Admin/Orders'
import Customers from '../Components/Admin/Customers'
import Wallet from '../Components/Admin/Wallet'
import Settings from '../Components/Admin/Settings'
import Banners from '../Components/Admin/Banners'
import Messages from '../Components/Admin/Messages'
import Categories from '../Components/Admin/Categories'
import '../Components/Admin/admin.css'

export default function AdminPanel() {
  const [activePage, setActivePage] = useState('overview')
  const [theme, setTheme] = useState(() => localStorage.getItem('adminTheme') || 'dark')

  useEffect(() => {
    localStorage.setItem('adminTheme', theme)
  }, [theme])

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark')

  const renderPage = () => {
    switch (activePage) {
      case 'overview':   return <Overview />
      case 'products':   return <Products />
      case 'orders':     return <Orders />
      case 'customers':  return <Customers />
      case 'wallet':     return <Wallet />
      case 'settings':   return <Settings />
      case 'banners':    return <Banners />
      case 'messages':   return <Messages />
      case 'categories': return <Categories />
      default:           return <Overview />
    }
  }

  return (
    <div className={`admin-layout ${theme === 'light' ? 'light-mode' : ''}`}>
      <Sidebar activePage={activePage} setActivePage={setActivePage} theme={theme} toggleTheme={toggleTheme} />
      <main className="admin-main">
        {renderPage()}
      </main>
    </div>
  )
}
