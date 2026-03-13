const express = require('express');
const User = require('../models/User');
const FriendRequest = require('../models/FriendRequest');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Send friend request
router.post('/request', authMiddleware, async (req, res) => {
  try {
    const { toUserId } = req.body;
    if (toUserId === req.userId) return res.status(400).json({ message: 'Cannot friend yourself' });

    const existing = await FriendRequest.findOne({
      from: req.userId,
      to: toUserId,
      status: 'pending'
    });
    if (existing) return res.status(400).json({ message: 'Request already sent' });

    const request = await FriendRequest.create({
      from: req.userId,
      to: toUserId
    });
    res.status(201).json(request);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to send request' });
  }
});

// Accept friend request
router.post('/accept', authMiddleware, async (req, res) => {
  try {
    const { requestId } = req.body;
    const request = await FriendRequest.findById(requestId);
    if (!request || String(request.to) !== String(req.userId)) {
      return res.status(404).json({ message: 'Request not found' });
    }
    request.status = 'accepted';
    await request.save();

    await User.findByIdAndUpdate(request.from, { $addToSet: { friends: request.to } });
    await User.findByIdAndUpdate(request.to, { $addToSet: { friends: request.from } });

    res.json({ message: 'Friend request accepted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to accept request' });
  }
});

// List friends
router.get('/list', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate('friends', 'username avatar coins battleWins');
    res.json(user.friends);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load friends' });
  }
});

// Incoming friend requests
router.get('/requests', authMiddleware, async (req, res) => {
  try {
    const requests = await FriendRequest.find({ to: req.userId, status: 'pending' }).populate('from', 'username avatar');
    res.json(requests);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load requests' });
  }
});

module.exports = router;

