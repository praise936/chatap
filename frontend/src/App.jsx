/**
 * App.jsx
 * 
 * Main application component.
 * 
 * Handles:
 * - Route management (Login -> Register -> Chat)
 * - Authentication state
 * - Token management
 * - User session
 */

import React, { useState, useEffect } from 'react'
import { getCurrentUser } from './services/api'
import Login from './pages/Login'
import Register from './pages/Register'
import Chat from './pages/Chat'
import './App.css'

function App() {
  // State for authentication
  const [page, setPage] = useState('login') // 'login', 'register', 'chat'
  const [currentUser, setCurrentUser] = useState(null)
  const [loading, setLoading] = useState(true)

  /**
   * Check if user is already logged in on app startup
   * 
   * This runs once when the app loads.
   * If JWT token exists in localStorage, fetch current user.
   */
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const user = await getCurrentUser()
        // User is authenticated
        setCurrentUser(user)
        setPage('chat')
      } catch (err) {
        // User is not authenticated
        setCurrentUser(null)
        setPage('login')
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [])

  /**
   * Handle successful login
   */
  const handleLoginSuccess = (user) => {
    setCurrentUser(user)
    setPage('chat')
  }

  /**
   * Handle successful registration
   */
  const handleRegisterSuccess = (user) => {
    setCurrentUser(user)
    setPage('chat')
  }

  /**
   * Handle logout
   */
  const handleLogout = () => {
    setCurrentUser(null)
    setPage('login')
  }

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontFamily: 'sans-serif',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div style={{ color: 'white', fontSize: '18px' }}>
          Loading...
        </div>
      </div>
    )
  }

  return (
    <>
      {page === 'login' && (
        <Login
          onLoginSuccess={handleLoginSuccess}
          onSwitchToRegister={() => setPage('register')}
        />
      )}
      {page === 'register' && (
        <Register
          onRegisterSuccess={handleRegisterSuccess}
          onSwitchToLogin={() => setPage('login')}
        />
      )}
      {page === 'chat' && currentUser && (
        <Chat
          currentUser={currentUser}
          onLogout={handleLogout}
        />
      )}
    </>
  )
}

export default App
