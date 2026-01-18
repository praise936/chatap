/**
 * Register.jsx
 * 
 * Registration page component.
 * 
 * Features:
 * - Username and password validation
 * - Password confirmation matching
 * - Password strength indication
 * - Error handling
 * - Loading state
 * - Link to login page
 */

import React, { useState } from 'react'
import { register } from '../services/api'
import './Register.css'

function Register({ onRegisterSuccess, onSwitchToLogin }) {
  // State for form inputs
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  
  // State for form control
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  /**
   * Validate form inputs before submission
   * 
   * Checks:
   * - Username is not empty
   * - Password is at least 8 characters
   * - Passwords match
   */
  const validateForm = () => {
    if (!username.trim()) {
      setError('Username is required')
      return false
    }
    if (username.length < 3) {
      setError('Username must be at least 3 characters')
      return false
    }
    if (!password) {
      setError('Password is required')
      return false
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return false
    }
    if (password !== passwordConfirm) {
      setError('Passwords do not match')
      return false
    }
    return true
  }

  /**
   * Handle form submission
   * 
   * Steps:
   * 1. Prevent default form behavior
   * 2. Clear previous errors
   * 3. Validate inputs
   * 4. Call register API
   * 5. Handle response or errors
   * 6. Notify parent component on success
   */
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // Validate form
    if (!validateForm()) {
      return
    }

    setLoading(true)

    try {
      // Call register API
      const response = await register(username, password, passwordConfirm)
      
      // Notify parent component of successful registration
      onRegisterSuccess(response.user)
    } catch (err) {
      // Handle errors from API
      if (err.username) {
        setError(err.username[0])
      } else if (err.password) {
        setError(err.password[0])
      } else if (err.error) {
        setError(err.error)
      } else {
        setError('Registration failed. Please try again.')
      }
      
      // Clear passwords on error
      setPassword('')
      setPasswordConfirm('')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="register-container">
      <div className="register-box">
        <h1>Create Account</h1>

        {/* Display error message if exists */}
        {error && <div className="error-message">{error}</div>}

        {/* Registration form */}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Choose a username"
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
              placeholder="At least 8 characters"
              disabled={loading}
              autoComplete="new-password"
            />
            <div className="password-hint">
              Minimum 8 characters
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password-confirm">Confirm Password</label>
            <input
              id="password-confirm"
              type="password"
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
              placeholder="Re-enter password"
              disabled={loading}
              autoComplete="new-password"
            />
          </div>

          <button
            type="submit"
            className={`register-button ${loading ? 'loading' : ''}`}
            disabled={loading}
          >
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>

        {/* Link to login page */}
        <div className="register-link">
          Already have an account?{' '}
          <a onClick={onSwitchToLogin} style={{ cursor: 'pointer' }}>
            Login here
          </a>
        </div>
      </div>
    </div>
  )
}

export default Register
