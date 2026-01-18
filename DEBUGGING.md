# Debugging Guide

A comprehensive guide for troubleshooting common issues in the chat application.

## Backend Issues

### 1. "ModuleNotFoundError: No module named 'django'"

**Symptom:** Trying to run `python manage.py` fails with module not found

**Causes:**
- Django not installed
- Virtual environment not activated
- Wrong Python version

**Solutions:**
```bash
# Activate virtual environment first
cd backend
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Verify Django installed
python -c "import django; print(django.VERSION)"
```

### 2. "django.core.exceptions.ImproperlyConfigured"

**Symptom:** Server won't start with configuration error

**Causes:**
- Missing app in INSTALLED_APPS
- Incorrect settings module path
- Missing database

**Solutions:**
```bash
# Check settings.py INSTALLED_APPS contains:
# - 'chat'
# - 'users'
# - 'rest_framework'
# - 'corsheaders'

# Verify settings module
echo %DJANGO_SETTINGS_MODULE%  # Windows
echo $DJANGO_SETTINGS_MODULE   # Mac/Linux

# Should output: config.settings

# Recreate database
rm db.sqlite3
python manage.py migrate
python manage.py runserver
```

### 3. "Port 8000 already in use"

**Symptom:** Can't start Django server, port 8000 occupied

**Solutions:**
```bash
# Find what's using port 8000
# Windows:
netstat -ano | findstr :8000

# Mac/Linux:
lsof -i :8000

# Kill the process
# Windows (replace PID):
taskkill /PID <PID> /F

# Mac/Linux (replace PID):
kill -9 <PID>

# Or use different port
python manage.py runserver 8001
```

### 4. "CORS error: Origin not allowed"

**Symptom:** Frontend can't call backend API (browser console shows CORS error)

**Causes:**
- Frontend URL not in CORS_ALLOWED_ORIGINS
- Typo in URL
- Using wrong port

**Debug Steps:**
1. Open browser DevTools (F12)
2. Go to Network tab
3. Try to login
4. Look for OPTIONS request
5. Check Response Headers for Access-Control-Allow-Origin

**Solutions:**
```python
# In backend/config/settings.py

CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",    # Vite default
    "http://localhost:3000",    # If using different port
    "http://127.0.0.1:5173",
    "http://127.0.0.1:3000",
]

# After editing, restart Django server
# Ctrl+C in terminal, then:
python manage.py runserver
```

### 5. "No such table: chat_chatmessage"

**Symptom:** API calls fail with database error

**Causes:**
- Migrations not run
- Database deleted
- New model added but migration not created

**Solutions:**
```bash
# View migration status
python manage.py showmigrations

# Create missing migrations
python manage.py makemigrations

# Apply all migrations
python manage.py migrate

# Verify tables exist
python manage.py dbshell
sqlite> .tables
# Should show: auth_user, chat_chatmessage, etc.
```

### 6. "Token is invalid or expired"

**Symptom:** Frontend shows 401 Unauthorized on API calls

**Causes:**
- Access token expired (5 min lifetime)
- Token tampered with
- Wrong token sent
- Refresh token used as access token

**Debug:**
```bash
# Check token in browser
# Open DevTools Console and run:
localStorage.getItem('access_token')

# Decode JWT (just to view, not verify):
# Copy token to jwt.io to see contents

# Or use this command:
python -c "
import base64
import json

# Paste your token here
token = 'eyJ...'

# Split and decode payload
parts = token.split('.')
payload = parts[1]

# Add padding if needed
payload += '=' * (4 - len(payload) % 4)

decoded = base64.urlsafe_b64decode(payload)
print(json.dumps(json.loads(decoded), indent=2))
"
```

**Solutions:**
```javascript
// In frontend api.js:
// The refreshAccessToken() function handles this automatically
// But if needed manually:

async function retryWithRefresh() {
    try {
        await refreshAccessToken()
        // Retry original request
    } catch {
        logout()  // Force re-login
    }
}
```

### 7. "User already exists" on registration

**Symptom:** Registration fails even with new username

**Causes:**
- Username already in database
- Typo doesn't matter (same username)
- Database not cleared

**Solutions:**
```bash
# Option 1: Clear database and restart
rm db.sqlite3
python manage.py migrate

# Option 2: Use different username
# Just register with a different username

# Option 3: Check what users exist
python manage.py shell
>>> from django.contrib.auth.models import User
>>> User.objects.all()
<QuerySet [<User: alice>, <User: bob>]>
>>> User.objects.filter(username='alice').delete()  # Delete one
```

## Frontend Issues

### 1. "Failed to fetch" or Network Error

**Symptom:** Cannot connect to backend, network errors in console

**Causes:**
- Backend not running
- Wrong API URL
- CORS not configured
- Firewall blocking

**Debug:**
```javascript
// In browser console check:
console.log(window.location.origin)  // Should be http://localhost:5173

// Check what URL api.js is using:
// Open src/services/api.js
// Look for: const API_BASE_URL = 'http://localhost:8000/api'
```

**Solutions:**
```bash
# 1. Verify backend is running
curl http://localhost:8000/api/users/me/
# Should return 401 (not connected error)

# 2. Check frontend is using correct URL
# In src/services/api.js line ~8:
const API_BASE_URL = 'http://localhost:8000/api'  # Verify this

# 3. Restart both servers
# Terminal 1 (Backend):
python manage.py runserver

# Terminal 2 (Frontend):
npm run dev
```

### 2. "localStorage is undefined" Error

**Symptom:** Error about localStorage not existing

**Causes:**
- Running in Node.js environment (not browser)
- Accessing during server-side rendering
- Testing environment issue

**Debug:**
```javascript
// This error usually means api.js is being imported
// in a non-browser context

// Solution: Check where api.js is imported
// It should only be imported in .jsx files that run in browser
```

### 3. Messages not updating

**Symptom:** Send message, doesn't appear until page refresh

**Causes:**
- Polling not running
- API error on send
- State not updating

**Debug:**
```javascript
// Open DevTools → Network tab
// Send a message
// Look for:
// 1. POST /api/chat/send-message/ - should return 201
// 2. GET /api/chat/conversation/2/ - should show message

// If requests fail, check response for error message

// Open DevTools → Console
// Check for JavaScript errors (red text)
```

**Solutions:**
```javascript
// In Chat.jsx, add logging to debug:

const handleSendMessage = async (e) => {
    e.preventDefault()
    console.log('Sending message:', newMessage)  // Add this
    
    try {
        const result = await sendMessage(selectedUser.id, newMessage)
        console.log('Send successful:', result)    // Add this
        setNewMessage('')
        await loadConversation()
    } catch (err) {
        console.error('Send failed:', err)         // Add this
    }
}
```

### 4. Login works but Chat page is blank

**Symptom:** Successfully log in, but Chat component is empty

**Causes:**
- Users list not loading
- API error on fetch
- Component not rendering

**Debug:**
```javascript
// In browser DevTools → Network tab
// Look for GET /api/chat/users/ call
// Check response and status code

// In browser DevTools → Console
// You should see no errors (red text)

// Try manually fetching:
fetch('http://localhost:8000/api/chat/users/', {
    headers: {
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`
    }
}).then(r => r.json()).then(console.log)
```

**Solutions:**
```javascript
// Add error handling in Chat.jsx:

useEffect(() => {
    const loadUsers = async () => {
        try {
            setLoading(true)
            const usersList = await getUsersList()
            console.log('Users loaded:', usersList)  // Add this
            setUsers(usersList)
        } catch (err) {
            console.error('Failed to load users:', err)  // Add this
            setError('Failed to load users')
        } finally {
            setLoading(false)
        }
    }
    loadUsers()
}, [])
```

### 5. Button click doesn't work

**Symptom:** Clicking button does nothing (no error)

**Causes:**
- onClick handler not attached
- Handler references wrong variable
- Component not re-rendering
- JavaScript error (silently failing)

**Debug:**
```javascript
// Add console.log to handler:
const handleClick = () => {
    console.log('Button clicked!')  // This will appear in console
    // ... rest of code
}

// Check if button is being called:
<button onClick={handleClick}>Click me</button>

// Not like this (calls immediately):
<button onClick={handleClick()}>Click me</button>
```

### 6. "Unexpected token" or Syntax Error

**Symptom:** White screen or compilation error

**Causes:**
- JavaScript syntax error
- Missing comma or bracket
- Import error

**Debug:**
```bash
# Stop development server (Ctrl+C)

# Look at error message carefully
# It will show file name and line number

# Example:
# SyntaxError in Chat.jsx:42
# Unexpected token }

# Go to that line and fix the syntax
```

## Network Issues

### 1. Checking if server is running

```bash
# Test backend
curl http://localhost:8000/
# Should return HTML or error page (not "Connection refused")

# Test frontend (if already running)
curl http://localhost:5173/
# Should return HTML
```

### 2. Monitoring network requests

**In Browser DevTools:**

1. Open DevTools (F12)
2. Go to Network tab
3. Make a request (login, send message, etc.)
4. Click on the request
5. View tabs:
   - **Headers**: Request method, status code, tokens
   - **Response**: JSON response from server
   - **Timing**: How long request took

**Debugging Tips:**
```
Status 200 - OK
Status 201 - Created (POST successful)
Status 400 - Bad Request (validation failed)
Status 401 - Unauthorized (token missing/invalid)
Status 404 - Not Found (endpoint doesn't exist)
Status 500 - Server Error (backend bug)
```

### 3. Testing API directly

```bash
# Register
curl -X POST http://localhost:8000/api/users/register/ \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"pass123","password_confirm":"pass123"}'

# Login (copy access token from response)
curl -X POST http://localhost:8000/api/users/login/ \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"pass123"}'

# Get current user
curl -X GET http://localhost:8000/api/users/me/ \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Get users list
curl -X GET http://localhost:8000/api/chat/users/ \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Database Debugging

### 1. Inspect database directly

```bash
# Open SQLite shell
python manage.py dbshell

# List all tables
.tables

# View users
SELECT id, username FROM auth_user;

# View messages
SELECT * FROM chat_chatmessage;

# Delete all messages
DELETE FROM chat_chatmessage;

# Exit
.quit
```

### 2. Reset everything

```bash
# Stop servers (Ctrl+C in both terminals)

# Delete database
rm db.sqlite3

# Recreate tables
python manage.py migrate

# Optional: Create test user
python manage.py shell
>>> from django.contrib.auth.models import User
>>> User.objects.create_user('alice', password='pass123')
>>> User.objects.create_user('bob', password='pass123')
>>> exit()

# Restart servers
python manage.py runserver  # Terminal 1
npm run dev                  # Terminal 2
```

## Performance Issues

### 1. Slow message loading

**Check:**
- Network latency (DevTools → Network tab → Timing)
- Database query time (look at Django server console)
- Too many messages being loaded

**Solutions:**
```javascript
// Increase polling interval if too slow:
// In Chat.jsx line ~130:
const pollingIntervalRef = useRef(null)
pollingIntervalRef.current = setInterval(() => {
    loadConversation()
}, 5000)  // Changed from 2000 to 5000 (5 seconds)
```

### 2. High CPU usage

**Causes:**
- Polling too frequent
- Infinite re-renders
- Memory leak

**Debug:**
```javascript
// Check polling frequency
// Look for setInterval calls in Chat.jsx
// Default is 2 seconds - if more frequent, increase

// Check console for warnings:
// Open DevTools → Console → look for React warnings
// "Warning: You provided a `checked` prop... without `onChange`"
```

## Common Debugging Workflow

### When something doesn't work:

1. **Check Error Messages**
   - Browser DevTools Console (F12)
   - Django server terminal
   - Network tab for failed requests

2. **Verify Servers Running**
   ```bash
   curl http://localhost:8000/  # Backend
   # Opens frontend in browser
   npm run dev  # Frontend
   ```

3. **Test With curl**
   ```bash
   curl -X GET http://localhost:8000/api/chat/users/ \
     -H "Authorization: Bearer <token>"
   ```

4. **Check Data in Database**
   ```bash
   python manage.py shell
   >>> from django.contrib.auth.models import User
   >>> User.objects.all()
   ```

5. **Add Logging**
   - Add `console.log()` in JavaScript
   - Add `print()` or logging in Python

6. **Restart Everything**
   - Stop servers (Ctrl+C)
   - Restart servers
   - Clear browser cache (Ctrl+Shift+Delete)

## Quick Reference

### Essential Commands

```bash
# Backend
python -m venv venv              # Create virtual env
source venv/bin/activate         # Activate (Mac/Linux)
venv\Scripts\activate            # Activate (Windows)
pip install -r requirements.txt  # Install packages
python manage.py runserver       # Start server
python manage.py migrate         # Create database
python manage.py dbshell         # Open database

# Frontend
npm install                      # Install packages
npm run dev                      # Start server
npm run build                    # Build for production

# Testing
curl -X GET http://localhost:8000/api/chat/users/ \
  -H "Authorization: Bearer <token>"
```

### File Locations

```
Backend logs → Terminal output when running server
Frontend logs → Browser DevTools Console
Database → backend/db.sqlite3
Settings → backend/config/settings.py
```

---

**Remember:** When in doubt, check:
1. Servers are running
2. Terminal output for errors
3. Browser console
4. Network tab
