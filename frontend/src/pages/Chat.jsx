/**
 * Chat.jsx
 * 
 * Group chat page component with real-time messaging via polling.
 * 
 * Features:
 * - Shared group chat (all users see the same messages)
 * - Send messages that appear for all users
 * - Automatically fetch new messages (polling every 2 seconds)
 * - Display messages with sender name and timestamps
 * - Logout functionality
 * - Loading and error states
 * - Auto-scroll to latest messages
 */

import React, { useState, useEffect, useRef } from 'react'
import { getMessages, sendMessage, logout as apiLogout } from '../services/api'
import './Chat.css'

function Chat({ currentUser, onLogout }) {
  // State for messages
  const [messages, setMessages] = useState([])
  
  // State for new message input
  const [newMessage, setNewMessage] = useState('')
  
  // State for loading and errors
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  
  // Ref to auto-scroll to latest message
  const messagesEndRef = useRef(null)
  
  // Ref to interval for polling
  const pollingIntervalRef = useRef(null)

  /**
   * Scroll to the bottom of messages when they change
   * This ensures the latest message is always visible
   */
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  /**
   * Fetch all group chat messages from backend
   * Called on mount and during polling
   */
  const loadMessages = async () => {
    try {
      const allMessages = await getMessages()
      setMessages(allMessages)
      setError('')
    } catch (err) {
      console.error('Error loading messages:', err)
      // Don't show error for polling failures to avoid spam
      if (!pollingIntervalRef.current) {
        setError('Failed to load messages')
      }
    }
  }

  /**
   * Set up polling to fetch messages every 2 seconds
   * Called once on component mount
   */
  useEffect(() => {
    const initializeChat = async () => {
      try {
        setLoading(true)
        await loadMessages()
      } catch (err) {
        setError('Failed to load messages')
        console.error('Error initializing chat:', err)
      } finally {
        setLoading(false)
      }
    }

    // Initialize chat on mount
    initializeChat()

    // Set up polling interval (every 2 seconds)
    pollingIntervalRef.current = setInterval(() => {
      loadMessages()
    }, 2000)

    // Cleanup: clear interval when component unmounts
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
        pollingIntervalRef.current = null
      }
    }
  }, [])

  /**
   * Handle sending a new message
   * 
   * Steps:
   * 1. Validate message is not empty
   * 2. Send to backend via API
   * 3. Clear input field
   * 4. Refresh messages to show new message
   * 5. Handle errors
   */
  const handleSendMessage = async (e) => {
    e.preventDefault()

    if (!newMessage.trim()) {
      return
    }

    setSending(true)
    setError('')

    try {
      // Send message to API
      await sendMessage(newMessage)
      
      // Clear input
      setNewMessage('')
      
      // Refresh messages to show new message
      await loadMessages()
    } catch (err) {
      setError('Failed to send message')
      console.error('Error sending message:', err)
    } finally {
      setSending(false)
    }
  }

  /**
   * Handle logout
   * Clear tokens and notify parent component
   */
  const handleLogout = () => {
    apiLogout()
    onLogout()
  }

  /**
   * Format timestamp for display
   * Shows time in HH:MM format
   */
  const formatTime = (timestamp) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })
  }

  if (loading) {
    return (
      <div className="chat-container">
        <div style={{ padding: '20px' }}>Loading chat...</div>
      </div>
    )
  }

  return (
    <div className="chat-container">
      {/* Main Chat Area (full width, no sidebar) */}
      <div className="chat-main">
        {/* Header */}
        <div className="chat-header">
          <h2>Group Chat</h2>
          <button className="logout-button" onClick={handleLogout}>
            Logout ({currentUser.username})
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div style={{
            background: '#fee',
            color: '#c33',
            padding: '12px',
            borderLeft: '4px solid #c33',
            margin: '10px',
            borderRadius: '4px'
          }}>
            {error}
          </div>
        )}

        {/* Messages Area */}
        <div className="chat-area">
          {messages.length === 0 ? (
            <div className="chat-welcome">
              No messages yet. Be the first to say something!
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`message ${msg.sender.id === currentUser.id ? 'sent' : 'received'}`}
              >
                <div>
                  <div className="message-sender-name">
                    {msg.sender.id === currentUser.id ? 'You' : msg.sender.username}
                  </div>
                  <div className="message-bubble">
                    {msg.message}
                  </div>
                  <div className="message-time">
                    {formatTime(msg.timestamp)}
                  </div>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <form className="input-area" onSubmit={handleSendMessage}>
          <textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            rows={1}
            disabled={sending}
            onKeyDown={(e) => {
              // Send message on Ctrl+Enter
              if (e.key === 'Enter' && e.ctrlKey) {
                handleSendMessage(e)
              }
            }}
            style={{ minHeight: '40px' }}
          />
          <button
            type="submit"
            className="send-button"
            disabled={sending || !newMessage.trim()}
          >
            {sending ? 'Sending...' : 'Send'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default Chat
