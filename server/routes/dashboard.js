const express = require('express');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.get('/progress', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const history = user.progressHistory || [];
    res.json({ history });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load progress' });
  }
});

module.exports = router;

