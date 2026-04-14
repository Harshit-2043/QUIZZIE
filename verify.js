#!/usr/bin/env node

/**
 * Quick Verification Script - Checks if all required files exist
 * Run: node verify.js (from root directory)
 */

const fs = require('fs');
const path = require('path');

const requiredFiles = [
  // Server files
  'server/server.js',
  'server/package.json',
  'server/.env',
  'server/config/database.js',
  'server/models/User.js',
  'server/models/Quiz.js',
  'server/models/Question.js',
  'server/models/QuizAttempt.js',
  'server/models/QuizResult.js',
  'server/controllers/authController.js',
  'server/controllers/quizController.js',
  'server/controllers/questionController.js',
  'server/controllers/attemptController.js',
  'server/controllers/resultController.js',
  'server/controllers/leaderboardController.js',
  'server/controllers/aiController.js',
  'server/services/authService.js',
  'server/services/scoreService.js',
  'server/services/aiService.js',
  'server/middleware/auth.js',
  'server/middleware/roleCheck.js',
  'server/middleware/errorHandler.js',
  'server/routes/auth.js',
  'server/routes/quiz.js',
  'server/routes/question.js',
  'server/routes/attempt.js',
  'server/routes/result.js',
  'server/routes/leaderboard.js',
  'server/routes/ai.js',
  
  // Client files
  'client/package.json',
  'client/.env',
  'client/vite.config.js',
  'client/public/index.html',
  'client/src/App.jsx',
  'client/src/main.jsx',
  'client/src/context/AuthContext.jsx',
  'client/src/hooks/useAuth.js',
  'client/src/services/apiClient.js',
  'client/src/services/authService.js',
  'client/src/components/Auth/Login.jsx',
  'client/src/components/Auth/Register.jsx',
  'client/src/components/Common/ProtectedRoute.jsx',
  'client/src/components/Common/Navbar.jsx',
  'client/src/pages/Dashboard/StudentDashboard.jsx',
  'client/src/pages/Dashboard/TeacherDashboard.jsx',
  'client/src/pages/Dashboard/MyQuizzes.jsx',
  'client/src/pages/Quiz/QuizList.jsx',
  'client/src/pages/Quiz/QuizAttempt.jsx',
  'client/src/pages/Quiz/QuestionRenderer.jsx',
  'client/src/pages/Quiz/QuizTimer.jsx',
  'client/src/pages/Quiz/CreateQuiz.jsx',
  'client/src/pages/Results/Results.jsx',
  'client/src/pages/Leaderboard/Leaderboard.jsx',
  'client/src/styles/globals.css',
  'client/src/utils/helpers.js',
  'client/src/utils/constants.js',
  
  // Root files
  'package.json',
  'SETUP.md',
];

console.log('\n🔍 Verifying AI Quiz Site Project Structure...\n');

let allPresent = true;
let missingFiles = [];

requiredFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  const exists = fs.existsSync(filePath);
  
  const status = exists ? '✅' : '❌';
  console.log(`${status} ${file}`);
  
  if (!exists) {
    allPresent = false;
    missingFiles.push(file);
  }
});

console.log('\n' + '='.repeat(60));

if (allPresent) {
  console.log('\n✨ SUCCESS! All required files are present.\n');
  console.log('Next steps:');
  console.log('1. npm install (from root)');
  console.log('2. Update server/.env with MongoDB URI');
  console.log('3. npm run dev (start both servers)');
  console.log('4. Follow SETUP.md testing checklist\n');
} else {
  console.log(`\n⚠️  Missing ${missingFiles.length} file(s):\n`);
  missingFiles.forEach(file => console.log(`   - ${file}`));
  console.log('\nPlease create missing files before proceeding.\n');
}

console.log('='.repeat(60) + '\n');
