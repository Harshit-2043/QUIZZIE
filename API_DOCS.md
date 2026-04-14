# API Documentation

## Base URL
- **Development**: `http://localhost:5000/api`
- **Production**: `https://api.yourdomain.com/api`

## Authentication

All protected endpoints require the `Authorization` header:
```
Authorization: Bearer <access_token>
```

Access tokens are obtained from login/register and automatically refreshed by the frontend.

---

## Endpoints

### 1. Authentication Routes (`/api/auth/`)

#### Register
- **POST** `/auth/register`
- **Body**:
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "securePass123",
    "confirmPassword": "securePass123"
  }
  ```
- **Response**: `{ accessToken, refreshToken, user }`

#### Login
- **POST** `/auth/login`
- **Body**:
  ```json
  {
    "email": "john@example.com",
    "password": "securePass123"
  }
  ```
- **Response**: `{ accessToken, refreshToken, user }`

#### Get Current User
- **GET** `/auth/me`
- **Auth**: Required
- **Response**: `{ user: { id, name, email, role } }`

#### Refresh Token
- **POST** `/auth/refresh-token`
- **Body**: `{ refreshToken: "..." }`
- **Response**: `{ accessToken, refreshToken }`

#### Logout
- **POST** `/auth/logout`
- **Auth**: Required
- **Response**: `{ message: "Logged out successfully" }`

---

### 2. Quiz Routes (`/api/quizzes/`)

#### Get All Published Quizzes
- **GET** `/quizzes/`
- **Query Params**:
  - `difficulty`: Filter by difficulty (easy/medium/hard)
  - `search`: Search by title
- **Response**: `[{ id, title, description, difficulty, questionCount, createdBy, ... }]`

#### Get My Quizzes (Teacher)
- **GET** `/quizzes/my-quizzes`
- **Auth**: Required (teacher/admin)
- **Response**: `[{ id, title, createdBy, questionCount, isPublished, ... }]`

#### Get Quiz by ID
- **GET** `/quizzes/:id`
- **Response**: `{ id, title, description, difficulty, timeLimit, createdBy, ... }`

#### Create Quiz
- **POST** `/quizzes/create`
- **Auth**: Required (teacher/admin)
- **Body**:
  ```json
  {
    "title": "Python Basics",
    "description": "Learn Python fundamentals",
    "difficulty": "medium",
    "category": "programming",
    "timeLimit": 30
  }
  ```
- **Response**: `{ id, title, ... }`

#### Update Quiz
- **PUT** `/quizzes/:id/update`
- **Auth**: Required (creator only)
- **Body**: Same as create (all fields optional)
- **Response**: `{ message: "Quiz updated", quiz: {...} }`

#### Publish Quiz
- **POST** `/quizzes/:id/publish`
- **Auth**: Required (creator)
- **Response**: `{ message: "Quiz published" }`

#### Delete Quiz
- **DELETE** `/quizzes/:id/delete`
- **Auth**: Required (creator)
- **Response**: `{ message: "Quiz deleted" }`

---

### 3. Question Routes (`/api/questions/`)

#### Add Question to Quiz
- **POST** `/questions/add`
- **Auth**: Required (teacher/admin)
- **Body**:
  ```json
  {
    "quizId": "quiz_id",
    "type": "mcq",
    "text": "What is Python?",
    "options": [
      "A programming language",
      "A snake",
      "A tool"
    ],
    "correctAnswer": 0,
    "explanation": "Python is a programming language",
    "points": 1
  }
  ```
- **Response**: `{ id, quizId, text, ... }`

#### Get Questions by Quiz
- **GET** `/questions/quiz/:quizId`
- **Response**: `[{ id, text, type, options, points, ... }]`

#### Update Question
- **PUT** `/questions/:id/update`
- **Auth**: Required (creator)
- **Body**: Same as add question
- **Response**: `{ message: "Question updated" }`

#### Delete Question
- **DELETE** `/questions/:id/delete`
- **Auth**: Required (creator)
- **Response**: `{ message: "Question deleted" }`

---

### 4. Quiz Attempt Routes (`/api/attempts/`)

#### Start Quiz Attempt
- **POST** `/attempts/start/:quizId`
- **Auth**: Required (student)
- **Response**: 
  ```json
  {
    "attemptId": "attempt_id",
    "quiz": { id, title, questions: [...], timeLimit },
    "startTime": "2024-01-15T10:00:00Z"
  }
  ```

#### Submit Quiz Attempt
- **POST** `/attempts/submit`
- **Auth**: Required (student)
- **Body**:
  ```json
  {
    "attemptId": "attempt_id",
    "responses": [
      { "questionId": "q1", "userAnswer": 0 },
      { "questionId": "q2", "userAnswer": true }
    ]
  }
  ```
- **Response**: 
  ```json
  {
    "resultId": "result_id",
    "score": 85,
    "percentage": 85,
    "message": "Quiz submitted successfully"
  }
  ```

#### Get Attempt History
- **GET** `/attempts/history`
- **Auth**: Required
- **Response**: `[{ id, quizId, status, startTime, endTime, score, ... }]`

#### Get Specific Attempt
- **GET** `/attempts/:attemptId`
- **Auth**: Required
- **Response**: `{ id, quizId, responses, startTime, status, ... }`

---

### 5. Quiz Results Routes (`/api/results/`)

#### Get Result by ID
- **GET** `/results/:resultId`
- **Auth**: Required (creator or admin)
- **Response**:
  ```json
  {
    "id": "result_id",
    "userId": "user_id",
    "quizId": "quiz_id",
    "score": 85,
    "percentage": 85,
    "correctCount": 17,
    "totalQuestions": 20,
    "timeTaken": 1800,
    "attemptDate": "2024-01-15T10:00:00Z"
  }
  ```

#### Get User Results
- **GET** `/results/user`
- **Auth**: Required
- **Query Params**:
  - `limit`: Number of results (default: 10)
  - `skip`: Offset for pagination
- **Response**: `[{ id, quizId, score, percentage, attemptDate, ... }]`

#### Get User Analytics
- **GET** `/results/user/analytics`
- **Auth**: Required
- **Response**:
  ```json
  {
    "totalAttempts": 15,
    "averageScore": 78.5,
    "passCount": 12,
    "failCount": 3,
    "bestScore": 95,
    "worstScore": 65,
    "weakAreas": ["Math", "Science"]
  }
  ```

#### Get Detailed Result
- **GET** `/results/:resultId/detailed`
- **Auth**: Required
- **Response**:
  ```json
  {
    "result": { ... },
    "questions": [
      {
        "id": "q1",
        "text": "...",
        "userAnswer": 0,
        "correctAnswer": 0,
        "isCorrect": true
      }
    ]
  }
  ```

---

### 6. Leaderboard Routes (`/api/leaderboard/`)

#### Get Global Leaderboard
- **GET** `/leaderboard/`
- **Query Params**:
  - `limit`: Number of results (default: 50)
  - `period`: "all-time", "month", "week"
- **Response**:
  ```json
  [
    {
      "rank": 1,
      "userId": "user_id",
      "userName": "John Doe",
      "totalScore": 2500,
      "quizzesCompleted": 15,
      "averageScore": 85
    }
  ]
  ```

#### Get Quiz-Specific Leaderboard
- **GET** `/leaderboard/:quizId`
- **Response**: Same as above

#### Get User Rank
- **GET** `/leaderboard/user/rank`
- **Auth**: Required
- **Response**:
  ```json
  {
    "rank": 5,
    "percentile": 95,
    "score": 1250,
    "totalUsers": 50
  }
  ```

---

### 7. AI Quiz Generation Routes (`/api/ai/`)

#### Generate AI Quiz
- **POST** `/ai/generate`
- **Auth**: Required (teacher/admin)
- **Body**:
  ```json
  {
    "topic": "World History",
    "difficulty": "medium",
    "questionCount": 5,
    "quizType": "mcq"
  }
  ```
- **Response**:
  ```json
  {
    "questions": [
      {
        "type": "mcq",
        "text": "Which year did World War II end?",
        "options": ["1943", "1944", "1945", "1946"],
        "correctAnswer": 2,
        "explanation": "World War II ended in 1945"
      }
    ]
  }
  ```

#### Preview AI Questions
- **POST** `/ai/preview`
- **Auth**: Required (teacher)
- **Body**: Same as generate
- **Response**: Same as generate (for preview before saving)

---

## Error Responses

All error responses follow this format:

```json
{
  "error": "Error message",
  "statusCode": 400,
  "details": "Additional context (optional)"
}
```

### Common Status Codes
- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden (insufficient permissions)
- `404`: Not Found
- `409`: Conflict (e.g., duplicate email)
- `500`: Server Error

---

## Authentication Flow

1. **Register**: POST `/auth/register` → Receive `accessToken` and `refreshToken`
2. **Store Tokens**: Save in localStorage (Frontend does this automatically)
3. **Make Requests**: Include `Authorization: Bearer <accessToken>` header in all requests
4. **Token Expiry**: When token expires (401 response), frontend automatically:
   - Sends `refreshToken` to `/auth/refresh-token`
   - Gets new `accessToken`
   - Retries original request

---

## Testing with Postman/Thunder Client

### Import Collection
1. Open Postman/Thunder Client
2. Create new collection: "AI Quiz Site"
3. Add requests using endpoints above

### Example: Register and Login
```
1. POST http://localhost:5000/api/auth/register
   Body: { "name": "Test", "email": "test@test.com", "password": "pass123", "confirmPassword": "pass123" }
   
2. POST http://localhost:5000/api/auth/login
   Body: { "email": "test@test.com", "password": "pass123" }
   
3. Copy accessToken from response
4. Set Authorization header: "Bearer <accessToken>"
5. Test protected endpoints
```

---

## Rate Limiting (Future)

To be implemented:
- 100 requests per minute per IP
- 1000 requests per hour per user

---

## Versioning

Current API Version: `v1.0`

Future versions will use `/api/v2/` structure for backward compatibility.

---

For more details or issues, see [SETUP.md](./SETUP.md) troubleshooting section.
