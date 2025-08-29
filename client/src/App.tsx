// src/App.tsx
import { Outlet, Link, useNavigate } from 'react-router-dom'
import React, { useEffect, useState, useCallback } from 'react'
import './styles/layout.css'
import { toast } from 'react-toastify'

export default function App() {
  const [user, setUser] = useState<any>(null)
  const [cartCount, setCartCount] = useState(0)
  const nav = useNavigate()

  const loadUser = useCallback(() => {
    try {
      const stored = localStorage.getItem('user')
      if (stored && stored !== 'undefined' && stored !== 'null') setUser(JSON.parse(stored))
      else setUser(null)
    } catch {
      localStorage.removeItem('user')
      setUser(null)
    }
  }, [])

  const loadCart = useCallback(() => {
    try {
      const storedCart = JSON.parse(localStorage.getItem('cart') || '[]')
      setCartCount(storedCart.length)
    } catch {
      setCartCount(0)
    }
  }, [])

  useEffect(() => {
    loadUser()
    loadCart()
  }, [loadUser, loadCart])

  useEffect(() => {
    const listener = () => {
      loadUser()
      loadCart()
    }
    window.addEventListener('storage', listener)
    return () => window.removeEventListener('storage', listener)
  }, [loadUser, loadCart])

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    nav('/login')
    window.dispatchEvent(new Event('storage'))
    toast.success('Logged out successfully!')
  }

  return (
    <div className="layout">
      <header className="nav">
        <div className="nav-inner">
          <div className="nav-left">
            <Link to="/" className="brand">Delicious Bites</Link>
            <nav className="links">
              <Link to="/">Home</Link>
              <Link to="/menu">Menu</Link>
            </nav>
          </div>

          <div className="nav-right">
            {user ? (
              <div className="user-box">
                <Link to="/profile" className="profile-btn">Profile</Link>
                <Link to="/cart" className="cart-btn">
                  🛒 Cart
                  <span className="badge">{cartCount}</span>
                </Link>
                <button className="btn logout-btn" onClick={logout}>Logout</button>
              </div>
            ) : (
              <div className="auth-links">
                <Link to="/login" className="btn ghost">Login</Link>
                <Link to="/register" className="btn">Register</Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="content">
        <Outlet />
      </main>

      <footer className="footer">
        © {new Date().getFullYear()} Delicious Bites
      </footer>
    </div>
  )
}
