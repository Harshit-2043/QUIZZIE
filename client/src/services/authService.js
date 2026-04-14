import apiClient from './apiClient';

export const authAPI = {
  register: (name, email, password, confirmPassword) =>
    apiClient.post('/auth/register', { name, email, password, confirmPassword }),

  login: (email, password) =>
    apiClient.post('/auth/login', { email, password }),

  refreshToken: (refreshToken) =>
    apiClient.post('/auth/refresh-token', { refreshToken }),

  logout: () =>
    apiClient.post('/auth/logout'),

  getCurrentUser: () =>
    apiClient.get('/auth/me')
};

export const quizAPI = {
  getAllQuizzes: (category, difficulty) =>
    apiClient.get('/quizzes', { params: { category, difficulty } }),

  getMyQuizzes: () =>
    apiClient.get('/quizzes/my/quizzes'),

  getQuizById: (id) =>
    apiClient.get(`/quizzes/${id}`),

  createQuiz: (data) =>
    apiClient.post('/quizzes', data),

  updateQuiz: (id, data) =>
    apiClient.put(`/quizzes/${id}`, data),

  deleteQuiz: (id) =>
    apiClient.delete(`/quizzes/${id}`),

  publishQuiz: (id) =>
    apiClient.post(`/quizzes/${id}/publish`)
};

export const questionAPI = {
  addQuestion: (data) =>
    apiClient.post('/questions', data),

  updateQuestion: (id, data) =>
    apiClient.put(`/questions/${id}`, data),

  deleteQuestion: (id) =>
    apiClient.delete(`/questions/${id}`),

  getQuestionsByQuiz: (quizId) =>
    apiClient.get(`/questions/quiz/${quizId}`)
};

export const attemptAPI = {
  startAttempt: (quizId) =>
    apiClient.post('/attempts/start', { quizId }),

  submitAttempt: (attemptId, responses) =>
    apiClient.put(`/attempts/${attemptId}/submit`, { responses }),

  getAttempt: (attemptId) =>
    apiClient.get(`/attempts/${attemptId}`),

  getAttemptHistory: (quizId) =>
    apiClient.get('/attempts', { params: { quizId } })
};

export const resultAPI = {
  getResult: (resultId) =>
    apiClient.get(`/results/${resultId}`),

  getDetailedResult: (resultId) =>
    apiClient.get(`/results/${resultId}/detailed`),

  getUserResults: (quizId, limit, page) =>
    apiClient.get('/results', { params: { quizId, limit, page } }),

  getUserAnalytics: () =>
    apiClient.get('/results/analytics')
};

export const leaderboardAPI = {
  getLeaderboard: (quizId, limit, type) =>
    apiClient.get('/leaderboard', { params: { quizId, limit, type } }),

  getUserRank: (quizId, type) =>
    apiClient.get('/leaderboard/rank/my-rank', { params: { quizId, type } })
};

export const aiAPI = {
  generatePreview: (topic, difficulty, questionCount) =>
    apiClient.post('/ai/generate-preview', { topic, difficulty, questionCount }),

  generateQuiz: (quizId, topic, difficulty, questionCount) =>
    apiClient.post('/ai/generate', { quizId, topic, difficulty, questionCount })
};
