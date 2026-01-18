# Quick Start Guide

## Prerequisites
- Python 3.8+
- Node.js 16+
- npm or yarn

## Fast Setup (5 minutes)

### Terminal 1: Backend Setup

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Initialize database
python manage.py migrate

# Start server
python manage.py runserver
```

Backend is ready at `http://localhost:8000`

### Terminal 2: Frontend Setup

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend is ready at `http://localhost:5173`

## Test the Application

### Create Test Accounts

1. Open `http://localhost:5173` in browser
2. Click "Register here"
3. Create first account:
   - Username: `alice`
   - Password: `password123`
4. After login, click "Register here" again
5. Create second account:
   - Username: `bob`
   - Password: `password123`

### Send Messages

1. Login with Alice's account
2. Select "bob" from users list
3. Type and send a message
4. Messages refresh automatically every 2 seconds

5. In another browser tab (or private window):
   - Login with Bob's account
   - Select "alice" from users list
   - See Alice's message
   - Send a reply

6. Messages sync in real-time (via polling)

## API Testing with cURL

### Register
```bash
curl -X POST http://localhost:8000/api/users/register/ \
  -H "Content-Type: application/json" \
  -d '{"username":"alice","password":"password123","password_confirm":"password123"}'
```

Save the `access` token from response.

### Send Message
```bash
curl -X POST http://localhost:8000/api/chat/send-message/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{"receiver_id":2,"message":"Hello!"}'
```

### Get Conversation
```bash
curl -X GET http://localhost:8000/api/chat/conversation/2/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Troubleshooting

**Backend fails to start:**
```bash
# Delete database and recreate
rm db.sqlite3
python manage.py migrate
python manage.py runserver
```

**Frontend shows CORS error:**
- Make sure backend is running on http://localhost:8000
- Check CORS settings in backend/config/settings.py

**Messages not updating:**
- Check network tab in browser DevTools
- Polling happens every 2 seconds
- Look for errors in browser console and Django server logs

**Port already in use:**
```bash
# Backend: use different port
python manage.py runserver 8001

# Frontend: use different port
npm run dev -- --port 5174
```

## File Structure at a Glance

```
Backend API Routes:
POST   /api/users/register/        - Create new user
POST   /api/users/login/           - Login and get tokens
GET    /api/users/me/              - Get current user
POST   /api/chat/send-message/     - Send a message
GET    /api/chat/conversation/{id}/ - Get messages with user
GET    /api/chat/users/            - Get list of all users
```

## Code Comments

Every file has detailed comments explaining:
- What each function does
- Why each class exists
- How data flows
- Common debugging points

This makes it perfect for learning!

## Need Help?

1. **Backend issues** → Check Django server console for errors
2. **Frontend issues** → Check browser DevTools console
3. **API issues** → Look at network tab, check request/response
4. **Database issues** → Recreate with `python manage.py migrate`

---

**Happy Coding! 🚀**
