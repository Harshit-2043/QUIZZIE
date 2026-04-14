export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    REFRESH: '/auth/refresh-token',
    LOGOUT: '/auth/logout',
    ME: '/auth/me'
  },
  QUIZZES: {
    GET_ALL: '/quizzes',
    GET_MY: '/quizzes/my/quizzes',
    GET_ONE: (id) => `/quizzes/${id}`,
    CREATE: '/quizzes',
    UPDATE: (id) => `/quizzes/${id}`,
    DELETE: (id) => `/quizzes/${id}`,
    PUBLISH: (id) => `/quizzes/${id}/publish`
  },
  QUESTIONS: {
    CREATE: '/questions',
    UPDATE: (id) => `/questions/${id}`,
    DELETE: (id) => `/questions/${id}`,
    GET_BY_QUIZ: (quizId) => `/questions/quiz/${quizId}`
  },
  ATTEMPTS: {
    START: '/attempts/start',
    SUBMIT: (id) => `/attempts/${id}/submit`,
    GET: (id) => `/attempts/${id}`,
    HISTORY: '/attempts'
  },
  RESULTS: {
    GET: (id) => `/results/${id}`,
    GET_DETAILED: (id) => `/results/${id}/detailed`,
    GET_USER: '/results',
    ANALYTICS: '/results/analytics'
  },
  LEADERBOARD: {
    GET: '/leaderboard',
    GET_RANK: '/leaderboard/rank/my-rank'
  },
  AI: {
    PREVIEW: '/ai/generate-preview',
    GENERATE: '/ai/generate'
  }
};

export const QUIZ_DIFFICULTY = {
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard'
};

export const QUESTION_TYPE = {
  MCQ: 'mcq',
  TRUE_FALSE: 'truefalse'
};

export const ATTEMPT_STATUS = {
  IN_PROGRESS: 'in-progress',
  SUBMITTED: 'submitted',
  ABANDONED: 'abandoned'
};

export const USER_ROLES = {
  STUDENT: 'student',
  TEACHER: 'teacher',
  ADMIN: 'admin'
};

export const API_ENDPOINTS_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
