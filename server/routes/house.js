const express = require('express');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Select house type (first login or change)
router.post('/select', authMiddleware, async (req, res) => {
  try {
    const { houseType } = req.body;
    const allowed = ['Modern House', 'Wooden Cabin', 'Futuristic House', 'Fantasy Castle'];
    if (!allowed.includes(houseType)) {
      return res.status(400).json({ message: 'Invalid house type' });
    }
    const user = await User.findByIdAndUpdate(req.userId, { houseType }, { new: true });
    res.json({ houseType: user.houseType });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to select house' });
  }
});

// Get house with items and avatar
router.get('/', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    res.json({
      houseType: user.houseType,
      avatar: user.avatar,
      items: user.houseItems || []
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load house' });
  }
});

// For visiting a friend's house
router.get('/user/:id', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({
      username: user.username,
      houseType: user.houseType,
      avatar: user.avatar,
      items: user.houseItems || []
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load friend house' });
  }
});

module.exports = router;

