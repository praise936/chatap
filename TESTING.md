# Testing Guide

Complete guide for testing every feature of the chat application.

## Setup for Testing

### Prerequisites
- Both servers running (Backend + Frontend)
- At least 2 browsers or browser tabs
- Internet connection

### Start Servers

**Terminal 1:**
```bash
cd backend
python manage.py runserver
# Backend ready at http://localhost:8000
```

**Terminal 2:**
```bash
cd frontend
npm run dev
# Frontend ready at http://localhost:5173
```

---

## Test 1: User Registration

### Steps

1. Open `http://localhost:5173` in browser
2. On login page, click "Register here"
3. Fill in form:
   - Username: `alice`
   - Password: `password123`
   - Confirm Password: `password123`
4. Click "Register" button

### Expected Results

✅ Account created successfully
✅ Automatically logged in
✅ Redirected to Chat page
✅ "alice" shown in header

### What Happens Behind Scenes

```
Frontend:
POST /api/users/register/
{
  "username": "alice",
  "password": "password123",
  "password_confirm": "password123"
}

Backend:
✓ Check username not taken
✓ Check passwords match
✓ Hash password
✓ Create User in database
✓ Generate JWT tokens

Frontend:
✓ Receive tokens
✓ Save to localStorage
✓ Set currentUser = { id: 1, username: 'alice' }
✓ Navigate to Chat
```

### Debug If Failed

| Error | Solution |
|-------|----------|
| "Username already exists" | Use different username |
| "Passwords do not match" | Ensure both passwords identical |
| Network error | Check backend is running |
| Blank page | Check browser console for errors |

---

## Test 2: User Login

### Steps

1. Clear browser (Cmd+Shift+Delete or Ctrl+Shift+Delete)
2. Refresh `http://localhost:5173`
3. Should see login page (not Chat)
4. Fill in:
   - Username: `alice`
   - Password: `password123`
5. Click "Login"

### Expected Results

✅ Login successful
✅ Redirected to Chat page
✅ Current user shown as "alice" in header

### What Happens

```
Frontend:
POST /api/users/login/
{
  "username": "alice",
  "password": "password123"
}

Backend:
✓ Check user exists
✓ Verify password hash
✓ Generate JWT tokens

Frontend:
✓ Receive tokens
✓ Save to localStorage
✓ Update UI
```

### Test Token Storage

1. Open DevTools (F12)
2. Go to Application tab
3. Click "Local Storage"
4. Select `http://localhost:5173`
5. You should see:
   - `access_token` - JWT token (long string)
   - `refresh_token` - JWT token (long string)

✅ Tokens properly stored

---

## Test 3: Create Second User

### Steps

1. In same browser, click "Logout" button
2. Should return to login page
3. Click "Register here"
4. Register new user:
   - Username: `bob`
   - Password: `password123`
   - Confirm Password: `password123`
5. Should be logged in as "bob"

### Expected Results

✅ Bob account created
✅ Logged in as bob
✅ Can see alice in users list (left sidebar)

---

## Test 4: Send Message (Single User)

### Steps

1. Logged in as `bob`
2. Left sidebar should show: `alice`
3. Click on `alice`
4. Right side should show:
   - "No messages yet. Start the conversation!"
5. Click in message input box
6. Type: `Hi Alice! How are you?`
7. Click "Send" button

### Expected Results

✅ Message appears immediately in chat
✅ Message shows on the right side (sent)
✅ Input field cleared
✅ No errors in console

### What Happens

```
Frontend:
POST /api/chat/send-message/
Header: Authorization: Bearer <bob_token>
Body: {
  "receiver_id": 1,
  "message": "Hi Alice! How are you?"
}

Backend:
✓ Validate token (ensure bob logged in)
✓ Get receiver (alice) from database
✓ Create ChatMessage: sender=bob, receiver=alice
✓ Return message with timestamp

Frontend:
✓ Display message on screen
✓ Automatically calls getConversation() to refresh
✓ Shows new message in chat
```

---

## Test 5: Real-time Message Polling

### Steps (Two Browsers/Tabs)

**Browser 1: Logged in as Bob**
- Selected alice in contacts
- Waiting to receive message

**Browser 2: Logged in as Alice**
1. Click on `bob` in left sidebar
2. Type: `Hi Bob! I'm doing great!`
3. Click "Send"

**Back to Browser 1**
4. Wait maximum 2 seconds
5. Alice's message should appear

### Expected Results

✅ Message from Alice appears without page refresh
✅ Appears on left side (received)
✅ Timestamp shown correctly
✅ Both users see same message

### Verify Polling

1. Open Browser 1 DevTools (F12)
2. Go to Network tab
3. You should see repeated requests:
   - `GET /api/chat/conversation/1/`
   - Happening every 2 seconds
   - Status: 200 OK

✅ Polling working correctly

### Debug Polling

If messages not appearing:

```javascript
// Open DevTools Console in Browser 1:
console.log(localStorage.getItem('access_token'))
// Should show JWT token (long string)

// Check network requests:
// Network tab → Filter: "conversation"
// Should see requests every 2 seconds
// Status should be 200
```

---

## Test 6: Multiple Conversations

### Steps

1. In Browser 1 (bob), send message to alice:
   - Type: `How about dinner?`
   - Send

2. Create third user (new browser tab):
   - Register as: `charlie` / `password123`
   - Logged in as charlie

3. In Browser 1 (bob), scroll in users list
   - Should see: alice, charlie
   - Click on `charlie`

4. Chat area should now be empty (no messages with charlie)

5. Send message to charlie:
   - Type: `Hi Charlie!`
   - Send

6. Click back on `alice`
   - Previous message `How about dinner?` should still be there

### Expected Results

✅ Can chat with multiple users separately
✅ Each conversation maintains its own messages
✅ Can switch between users
✅ Switching back shows previous messages

---

## Test 7: Message Persistence

### Steps

1. Logged in as bob with conversation with alice open
2. Refresh page (Ctrl+R or Cmd+R)
3. Should see messages from before refresh

### Expected Results

✅ Messages not lost
✅ Conversation history preserved
✅ Logged in state preserved (because tokens in localStorage)

### What Happens

```
Page refresh:
✓ App.jsx mounts
✓ Checks localStorage for access_token
✓ If found: GET /api/users/me/ → loads current user
✓ Navigates to Chat page
✓ Loads users list
✓ Conversation with selected user displayed
```

---

## Test 8: Token Expiration (Advanced)

### Setup

JWT tokens expire:
- Access token: 5 minutes
- Refresh token: 7 days

### Steps

1. Login and note time
2. Wait 6 minutes
3. Try to send message

### Expected Results

✅ Message sends successfully
✅ (Behind scenes: Access token expired, refresh token used automatically)

### Debug

If you see 401 errors:
1. Check DevTools Console
2. Check Network tab response
3. Should show proper error message

---

## Test 9: Error Handling

### Test 9a: Wrong Password

1. On login page
2. Username: `alice`
3. Password: `wrongpassword`
4. Click "Login"

**Expected:**
```
Error: Invalid credentials
```

### Test 9b: Non-existent User

1. On login page
2. Username: `nonexistent`
3. Password: `anypassword`
4. Click "Login"

**Expected:**
```
Error: Invalid credentials
```

### Test 9c: Empty Fields

1. Leave username blank
2. Click "Login"

**Expected:**
```
Error: Username is required
```

### Test 9d: Send Message to Non-existent User

Would need to manipulate frontend (not normal usage)
- But backend would return: 404 User not found

### Test 9e: Empty Message

1. In Chat page
2. Don't type anything
3. Click "Send"

**Expected:**
- Send button disabled (can't click)
- No empty message sent

---

## Test 10: Logout and Re-login

### Steps

1. Logged in as any user
2. Click "Logout" button
3. Should return to login page
4. Local storage should be cleared
5. Login with different user
6. Should see different conversation history

### Expected Results

✅ Logout clears tokens
✅ Can login as different user
✅ Each user sees their own conversations

---

## Test 11: UI/UX Testing

### Responsive Design

1. Open Chat page
2. Resize browser window
3. Should remain usable (not tested on mobile in this build)

### Colors and Styling

- [ ] Login page: Purple gradient background
- [ ] Register page: Purple gradient background
- [ ] Chat header: White with shadow
- [ ] User list: Light with hover effect
- [ ] Sent messages: Purple bubbles (right)
- [ ] Received messages: Gray bubbles (left)
- [ ] Buttons: Purple with hover effect

### Animations

- [ ] Message appears with fade-in animation
- [ ] Buttons have hover effect
- [ ] Input has focus effect (blue border)

### Spacing and Typography

- [ ] Text readable (good font size)
- [ ] Proper spacing between elements
- [ ] No overlapping elements

---

## Test 12: Database Verification

### Verify Data Saved

1. Backend terminal, press Ctrl+C
2. Open database:
   ```bash
   python manage.py dbshell
   ```

3. Check users:
   ```sql
   SELECT id, username FROM auth_user;
   ```
   Should show: alice, bob, charlie

4. Check messages:
   ```sql
   SELECT sender_id, receiver_id, message FROM chat_chatmessage;
   ```
   Should show all messages sent

5. Exit:
   ```sql
   .quit
   ```

### Expected Results

✅ Users in database match created accounts
✅ Messages in database match sent messages
✅ Timestamps recorded correctly

---

## Test 13: API Testing with cURL

### Register with cURL

```bash
curl -X POST http://localhost:8000/api/users/register/ \
  -H "Content-Type: application/json" \
  -d '{"username":"david","password":"pass123","password_confirm":"pass123"}'
```

**Expected Response:**
```json
{
  "user": {"id": 4, "username": "david"},
  "access": "eyJ0...",
  "refresh": "eyJ0..."
}
```

### Login with cURL

```bash
curl -X POST http://localhost:8000/api/users/login/ \
  -H "Content-Type: application/json" \
  -d '{"username":"alice","password":"password123"}'
```

Save the `access` token.

### Send Message with cURL

```bash
curl -X POST http://localhost:8000/api/chat/send-message/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <access_token_from_above>" \
  -d '{"receiver_id":2,"message":"API Test Message"}'
```

**Expected Response:**
```json
{
  "id": 10,
  "sender": {"id": 1, "username": "alice"},
  "receiver": {"id": 2, "username": "bob"},
  "message": "API Test Message",
  "timestamp": "2024-01-18T10:30:45.123Z",
  "is_read": false
}
```

### Get Users with cURL

```bash
curl -X GET http://localhost:8000/api/chat/users/ \
  -H "Authorization: Bearer <access_token>"
```

**Expected Response:**
```json
[
  {"id": 2, "username": "bob"},
  {"id": 3, "username": "charlie"},
  {"id": 4, "username": "david"}
]
```

Note: Current user (alice, id=1) is excluded

---

## Test Checklist

- [ ] Registration works
- [ ] Login works
- [ ] Can create multiple users
- [ ] Can send message to one user
- [ ] Messages appear in real-time (polling)
- [ ] Can switch between conversations
- [ ] Messages persist after refresh
- [ ] Error messages display correctly
- [ ] Logout works
- [ ] Can login as different user
- [ ] UI looks professional
- [ ] Database stores all data
- [ ] API works with cURL

---

## Performance Notes

### Normal Performance

- Login/Register: < 1 second
- Send message: < 500ms
- Fetch conversation: < 500ms
- Message polling: Every 2 seconds

### If Slow

1. Check network tab (DevTools)
2. Look at timing information
3. Backend terminal might show query times
4. If very slow: might be SQLite limitations

---

## Cleanup After Testing

```bash
# Stop both servers (Ctrl+C in both terminals)

# Option 1: Keep database for next testing
# Just restart servers

# Option 2: Clear everything
cd backend
rm db.sqlite3
python manage.py migrate
python manage.py runserver
```

---

## Common Issues During Testing

| Issue | Solution |
|-------|----------|
| "Failed to fetch" | Check backend is running |
| CORS error | Check CORS settings in Django |
| Empty chat page | Wait 2 seconds for polling |
| Messages disappear after refresh | Check tokens in localStorage |
| Can't send message | Check selected user in sidebar |
| Polling not working | Check Network tab every 2s |

---

## Success Criteria

Application is working correctly if:

✅ Can register new users
✅ Can login with credentials
✅ Can see list of other users
✅ Can send messages to selected user
✅ Messages appear in real-time (within 2 seconds)
✅ Can chat with multiple users separately
✅ Messages persist after refresh
✅ Error handling shows proper messages
✅ Can logout and login as different user
✅ UI is clean and professional
✅ No console errors (except expected CORS pre-flight)

---

**When all tests pass, your chat application is fully functional! 🎉**
