import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  quizId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz',
    required: true
  },
  type: {
    type: String,
    enum: ['mcq', 'truefalse'],
    required: true
  },
  text: {
    type: String,
    required: true
  },
  options: [{
    text: {
      type: String,
      required: true
    },
    isCorrect: {
      type: Boolean,
      default: false
    }
  }],
  correctAnswer: {
    type: String,
    required: true
  },
  explanation: {
    type: String,
    default: ''
  },
  points: {
    type: Number,
    default: 1
  },
  order: {
    type: Number,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// For true/false questions, ensure exactly 2 options
questionSchema.pre('save', function(next) {
  if (this.type === 'truefalse' && this.options.length !== 2) {
    return next(new Error('True/False questions must have exactly 2 options'));
  }
  next();
});

const Question = mongoose.model('Question', questionSchema);
export default Question;
