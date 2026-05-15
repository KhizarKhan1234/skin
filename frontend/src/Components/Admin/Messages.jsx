import React, { useState, useEffect } from 'react'
import axios from 'axios'

const API_BASE = 'http://localhost:5000/api/v1'

export default function Messages() {
  const [messages, setMessages] = useState([])
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMessages()
  }, [])

  const fetchMessages = async () => {
    try {
      const { data } = await axios.get(`${API_BASE}/messages`)
      if (data.success) {
        setMessages(data.messages)
      }
    } catch (error) {
      console.error('Error fetching messages:', error)
    } finally {
      setLoading(false)
    }
  }

  const deleteMessage = async (id) => {
    if (!window.confirm('Delete this message?')) return
    try {
      const { data } = await axios.delete(`${API_BASE}/message/${id}`)
      if (data.success) {
        setMessages(prev => prev.filter(m => m._id !== id))
        if (selected?._id === id) setSelected(null)
      }
    } catch (error) {
      console.error('Error deleting message:', error)
    }
  }

  const markAsRead = async (id) => {
    try {
      const { data } = await axios.put(`${API_BASE}/message/${id}`, { status: 'Read' })
      if (data.success) {
        setMessages(prev => prev.map(m => m._id === id ? data.message : m))
      }
    } catch (error) {
      console.error('Error marking message as read:', error)
    }
  }

  return (
    <div className="messages-admin-page">
      <header className="page-topbar">
        <div>
          <h1 className="page-title">CUSTOMER MESSAGES</h1>
          <p className="page-subtitle">Manage inquiries from your contact form.</p>
        </div>
      </header>

      <div className="messages-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 20, height: 'calc(100vh - 200px)' }}>
        {/* List Side */}
        <div className="form-card" style={{ padding: 0, overflowY: 'auto' }}>
          {messages.map(m => (
            <div 
              key={m._id} 
              className={`message-item ${selected?._id === m._id ? 'active' : ''} ${m.status === 'Unread' ? 'unread' : ''}`}
              onClick={() => { setSelected(m); if (m.status === 'Unread') markAsRead(m._id) }}
              style={{ padding: 16, borderBottom: '1px solid var(--border)', cursor: 'pointer' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontWeight: 700, fontSize: 14 }}>{m.name}</span>
                <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>{new Date(m.createdAt).toLocaleDateString()} {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <div style={{ fontWeight: m.status === 'Unread' ? 600 : 400, fontSize: 13, marginBottom: 4 }}>{m.subject}</div>
              <div style={{ fontSize: 12, color: 'var(--text-dim)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {m.message}
              </div>
            </div>
          ))}
          {messages.length === 0 && !loading && (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-dim)' }}>No messages yet.</div>
          )}
        </div>

        {/* Detail Side */}
        <div className="form-card">
          {selected ? (
            <div className="message-detail">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
                <div>
                  <h2 style={{ fontSize: 24, marginBottom: 4 }}>{selected.subject}</h2>
                  <p style={{ color: 'var(--accent)', fontWeight: 500 }}>From: {selected.name} &lt;{selected.email}&gt;</p>
                </div>
                <button className="btn-danger-sm" onClick={() => deleteMessage(selected._id)}>Delete</button>
              </div>
              
              <div className="form-section-title">Message Content</div>
              <div style={{ background: 'rgba(0,0,0,0.02)', padding: 20, borderRadius: 8, lineHeight: 1.8, fontSize: 15 }}>
                {selected.message}
              </div>

              <div style={{ marginTop: 40 }}>
                <a href={`mailto:${selected.email}`} className="btn-primary" style={{ textDecoration: 'none', display: 'inline-block' }}>
                  Reply via Email
                </a>
              </div>
            </div>
          ) : (
            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-dim)' }}>
              Select a message to view details
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
