const express = require('express');
const Conversation = require('../models/Conversation');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all users (except self) with last message preview
router.get('/', auth, async (req, res) => {
  const me = req.user;
  const users = await User.find({ _id: { $ne: me._id } }).select('-passwordHash').lean();

  // For each user find last message between me and them (inefficient for many users - optimize later)
  const usersWithLast = await Promise.all(users.map(async u => {
    const convo = await Conversation.findOne({ participants: { $all: [me._id, u._id] } })
      .sort({ updatedAt: -1 })
      .select('messages updatedAt')
      .lean();
    const lastMessage = convo && convo.messages.length ? convo.messages[convo.messages.length-1] : null;
    return {
      ...u,
      lastMessage,
      online: false // will be populated by socket mapping on client or via separate endpoint
    };
  }));

  res.json(usersWithLast);
});

module.exports = router;
