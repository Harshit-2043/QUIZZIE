# Installation & Setup Guide

## Quick Start

### Prerequisites
- Node.js (v14+)
- MongoDB (local or Atlas)
- npm or yarn

---

## Step 1: Install Dependencies

### Install all dependencies (from root):
```bash
npm install
cd server && npm install && cd ../client && npm install
```

Or do it separately:

### Backend:
```bash
cd server
npm install
```

### Frontend:
```bash
cd client
npm install
```

---

## Step 2: Configure Environment Variables

### Backend (.env already created):
Check `server/.env` - update if needed:
```
MONGODB_URI=mongodb://localhost:27017/ai-quiz
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_REFRESH_SECRET=your_refresh_secret
PORT=5000
AI_PROVIDER=claude
AI_API_KEY=your_api_key_here
FRONTEND_URL=http://localhost:5173
```

For **MongoDB Atlas** (cloud):
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ai-quiz
```

### Frontend (.env already created):
Check `client/.env`:
```
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=AI Quiz Site
```

---

## Step 3: Start the Application

### In Terminal 1 - Start Backend:
```bash
cd server
npm run dev
```
Expected output:
```
Server running on port 5000
MongoDB connected: localhost
```

### In Terminal 2 - Start Frontend:
```bash
cd client
npm run dev
```
Expected output:
```
VITE v5.0.0  ready in XXX ms
Local:   http://localhost:5173/
```

---

## Testing Checklist

### Phase 1: Authentication
- [ ] Open http://localhost:5173
- [ ] Click "Register" → Create account (any email)
- [ ] Fill form: Name, Email, Password (min 6), Confirm Password
- [ ] Click "Register" → Should redirect to Dashboard
- [ ] Verify you're logged in (see "Welcome, [Name]" in Navbar)
- [ ] Click "Logout" → Should redirect to Login
- [ ] Click "Login" → Use created account credentials
- [ ] Verify successful login

### Phase 2: Student Dashboard
- [ ] On Dashboard, verify role-based view (you're a Student)
- [ ] Click "Available Quizzes" → Should show quiz list (empty for now)
- [ ] Click "My Analytics" → Should show 0 attempts
- [ ] Click "Leaderboard" → Should show table (empty for now)

### Phase 3: Teacher Features
- [ ] Register a NEW account (use different email)
- [ ] Contact admin to promote to TEACHER role (or directly edit in MongoDB)
  ```bash
  # In MongoDB shell:
  use ai-quiz
  db.users.updateOne( { email: "teacher@email.com" }, { $set: { role: "teacher" } } )
  ```
- [ ] Login with teacher account
- [ ] Dashboard should now show "Teacher Control Panel"

### Phase 4: Quiz Creation (as Teacher)
- [ ] Click "Create New Quiz"
- [ ] Fill form:
  - Title: "Python Basics"
  - Description: "Test your Python knowledge"
  - Difficulty: "Medium"
  - Category: "Programming"
  - Time Limit: "10"
- [ ] Click "Create Quiz"
- [ ] System should show "Add Questions to Quiz"

### Phase 5: Add Questions
- [ ] Question Type: "Multiple Choice"
- [ ] Question Text: "What is Python?"
- [ ] Options:
  1. "A programming language" (mark as correct)
  2. "A snake"
  3. "A tool"
  4. "A framework"
- [ ] Points: 1
- [ ] Explanation: "Python is a popular programming language"
- [ ] Click "Add Question"
- [ ] Repeat for more questions (at least 2)
- [ ] Click "Done - Publish Quiz"

### Phase 6: Quiz Attempt (as Student)
- [ ] Switch to STUDENT account (logout/login)
- [ ] Go to "Available Quizzes"
- [ ] Should see "Python Basics" quiz
- [ ] Click "Start Quiz"
- [ ] Should see question 1 with timer (counting down)
- [ ] Select answer → click "Next"
- [ ] Answer all questions
- [ ] Click "Submit Quiz"
- [ ] Should redirect to Results page

### Phase 7: View Results
- [ ] Results page should show:
  - Score percentage
  - Pass/Fail status
  - Points: X/Y
  - Time taken
  - Correct/Wrong count
- [ ] Click "View Detailed Review"
- [ ] Should see each question with:
  - Your answer
  - Correct answer (if wrong)
  - Explanation
- [ ] Click "Take Another Quiz" → Back to quiz list

### Phase 8: Analytics
- [ ] Click "View Analytics"
- [ ] Should show:
  - Total attempts: 1
  - Average score: XX%
  - Quizzes passed: 1
  - Highest score: XX%
- [ ] Should list "Python Basics" with attempt stats

### Phase 9: Leaderboard
- [ ] Create another student account
- [ ] Have both students take the same quiz
- [ ] Go to "Leaderboard"
- [ ] Should see both students ranked by score
- [ ] Higher score should be rank #1

### Phase 10: AI Quiz Generation (Optional)
- [ ] As teacher, go to "My Quizzes"
- [ ] Click "Create New Quiz"
- [ ] Fill basic info
- [ ] On "Add Questions" page, click "Generate with AI"
- [ ] Fill:
  - Topic: "World History"
  - Difficulty: "Medium"
  - Question Count: 5
- [ ] Click "Generate Preview"
- [ ] Should see 5 AI-generated questions
- [ ] Click "Add These Questions to Quiz"

---

## Troubleshooting

### Backend Issues

**MongoDB Connection Failed**
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
Solution:
- Ensure MongoDB is running locally: `mongod`
- Or update `.env` with MongoDB Atlas URI

**Port 5000 Already in Use**
```
Error: listen EADDRINUSE: address already in use :::5000
```
Solution:
```bash
# Kill process on port 5000
# On Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# On Mac/Linux:
lsof -i :5000
kill -9 <PID>
```

### Frontend Issues

**API Connection Error**
```
Error: Failed to fetch http://localhost:5000/api/auth/login
```
Solution:
- Ensure backend is running on port 5000
- Check VITE_API_URL in `/client/.env`

**Blank Page/White Screen**
```
React app not loading
```
Solution:
```bash
# Clear cache and rebuild
cd client
rm -rf node_modules dist
npm install
npm run dev
```

### Common Errors

**CORS Error**
```
Access to XMLHttpRequest blocked by CORS policy
```
Solution: Ensure CORS is enabled in `server/server.js`

**JWT Token Expired**
```
401 Unauthorized
```
Solution: Token refresh should be automatic. If not:
- Clear localStorage
- Login again
- Check JWT_SECRET in `.env`

---

## File Structure Summary

```
ai-quiz-site/
├── server/
│   ├── models/          (Database schemas)
│   ├── controllers/     (Business logic)
│   ├── routes/          (API endpoints)
│   ├── services/        (Auth, scoring, AI)
│   ├── middleware/      (JWT, roles)
│   ├── server.js        (Entry point)
│   └── .env             (Config)
├── client/
│   ├── src/
│   │   ├── components/  (UI components)
│   │   ├── pages/       (Page components)
│   │   ├── context/     (Auth state)
│   │   ├── services/    (API calls)
│   │   ├── hooks/       (Custom hooks)
│   │   └── styles/      (CSS)
│   ├── public/          (Static assets)
│   └── .env             (Config)
└── package.json         (Monorepo)
```

---

## Next Steps After Testing

1. **Deploy Backend**
   - Create MongoDB Atlas account
   - Deploy to Vercel/Heroku/Railway
   - Update FRONTEND_URL and MONGODB_URI

2. **Deploy Frontend**
   - Push to GitHub
   - Connect to Vercel
   - Deploy

3. **AI Integration**
   - Get API key (Claude/OpenAI/Gemini)
   - Update AI_API_KEY in `.env`
   - Test AI quiz generation

4. **Add Advanced Features**
   - Email verification
   - Password reset
   - Quiz analytics dashboard
   - Certificates

---

## Support

If you encounter any issues:
1. Check error messages in browser console (F12)
2. Check server logs in terminal
3. Verify all environment variables are set
4. Ensure MongoDB is running
5. Clear cache and try again

---

**Good luck! Happy testing! 🚀**
