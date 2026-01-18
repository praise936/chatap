# Chat Application - Complete Setup Guide

A beginner-friendly, clean chat application built with Django REST Framework and React.

## Tech Stack

**Backend:**
- Python 3.x
- Django 4.2
- Django REST Framework
- JWT Authentication (djangorestframework-simplejwt)
- SQLite Database

**Frontend:**
- React 18
- Vite
- Axios (HTTP client)
- Plain CSS

## Project Structure

```
chatap/
├── backend/
│   ├── config/
│   │   ├── settings.py          # Django configuration
│   │   ├── urls.py              # Main URL router
│   │   └── wsgi.py              # WSGI config
│   ├── chat/
│   │   ├── models.py            # ChatMessage model
│   │   ├── serializers.py       # Message serializers
│   │   ├── views.py             # Chat API views (APIView)
│   │   ├── urls.py              # Chat URL routing
│   │   └── apps.py              # App configuration
│   ├── users/
│   │   ├── serializers.py       # User serializers
│   │   ├── views.py             # Auth API views (Register, Login, Refresh)
│   │   ├── urls.py              # Auth URL routing
│   │   └── apps.py              # App configuration
│   ├── manage.py                # Django management script
│   └── requirements.txt         # Python dependencies
│
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── Login.jsx         # Login page
    │   │   ├── Login.css         # Login styles
    │   │   ├── Register.jsx      # Registration page
    │   │   ├── Register.css      # Register styles
    │   │   ├── Chat.jsx          # Chat page (with polling)
    │   │   └── Chat.css          # Chat styles
    │   ├── services/
    │   │   └── api.js            # API communication service
    │   ├── App.jsx               # Main app component
    │   ├── App.css               # Global styles
    │   └── main.jsx              # React entry point
    ├── index.html                # HTML template
    ├── vite.config.js            # Vite configuration
    ├── package.json              # Node dependencies
    └── .gitignore                # Git ignore rules
```

## Backend Setup

### 1. Install Python Dependencies

```bash
# Navigate to backend directory
cd backend

# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 2. Initialize Database

```bash
# Run migrations to create database tables
python manage.py migrate

# This creates SQLite database (db.sqlite3) with:
# - User table (Django default)
# - ChatMessage table (for messages)
```

### 3. Create Superuser (Optional, for admin panel)

```bash
python manage.py createsuperuser
# Follow the prompts to create admin account
```

### 4. Run Backend Server

```bash
# Start the development server
python manage.py runserver

# Server runs at http://localhost:8000
# API endpoints available at http://localhost:8000/api/
```

## Frontend Setup

### 1. Install Node Dependencies

```bash
# Navigate to frontend directory
cd frontend

# Install npm packages
npm install
```

### 2. Run Frontend Server

```bash
# Start development server with Vite
npm run dev

# Frontend runs at http://localhost:5173
# Browser will open automatically
```

## API Endpoints Documentation

### Authentication Endpoints

#### 1. Register New User
```
POST /api/users/register/

Request:
{
    "username": "john_doe",
    "password": "secure_password123",
    "password_confirm": "secure_password123"
}

Response (201 Created):
{
    "user": {
        "id": 1,
        "username": "john_doe"
    },
    "access": "jwt_access_token_here",
    "refresh": "jwt_refresh_token_here"
}

Errors:
- 400: Username already exists / Passwords don't match / Password too short
```

#### 2. Login
```
POST /api/users/login/

Request:
{
    "username": "john_doe",
    "password": "secure_password123"
}

Response (200 OK):
{
    "user": {
        "id": 1,
        "username": "john_doe"
    },
    "access": "jwt_access_token_here",
    "refresh": "jwt_refresh_token_here"
}

Errors:
- 400: Missing username or password
- 401: Invalid credentials
```

#### 3. Refresh Access Token
```
POST /api/users/refresh/

Request:
{
    "refresh": "refresh_token_from_login"
}

Response (200 OK):
{
    "access": "new_jwt_access_token_here"
}

Errors:
- 400: Missing refresh token
- 401: Invalid refresh token
```

#### 4. Get Current User
```
GET /api/users/me/

Headers:
Authorization: Bearer <access_token>

Response (200 OK):
{
    "id": 1,
    "username": "john_doe"
}

Errors:
- 401: Missing or invalid token
```

### Chat Endpoints

#### 1. Send Message
```
POST /api/chat/send-message/

Headers:
Authorization: Bearer <access_token>

Request:
{
    "receiver_id": 2,
    "message": "Hello! How are you?"
}

Response (201 Created):
{
    "id": 5,
    "sender": {
        "id": 1,
        "username": "john_doe"
    },
    "receiver": {
        "id": 2,
        "username": "jane_doe"
    },
    "message": "Hello! How are you?",
    "timestamp": "2024-01-18T10:30:45.123456Z",
    "is_read": false
}

Errors:
- 400: Message empty / Receiver not found / Cannot message yourself
- 401: Missing or invalid token
```

#### 2. Get Conversation
```
GET /api/chat/conversation/2/

Headers:
Authorization: Bearer <access_token>

Response (200 OK):
[
    {
        "id": 1,
        "sender": {
            "id": 1,
            "username": "john_doe"
        },
        "receiver": {
            "id": 2,
            "username": "jane_doe"
        },
        "message": "Hi Jane!",
        "timestamp": "2024-01-18T10:25:00.000000Z",
        "is_read": true
    },
    {
        "id": 2,
        "sender": {
            "id": 2,
            "username": "jane_doe"
        },
        "receiver": {
            "id": 1,
            "username": "john_doe"
        },
        "message": "Hi John! How are you?",
        "timestamp": "2024-01-18T10:26:30.000000Z",
        "is_read": true
    }
]

Errors:
- 404: User not found
- 400: Cannot fetch conversation with yourself
- 401: Missing or invalid token

Note: Messages are automatically marked as read when fetched
```

#### 3. Get All Users
```
GET /api/chat/users/

Headers:
Authorization: Bearer <access_token>

Response (200 OK):
[
    {
        "id": 2,
        "username": "jane_doe"
    },
    {
        "id": 3,
        "username": "bob_smith"
    }
]

Note: Current user is excluded from list
Errors:
- 401: Missing or invalid token
```

## Usage Example

### Manual Testing with cURL

#### 1. Register a User
```bash
curl -X POST http://localhost:8000/api/users/register/ \
  -H "Content-Type: application/json" \
  -d '{"username":"john_doe","password":"password123","password_confirm":"password123"}'
```

#### 2. Login (using registered credentials)
```bash
curl -X POST http://localhost:8000/api/users/login/ \
  -H "Content-Type: application/json" \
  -d '{"username":"john_doe","password":"password123"}'
```

#### 3. Send Message
```bash
curl -X POST http://localhost:8000/api/chat/send-message/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -d '{"receiver_id":2,"message":"Hello!"}'
```

#### 4. Get Conversation
```bash
curl -X GET http://localhost:8000/api/chat/conversation/2/ \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

## Architecture Decisions

### Backend

1. **APIView Instead of ViewSets**
   - Reason: More explicit, easier to debug, no hidden magic
   - Each endpoint is clearly defined
   - Beginners understand the flow immediately

2. **Plain Serializers**
   - Not using ModelViewSet serializers
   - Explicit validation and transformation
   - Easy to trace data flow

3. **Function-based URLs**
   - Simple, direct mapping
   - Easy to understand routing

4. **SQLite Database**
   - No setup required
   - Perfect for development
   - Data persists in db.sqlite3 file

### Frontend

1. **React with Vite**
   - Fast build tool
   - Modern development experience
   - Quick startup and HMR

2. **Plain CSS**
   - No CSS frameworks or build overhead
   - Smaller bundle
   - Learn CSS fundamentals

3. **HTTP Polling**
   - No WebSocket complexity
   - Easy to implement and debug
   - Fetches messages every 2 seconds
   - Good enough for development

4. **Functional Components**
   - Modern React pattern
   - Hooks for state management
   - Simple to understand

## Debugging Tips

### Backend Issues

1. **Database errors** → Delete `db.sqlite3` and run `python manage.py migrate` again
2. **Import errors** → Check `INSTALLED_APPS` in settings.py
3. **CORS errors** → Check `CORS_ALLOWED_ORIGINS` in settings.py
4. **Token errors** → Check token expiration and refresh logic
5. **View errors** → Check method names and request object properties

### Frontend Issues

1. **API connection errors** → Check backend URL in api.js
2. **Token storage errors** → Check localStorage in browser DevTools
3. **Rendering issues** → Check console for component errors
4. **Styling issues** → Check CSS imports and class names

### Common Problems

**Problem: "Module not found" on backend**
- Solution: Run `pip install -r requirements.txt`

**Problem: "CORS Error" when calling API**
- Solution: Check backend is running and CORS_ALLOWED_ORIGINS includes frontend URL

**Problem: Messages not updating**
- Solution: Check polling interval (set to 2 seconds), check network tab for API calls

**Problem: "User already exists" on registration**
- Solution: Use a different username

## File Purpose Summary

### Backend

- `settings.py` - Django configuration, database, installed apps, JWT settings
- `urls.py` - Main URL routing, maps endpoints to views
- `models.py` (chat) - ChatMessage model with sender/receiver/message fields
- `serializers.py` - Convert models to JSON and validate data
- `views.py` - APIView classes handling requests and returning responses
- `urls.py` (app) - App-specific URL routing

### Frontend

- `api.js` - Centralized API communication, token management
- `App.jsx` - Route management, authentication state
- `pages/*` - Page components and styling
- `vite.config.js` - Vite build configuration
- `index.html` - HTML template

## Next Steps (Not Included - Development Only)

The following are NOT included as this is development-only:

- Email verification
- Password reset
- User profile editing
- Message editing/deletion
- Read receipts
- Typing indicators
- User online status
- Group chats
- File sharing
- Encryption

These can be added in future versions.

## Production Considerations

For production deployment:

1. Use environment variables for SECRET_KEY
2. Set DEBUG = False
3. Use proper database (PostgreSQL, MySQL)
4. Set up HTTPS/SSL
5. Use async workers (Gunicorn + Uvicorn)
6. Implement rate limiting
7. Add request logging
8. Set up database backups
9. Use WebSockets for real-time chat
10. Add message encryption

---

**Created:** January 2024
**Purpose:** Clean, beginner-friendly chat application for development only
