const express = require('express');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

const SHOP_ITEMS = [
  { id: 'bed', name: 'Bed', price: 50 },
  { id: 'study_table', name: 'Study Table', price: 70 },
  { id: 'gaming_pc', name: 'Gaming PC', price: 150 },
  { id: 'plants', name: 'Plants', price: 30 },
  { id: 'lamps', name: 'Lamps', price: 40 },
  { id: 'bookshelf', name: 'Bookshelf', price: 60 }
];

router.get('/items', authMiddleware, (req, res) => {
  res.json(SHOP_ITEMS);
});

router.post('/buy', authMiddleware, async (req, res) => {
  try {
    const { itemId } = req.body;
    const item = SHOP_ITEMS.find((i) => i.id === itemId);
    if (!item) return res.status(400).json({ message: 'Invalid item' });

    const user = await User.findById(req.userId);
    if (user.coins < item.price) {
      return res.status(400).json({ message: 'Not enough coins' });
    }

    user.coins -= item.price;
    user.houseItems.push({
      name: item.name,
      type: item.id,
      position: { x: 50, y: 50 }
    });
    user.totalCoinsEarned = user.totalCoinsEarned || 0;
    await user.save();

    res.json({
      coins: user.coins,
      items: user.houseItems
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Purchase failed' });
  }
});

module.exports = router;

