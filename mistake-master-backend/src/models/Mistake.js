const mongoose = require('mongoose');

const mistakeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  questionId: {
    type: String,
    required: true
  },
  questionStem: {
    type: String,
    required: true
  },
  correctAnswer: {
    type: String,
    required: true
  },
  userAnswer: {
    type: String,
    required: true
  },
  errorReason: {
    type: String,
    required: true
  },
  subject: {
    type: String,
    required: true
  },
  knowledgePoint: {
    type: String,
    required: true
  },
  questionType: {
    type: String,
    required: true
  },
  errorTime: {
    type: Date,
    default: Date.now
  },
  notes: {
    type: String
  },
  image: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// 索引优化
mistakeSchema.index({ userId: 1, subject: 1 });
mistakeSchema.index({ userId: 1, knowledgePoint: 1 });
mistakeSchema.index({ userId: 1, errorTime: -1 });

const Mistake = mongoose.model('Mistake', mistakeSchema);

module.exports = Mistake;