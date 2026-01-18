# Architecture Documentation

## Overview

This chat application is built with a clear separation between backend (Django REST API) and frontend (React app).

The design prioritizes **clarity and debuggability** over brevity.

```
┌─────────────────────────────────────────────────────────────┐
│                     React Frontend                           │
│            (Port 5173, Vite Development Server)              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │ App.jsx (Route Management & Auth State)             │    │
│  │  ├── Login.jsx (Register -> Login flow)             │    │
│  │  ├── Register.jsx (Create new user)                 │    │
│  │  └── Chat.jsx (Main chat with polling)              │    │
│  │      └── Messages update every 2 seconds            │    │
│  └─────────────────────────────────────────────────────┘    │
│           ↓ (HTTP Requests with JWT)                        │
│  ┌─────────────────────────────────────────────────────┐    │
│  │ api.js - API Service Layer                          │    │
│  │ - Axios instance with Auth headers                  │    │
│  │ - Token storage/retrieval                           │    │
│  │ - Error handling                                    │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
                          ↓
              HTTP/REST API Requests
                          ↓
┌─────────────────────────────────────────────────────────────┐
│               Django REST Framework Backend                  │
│            (Port 8000, Django Development Server)            │
│  ┌─────────────────────────────────────────────────────┐    │
│  │ URL Router (config/urls.py)                         │    │
│  │ ├── /api/users/ → users app                         │    │
│  │ └── /api/chat/  → chat app                          │    │
│  └─────────────────────────────────────────────────────┘    │
│           ↓                          ↓                       │
│  ┌──────────────────────┐  ┌──────────────────────┐         │
│  │ Users App            │  │ Chat App             │         │
│  │ ─────────────────    │  │ ─────────────────    │         │
│  │ views.py:            │  │ views.py:            │         │
│  │ - RegisterView       │  │ - SendMessageView    │         │
│  │ - LoginView          │  │ - GetConversationView│         │
│  │ - RefreshTokenView   │  │ - GetUsersListView   │         │
│  │ - CurrentUserView    │  │                      │         │
│  │                      │  │ urls.py:             │         │
│  │ serializers.py:      │  │ POST send-message/   │         │
│  │ - RegisterSerializer │  │ GET conversation/    │         │
│  │ - UserSerializer     │  │ GET users/           │         │
│  │                      │  │                      │         │
│  │ urls.py:             │  │ serializers.py:      │         │
│  │ POST register/       │  │ - ChatMessageSerializer    │   │
│  │ POST login/          │  │ - SendMessageSerializer    │   │
│  │ POST refresh/        │  │ - UserSimpleSerializer     │   │
│  │ GET me/              │  │                      │         │
│  │                      │  │ models.py:           │         │
│  │                      │  │ - ChatMessage        │         │
│  └──────────────────────┘  └──────────────────────┘         │
│           ↓                          ↓                       │
│  ┌────────────────────────────────────────────────┐         │
│  │ JWT Authentication (djangorestframework-simplejwt)       │
│  │ - Validates tokens on protected endpoints               │
│  │ - Attached to request.user in views                     │
│  └────────────────────────────────────────────────┘         │
│           ↓                                                  │
│  ┌────────────────────────────────────────────────┐         │
│  │ SQLite Database (db.sqlite3)                   │         │
│  │ - User table (Django default)                  │         │
│  │ - ChatMessage table                            │         │
│  │   ├── sender_id (FK to User)                   │         │
│  │   ├── receiver_id (FK to User)                 │         │
│  │   ├── message (TextField)                      │         │
│  │   ├── timestamp (DateTimeField)                │         │
│  │   └── is_read (BooleanField)                   │         │
│  └────────────────────────────────────────────────┘         │
└─────────────────────────────────────────────────────────────┘
```

## Frontend Architecture

### Data Flow

1. **Initial Load**
   ```
   App.jsx mounts
   ├── Check if JWT token exists in localStorage
   ├── If yes → GET /api/users/me/ → Load Chat page
   └── If no → Show Login page
   ```

2. **Authentication**
   ```
   User submits login form
   ├── POST /api/users/login/ (api.js)
   ├── Receive: { access_token, refresh_token, user }
   ├── Store tokens in localStorage (api.js)
   └── Navigate to Chat page
   ```

3. **Chat Messaging**
   ```
   User clicks on contact
   ├── Load conversation: GET /api/chat/conversation/{user_id}/
   ├── Start polling interval (every 2 seconds)
   │   └── GET /api/chat/conversation/{user_id}/ (automatic)
   ├── User types and sends message
   ├── POST /api/chat/send-message/ (api.js)
   └── Clear input, refresh conversation
   ```

### Component Hierarchy

```
App.jsx
├── page = "login" → Login.jsx
│   └── Calls: register() → Login.jsx
│   └── Calls: login() → Chat.jsx
├── page = "register" → Register.jsx
│   └── Calls: register() → Chat.jsx
└── page = "chat" → Chat.jsx
    ├── Left sidebar: Users list
    │   └── Click user → setSelectedUser()
    └── Right main: Messages & input
        ├── Polling: loadConversation() every 2s
        ├── Send: sendMessage() on form submit
        └── Display: Messages array
```

### State Management

Each component manages its own state using `useState`:

**App.jsx:**
- `page` - Which page to show (login/register/chat)
- `currentUser` - Logged-in user object
- `loading` - Initial auth check

**Login.jsx & Register.jsx:**
- `username`, `password`, `passwordConfirm` - Form inputs
- `loading` - Form submission state
- `error` - Display error messages

**Chat.jsx:**
- `users` - List of available users
- `selectedUser` - Currently selected user
- `messages` - Messages in conversation
- `newMessage` - Text input for new message
- `loading`, `error`, `sending` - Status states
- `pollingIntervalRef` - Handle polling cleanup

### API Service (api.js)

Centralized location for all API communication:

```javascript
// Token Management
- getAccessToken()          // Read from localStorage
- getRefreshToken()         // Read from localStorage
- saveTokens(access, refresh)  // Write to localStorage
- clearTokens()             // Remove on logout

// Helper
- getAuthHeaders()          // Add JWT to request headers

// Authentication
- register(username, password, passwordConfirm)
- login(username, password)
- logout()                  // Clear tokens
- getCurrentUser()          // GET /api/users/me/
- refreshAccessToken()      // POST /api/users/refresh/

// Chat
- sendMessage(receiverId, message)
- getConversation(userId)
- getUsersList()
```

All functions are documented with comments explaining parameters and return values.

## Backend Architecture

### URL Routing

```
/api/
├── users/
│   ├── register/      → POST RegisterView.post()
│   ├── login/         → POST LoginView.post()
│   ├── refresh/       → POST RefreshTokenView.post()
│   └── me/            → GET CurrentUserView.get()
└── chat/
    ├── send-message/  → POST SendMessageView.post()
    ├── conversation/<id>/  → GET GetConversationView.get()
    └── users/         → GET GetUsersListView.get()
```

### View Pattern (APIView)

Each endpoint is implemented as an APIView subclass:

```python
class ExampleView(APIView):
    permission_classes = [IsAuthenticated]  # Or AllowAny for public
    
    def post(self, request):
        # 1. Validate input (serializer)
        # 2. Process request
        # 3. Return response with status code
        
        return Response(data, status=status.HTTP_201_CREATED)
```

**Why APIView?**
- No magic - you control everything
- Each view handles one endpoint
- Clear request/response flow
- Perfect for learning
- Easy to debug

### Request-Response Cycle Example

**Send Message Flow:**

```python
# 1. Frontend sends request
POST /api/chat/send-message/
Header: Authorization: Bearer <token>
Body: {"receiver_id": 2, "message": "Hi!"}

# 2. Django processes request
SendMessageView.post(request)
├── Extract request.data
├── Validate with SendMessageSerializer
├── Get receiver User object
├── Create ChatMessage in database
├── Serialize response
└── Return 201 CREATED

# 3. Response to frontend
{
    "id": 5,
    "sender": {"id": 1, "username": "alice"},
    "receiver": {"id": 2, "username": "bob"},
    "message": "Hi!",
    "timestamp": "2024-01-18T10:30:45Z",
    "is_read": false
}

# 4. Frontend receives and updates state
messages.push(newMessage)
setMessages([...messages])  // React re-renders
```

### Serializer Pattern

Serializers convert between Python objects and JSON:

```python
# Input: JSON from frontend
{"receiver_id": 2, "message": "Hello"}

# Process: SendMessageSerializer
serializer = SendMessageSerializer(data=request.data)
serializer.is_valid()  # Validates
serializer.validated_data  # Clean data

# Model: Create database record
message = ChatMessage.objects.create(
    sender=request.user,
    receiver=user,
    message=text
)

# Output: Serialize to JSON
serializer = ChatMessageSerializer(message)
Response(serializer.data)  # Returns JSON
```

### Model Relationships

```
User (Django built-in)
├── id
├── username
├── password_hash
└── ...

ChatMessage
├── id
├── sender → FK(User)  [can have many sent_messages]
├── receiver → FK(User)  [can have many received_messages]
├── message → TextField
├── timestamp → DateTimeField (auto_now_add)
├── is_read → BooleanField
└── Meta.ordering = ['-timestamp']  [newest first]
```

### Authentication Flow

```
1. User Registration/Login
   ├── Credentials validated
   └── JWT token generated (djangorestframework-simplejwt)

2. Token Storage (Frontend)
   ├── Access token: localStorage (5 min expiry)
   └── Refresh token: localStorage (7 days expiry)

3. Protected Requests
   ├── Frontend adds: Authorization: Bearer <access_token>
   ├── Backend validates token
   ├── If invalid → 401 response
   ├── If expired → frontend uses refresh token
   └── If valid → request.user set to authenticated User

4. Token Refresh
   ├── Access token expired
   ├── Frontend sends refresh token to /api/users/refresh/
   ├── Backend returns new access token
   └── Frontend stores new token and retries request
```

## Data Flow Sequence Diagram

### Login Sequence

```
Frontend                     Backend
   │                           │
   ├─ POST /login ────────────>│
   │                           │
   │                      Check credentials
   │                      Generate JWT
   │
   │<──── {access, refresh} ───┤
   │
   │ Store in localStorage
   │
   │─ GET /users/me ────────────>│
   │  (with JWT header)          │
   │                             Verify token
   │                             Return user
   │
   │<───── {id, username} ───────┤
   │
   └─ Navigate to Chat Page
```

### Send Message Sequence

```
User types "Hello" in Chat.jsx
   │
   ├─ setNewMessage("Hello")
   │
   ├─ Form submit
   │
   ├─ sendMessage(2, "Hello")  [from api.js]
   │
   ├─ POST /chat/send-message/
   │  Header: Authorization: Bearer <token>
   │  Body: {receiver_id: 2, message: "Hello"}
   │
   ├──────────────────────────────────────────────> Backend
   │                                               │
   │                                    SendMessageView.post()
   │                                    ├─ Validate input
   │                                    ├─ Get receiver User
   │                                    ├─ Create ChatMessage
   │                                    │  in database
   │                                    ├─ Serialize message
   │                                    └─ Return 201
   │
   │<──────── {id, sender, receiver, ...} ────────
   │
   ├─ setNewMessage("")  [clear input]
   │
   ├─ Update messages state
   │
   ├─ Re-render Chat component
   │
   └─ User sees "Hello" in chat
```

### Polling Sequence

```
Chat.jsx mounts with selectedUser = bob

useEffect fires:
   │
   ├─ loadConversation()  [immediate]
   │  └─ GET /chat/conversation/2/
   │
   ├─ Set interval: setInterval(loadConversation, 2000)
   │
   ├─ Wait 2 seconds
   │
   ├─ Poll 1: GET /chat/conversation/2/
   │
   ├─ Wait 2 seconds
   │
   ├─ Poll 2: GET /chat/conversation/2/
   │
   ├─ [If bob sends message]
   │  ├─ Poll returns new message
   │  ├─ setMessages(newArray)
   │  └─ UI updates (new message appears)
   │
   └─ [Repeats until user changes or logs out]
```

## Error Handling

### Frontend Error Handling

```javascript
try {
    const response = await sendMessage(receiverId, message)
    setMessages([...messages, response])
} catch (error) {
    // Check different error types
    if (error.response?.status === 401) {
        clearTokens()
        navigateToLogin()
    } else if (error.response?.data?.error) {
        setError(error.response.data.error)
    } else {
        setError('Something went wrong')
    }
}
```

### Backend Error Handling

```python
# Validate input
serializer = SendMessageSerializer(data=request.data)
if not serializer.is_valid():
    return Response(serializer.errors, status=400)

# Check resource exists
try:
    receiver = User.objects.get(id=receiver_id)
except User.DoesNotExist:
    return Response({'error': 'User not found'}, status=404)

# Permission check
if request.user.id == receiver_id:
    return Response(
        {'error': 'Cannot message yourself'}, 
        status=400
    )

# Success
return Response(serializer.data, status=201)
```

## Database Schema

### Users Table
```
id (PrimaryKey, AutoIncrement)
username (CharField, Unique)
password_hash (CharField)
email (CharField, Optional)
is_active (BooleanField, default=True)
date_joined (DateTimeField, auto_now_add)
... [Django default fields]
```

### ChatMessage Table
```
id (PrimaryKey, AutoIncrement)
sender_id (ForeignKey → User.id)
receiver_id (ForeignKey → User.id)
message (TextField)
timestamp (DateTimeField, auto_now_add=True)
is_read (BooleanField, default=False)
```

**Indexes Created:**
- `sender_id` (for filtering by sender)
- `receiver_id` (for filtering by receiver)
- `timestamp` (for ordering)

**Cascading Delete:**
- If user deleted → all their messages deleted automatically

## Performance Considerations

### Current (Development)

- SQLite database (single-file, suitable for dev)
- HTTP polling every 2 seconds (simpler than WebSocket)
- No database caching
- No response pagination

### Future Optimizations (Not Included)

1. **Database**
   - Switch to PostgreSQL/MySQL for production
   - Add database indexes on frequently queried fields
   - Implement connection pooling

2. **API**
   - Add message pagination (fetch 50 most recent)
   - Implement cursor pagination for efficiency
   - Add response caching headers

3. **Real-time**
   - Replace polling with WebSocket (Django Channels)
   - Broadcast new messages to all connections
   - Add typing indicators

4. **Frontend**
   - Virtualize message list for large conversations
   - Lazy-load older messages on scroll
   - Optimize re-renders with React.memo

## Security Notes (Development Only)

⚠️ This setup is for **development only**. For production:

1. ✅ **JWT Authentication** - Implemented
2. ❌ **HTTPS** - Not configured (use in production)
3. ❌ **Rate Limiting** - Not implemented (add to prevent abuse)
4. ❌ **Input Sanitization** - Basic validation only (strengthen for production)
5. ❌ **CSRF Protection** - Disabled for CORS (enable in production)
6. ❌ **Message Encryption** - Not implemented (add for sensitive data)
7. ❌ **Database Backup** - Not configured (critical for production)
8. ❌ **Logging & Monitoring** - Not implemented (add for debugging)

---

This architecture prioritizes **clarity and learning** over production readiness.

Every file is designed to be debuggable by beginners.
