const express = require('express');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Get current user profile
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({
      id: user._id,
      username: user.username,
      email: user.email,
      skillLevel: user.skillLevel,
      avatar: user.avatar,
      coins: user.coins,
      houseType: user.houseType,
      battleWins: user.battleWins,
      quizzesCompleted: user.quizzesCompleted,
      totalCoinsEarned: user.totalCoinsEarned
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load profile' });
  }
});

// Search users
router.get('/search', authMiddleware, async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.json([]);
    const users = await User.find({ username: { $regex: q, $options: 'i' } }).select('username avatar coins battleWins');
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Search failed' });
  }
});

// Update settings (avatar, skill level)
router.put('/settings', authMiddleware, async (req, res) => {
  try {
    const { avatar, skillLevel } = req.body;
    const updates = {};
    if (avatar) updates.avatar = avatar;
    if (skillLevel) updates.skillLevel = skillLevel;
    const user = await User.findByIdAndUpdate(req.userId, updates, { new: true });
    res.json({
      id: user._id,
      username: user.username,
      avatar: user.avatar,
      skillLevel: user.skillLevel
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update settings' });
  }
});

module.exports = router;

