/**
 * API Service Module
 * 
 * Central service for all API communication with the backend.
 * Handles:
 * - Storing and retrieving JWT tokens
 * - Making authenticated requests
 * - User authentication (register, login)
 * - Chat operations (send message, get conversation)
 * 
 * This file keeps all API logic in one place for easy debugging.
 */

import axios from 'axios'

// Base URL for all API requests
const API_BASE_URL = 'http://localhost:8000/api'

// Token storage keys
const ACCESS_TOKEN_KEY = 'access_token'
const REFRESH_TOKEN_KEY = 'refresh_token'

/**
 * Get stored access token from localStorage
 */
function getAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY)
}

/**
 * Get stored refresh token from localStorage
 */
function getRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_KEY)
}

/**
 * Save tokens to localStorage
 */
function saveTokens(accessToken, refreshToken) {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
}

/**
 * Clear tokens from localStorage (used on logout)
 */
function clearTokens() {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
}

/**
 * Get axios instance with JWT header
 * 
 * This creates a request with Authorization header if token exists.
 * Every authenticated API call should use this.
 */
function getAuthHeaders() {
  const token = getAccessToken()
  if (token) {
    return {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      }
    }
  }
  return {
    headers: {
      'Content-Type': 'application/json',
    }
  }
}

// ============================================
// AUTHENTICATION APIs
// ============================================

/**
 * Register a new user
 * 
 * POST /api/users/register/
 * Body: { username, password, password_confirm }
 * Returns: { user, access, refresh }
 */
export async function register(username, password, passwordConfirm) {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/users/register/`,
      {
        username,
        password,
        password_confirm: passwordConfirm,
      }
    )
    
    // Save tokens to localStorage
    const { access, refresh } = response.data
    saveTokens(access, refresh)
    
    return response.data
  } catch (error) {
    // Return error message for display
    if (error.response?.data) {
      throw error.response.data
    }
    throw { error: 'Registration failed' }
  }
}

/**
 * Login user
 * 
 * POST /api/users/login/
 * Body: { username, password }
 * Returns: { user, access, refresh }
 */
export async function login(username, password) {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/users/login/`,
      {
        username,
        password,
      }
    )
    
    // Save tokens to localStorage
    const { access, refresh } = response.data
    saveTokens(access, refresh)
    
    return response.data
  } catch (error) {
    if (error.response?.data) {
      throw error.response.data
    }
    throw { error: 'Login failed' }
  }
}

/**
 * Logout user
 * 
 * Simply removes stored tokens.
 * Backend doesn't require logout endpoint for JWT.
 */
export function logout() {
  clearTokens()
}

/**
 * Get current authenticated user info
 * 
 * GET /api/users/me/
 * Returns: { id, username }
 */
export async function getCurrentUser() {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/users/me/`,
      getAuthHeaders()
    )
    return response.data
  } catch (error) {
    // If 401, tokens are invalid
    if (error.response?.status === 401) {
      clearTokens()
    }
    throw error
  }
}

/**
 * Refresh access token using refresh token
 * 
 * POST /api/users/refresh/
 * Body: { refresh }
 * Returns: { access }
 */
export async function refreshAccessToken() {
  try {
    const refreshToken = getRefreshToken()
    if (!refreshToken) {
      throw new Error('No refresh token available')
    }
    
    const response = await axios.post(
      `${API_BASE_URL}/users/refresh/`,
      {
        refresh: refreshToken,
      }
    )
    
    // Save new access token
    const { access } = response.data
    localStorage.setItem(ACCESS_TOKEN_KEY, access)
    
    return response.data
  } catch (error) {
    // If refresh fails, clear all tokens
    clearTokens()
    throw error
  }
}

// ============================================
// CHAT APIs
// ============================================

/**
 * Send a new message to the group chat
 * 
 * POST /api/chat/send-message/
 * Body: { message }
 * Returns: { id, sender, message, timestamp }
 */
export async function sendMessage(message) {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/chat/send-message/`,
      {
        message,
      },
      getAuthHeaders()
    )
    return response.data
  } catch (error) {
    if (error.response?.status === 401) {
      clearTokens()
    }
    throw error.response?.data || error
  }
}

/**
 * Get all messages from the group chat
 * 
 * GET /api/chat/messages/
 * Returns: Array of messages [{ id, sender, message, timestamp }, ...]
 */
export async function getMessages() {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/chat/messages/`,
      getAuthHeaders()
    )
    return response.data
  } catch (error) {
    if (error.response?.status === 401) {
      clearTokens()
    }
    throw error.response?.data || error
  }
}
