const express = require('express');
const Battle = require('../models/Battle');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');
const { generateQuestions } = require('../services/quizGenerator');

const router = express.Router();

// Create battle
router.post('/create', authMiddleware, async (req, res) => {
  try {
    const { opponentId, topic = 'JavaScript' } = req.body;
    const user = await User.findById(req.userId);
    const difficulty = user.skillLevel || 'Beginner';
    const questions = await generateQuestions(topic, difficulty, 5);

    const battle = await Battle.create({
      host: req.userId,
      opponent: opponentId,
      questions,
      players: [{ user: req.userId, answers: [], score: 0 }],
      status: 'waiting',
      topic
    });
    res.status(201).json(battle);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create battle' });
  }
});

// Join battle
router.post('/join', authMiddleware, async (req, res) => {
  try {
    const { battleId } = req.body;
    const battle = await Battle.findById(battleId);
    if (!battle) return res.status(404).json({ message: 'Battle not found' });
    if (battle.status !== 'waiting') return res.status(400).json({ message: 'Battle already started' });

    battle.players.push({ user: req.userId, answers: [], score: 0 });
    battle.status = 'in_progress';
    await battle.save();

    res.json(battle);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to join battle' });
  }
});

// Submit answers for a battle
router.post('/answer', authMiddleware, async (req, res) => {
  try {
    const { battleId, answers } = req.body;
    const battle = await Battle.findById(battleId);
    if (!battle) return res.status(404).json({ message: 'Battle not found' });

    const player = battle.players.find((p) => String(p.user) === String(req.userId));
    if (!player) return res.status(400).json({ message: 'Not part of this battle' });

    let score = 0;
    battle.questions.forEach((q, idx) => {
      const ans = answers[idx];
      const correct = ans === q.correctAnswer;
      if (correct) score += 1;
      player.answers.push({ questionIndex: idx, answer: ans, correct });
    });
    player.score = score;

    // If both players answered, complete the battle
    if (battle.players.length === 2 && battle.players.every((p) => p.answers.length > 0)) {
      battle.status = 'completed';
      const [p1, p2] = battle.players;
      if (p1.score !== p2.score) {
        const winnerPlayer = p1.score > p2.score ? p1 : p2;
        battle.winner = winnerPlayer.user;
        const winnerUser = await User.findById(winnerPlayer.user);
        const bonus = 50;
        winnerUser.coins += bonus;
        winnerUser.battleWins += 1;
        winnerUser.totalCoinsEarned = (winnerUser.totalCoinsEarned || 0) + bonus;
        winnerUser.progressHistory.push({
          coinsEarned: bonus,
          quizzesCompleted: 0,
          battlesWon: 1
        });
        await winnerUser.save();
      }
    }

    await battle.save();
    res.json(battle);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to submit answers' });
  }
});

// Get battle status
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const battle = await Battle.findById(req.params.id).populate('host opponent winner', 'username avatar');
    if (!battle) return res.status(404).json({ message: 'Battle not found' });
    res.json(battle);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load battle' });
  }
});

module.exports = router;

