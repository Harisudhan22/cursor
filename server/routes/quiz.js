const express = require('express');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');
const { generateQuestions } = require('../services/quizGenerator');

const router = express.Router();

// Start a solo quiz
router.post('/start', authMiddleware, async (req, res) => {
  try {
    const { topic = 'JavaScript' } = req.body;
    const user = await User.findById(req.userId);
    const difficulty = user.skillLevel || 'Beginner';

    const questions = await generateQuestions(topic, difficulty, 5);

    res.json({ questions, difficulty, topic });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to generate quiz' });
  }
});

// Submit quiz (coins reward)
router.post('/submit', authMiddleware, async (req, res) => {
  try {
    const { questions, answers } = req.body;
    if (!Array.isArray(questions) || !Array.isArray(answers)) {
      return res.status(400).json({ message: 'Invalid payload' });
    }

    let correctCount = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] && answers[idx] === q.correctAnswer) {
        correctCount += 1;
      }
    });

    const baseCoins = 10;
    const reward = baseCoins * correctCount;

    const user = await User.findById(req.userId);
    user.coins += reward;
    user.totalCoinsEarned = (user.totalCoinsEarned || 0) + reward;
    user.quizzesCompleted = (user.quizzesCompleted || 0) + 1;
    user.progressHistory.push({
      coinsEarned: reward,
      quizzesCompleted: 1,
      battlesWon: 0
    });
    await user.save();

    res.json({ correctCount, reward, coins: user.coins });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to submit quiz' });
  }
});

module.exports = router;

