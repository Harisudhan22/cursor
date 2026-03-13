const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema({
  question: String,
  options: [String],
  correctAnswer: String
});

const PlayerStateSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  answers: [
    {
      questionIndex: Number,
      answer: String,
      correct: Boolean
    }
  ],
  score: { type: Number, default: 0 }
});

const BattleSchema = new mongoose.Schema(
  {
    host: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    opponent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['waiting', 'in_progress', 'completed'], default: 'waiting' },
    questions: [QuestionSchema],
    players: [PlayerStateSchema],
    winner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    topic: { type: String, default: 'JavaScript' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Battle', BattleSchema);

