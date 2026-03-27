const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId, required: true },
  questionText: String,
  questionType: String,
  userAnswer: mongoose.Schema.Types.Mixed, // string or array
  correctAnswer: mongoose.Schema.Types.Mixed,
  isCorrect: { type: Boolean, default: false },
  pointsEarned: { type: Number, default: 0 },
  pointsPossible: { type: Number, default: 0 },
  timeTaken: { type: Number, default: 0 }, // seconds
  aiEvaluation: {
    score: Number,
    feedback: String,
    suggestions: [String],
    evaluatedAt: Date
  }
});

const resultSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  quiz: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz',
    required: true
  },
  answers: [answerSchema],
  score: {
    raw: { type: Number, default: 0 },       // points earned
    total: { type: Number, default: 0 },      // total possible
    percentage: { type: Number, default: 0 }, // percentage
    passed: { type: Boolean, default: false }
  },
  timeStats: {
    startedAt: { type: Date, required: true },
    completedAt: { type: Date },
    totalTime: { type: Number, default: 0 } // seconds
  },
  aiAnalysis: {
    overallFeedback: String,
    strengths: [String],
    weaknesses: [String],
    recommendations: [String],
    performanceLevel: {
      type: String,
      enum: ['excellent', 'good', 'average', 'below-average', 'poor'],
      default: 'average'
    },
    analyzedAt: Date
  },
  attemptNumber: { type: Number, default: 1 },
  status: {
    type: String,
    enum: ['in-progress', 'completed', 'timed-out', 'abandoned'],
    default: 'in-progress'
  }
}, { timestamps: true });

// Calculate percentage before saving
resultSchema.pre('save', function(next) {
  if (this.score.total > 0) {
    this.score.percentage = Math.round((this.score.raw / this.score.total) * 100);
  }
  next();
});

module.exports = mongoose.model('Result', resultSchema);
