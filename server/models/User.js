const mongoose = require('mongoose');

const HouseItemSchema = new mongoose.Schema({
  name: String,
  type: String,
  position: {
    x: Number,
    y: Number
  }
});

const ProgressEntrySchema = new mongoose.Schema({
  date: { type: Date, default: Date.now },
  coinsEarned: { type: Number, default: 0 },
  quizzesCompleted: { type: Number, default: 0 },
  battlesWon: { type: Number, default: 0 }
});

const UserSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    skillLevel: { type: String, enum: ['Beginner', 'Intermediate', 'Expert'], default: 'Beginner' },
    avatar: { type: String, default: 'student' }, // key for avatar type
    coins: { type: Number, default: 0 },
    houseType: {
      type: String,
      enum: ['Modern House', 'Wooden Cabin', 'Futuristic House', 'Fantasy Castle', null],
      default: null
    },
    houseItems: [HouseItemSchema],
    friends: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    battleWins: { type: Number, default: 0 },
    quizzesCompleted: { type: Number, default: 0 },
    totalCoinsEarned: { type: Number, default: 0 },
    progressHistory: [ProgressEntrySchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', UserSchema);

