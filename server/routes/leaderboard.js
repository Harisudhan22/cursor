const express = require('express');
const User = require('../models/User');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const byCoins = await User.find().sort({ coins: -1 }).limit(10).select('username avatar coins battleWins quizzesCompleted');
    const byWins = await User.find().sort({ battleWins: -1 }).limit(10).select('username avatar coins battleWins quizzesCompleted');
    const topLearners = await User.find().sort({ quizzesCompleted: -1 }).limit(10).select('username avatar coins battleWins quizzesCompleted');

    res.json({
      byCoins,
      byWins,
      topLearners
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load leaderboard' });
  }
});

module.exports = router;

