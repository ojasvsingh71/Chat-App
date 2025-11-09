const express = require('express');
const Conversation = require('../models/Conversation');
const auth = require('../middleware/auth');

const router = express.Router();

// Get messages for a conversation id
router.get('/:id/messages', auth, async (req, res) => {
  const convo = await Conversation.findById(req.params.id).populate('messages.sender', 'name avatar').lean();
  if (!convo) return res.status(404).json({ message: 'Conversation not found' });
  res.json(convo.messages);
});

// Create or get conversation between two users
router.post('/between', auth, async (req,res) => {
  const { otherUserId } = req.body;
  let convo = await Conversation.findOne({ participants: { $all: [req.user._id, otherUserId] }});
  if(!convo) {
    convo = await Conversation.create({ participants: [req.user._id, otherUserId], messages: [] });
  }
  res.json(convo);
});

module.exports = router;
