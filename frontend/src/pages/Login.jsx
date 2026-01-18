/**
 * Login.jsx
 * 
 * Login page component.
 * 
 * Features:
 * - Input validation
 * - Error handling and display
 * - Loading state during submission
 * - Link to register page
 * - API integration
 */

import React, { useState } from 'react'
import { login } from '../services/api'
import './Login.css'

function Login({ onLoginSuccess, onSwitchToRegister }) {
  // State for form inputs
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  
  // State for form control
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  /**
   * Handle form submission
   * 
   * Steps:
   * 1. Prevent default form behavior
   * 2. Clear previous errors
   * 3. Validate inputs
   * 4. Call login API
   * 5. Handle response or errors
   * 6. Notify parent component on success
   */
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // Simple validation
    if (!username.trim()) {
      setError('Username is required')
      return
    }
    if (!password) {
      setError('Password is required')
      return
    }

    setLoading(true)

    try {
      // Call login API
      const response = await login(username, password)
      
      // Notify parent component of successful login
      onLoginSuccess(response.user)
    } catch (err) {
      // Handle errors from API
      if (err.error) {
        setError(err.error)
      } else if (err.username) {
        setError(err.username[0])
      } else if (err.password) {
        setError(err.password[0])
      } else {
        setError('Login failed. Please try again.')
      }
      
      // Clear password on error for security
      setPassword('')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <h1>Chat App</h1>

        {/* Display error message if exists */}
        {error && <div className="error-message">{error}</div>}

        {/* Login form */}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              disabled={loading}
              autoComplete="username"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              disabled={loading}
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            className={`login-button ${loading ? 'loading' : ''}`}
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        {/* Link to register page */}
        <div className="login-link">
          Don't have an account?{' '}
          <a onClick={onSwitchToRegister} style={{ cursor: 'pointer' }}>
            Register here
          </a>
        </div>
      </div>
    </div>
  )
}

export default Login
