const router = require('express').Router();
const Message = require('../models/Message');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// GET /api/chat/conversations  — list all people this user has chatted with
router.get('/conversations', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const messages = await Message.find({
      $or: [{ sender: userId }, { receiver: userId }]
    }).sort({ createdAt: -1 });

    const seen = new Set();
    const convos = [];
    for (const m of messages) {
      const other = m.sender.toString() === userId.toString() ? m.receiver : m.sender;
      const key = other.toString();
      if (!seen.has(key)) {
        seen.add(key);
        const otherUser = await User.findById(other).select('name role designation company isOnline lastSeen');
        const unread = await Message.countDocuments({ sender: other, receiver: userId, read: false });
        convos.push({ user: otherUser, lastMessage: m, unread });
      }
    }
    res.json(convos);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/chat/:userId  — get messages in a conversation
router.get('/:userId', protect, async (req, res) => {
  try {
    const convId = Message.getConversationId(req.user._id, req.params.userId);
    const messages = await Message.find({ conversationId: convId })
      .populate('sender', 'name role')
      .sort({ createdAt: 1 });

    // mark as read
    await Message.updateMany(
      { conversationId: convId, receiver: req.user._id, read: false },
      { read: true, readAt: new Date() }
    );
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/chat/:userId  — send message (REST fallback; socket is primary)
router.post('/:userId', protect, async (req, res) => {
  try {
    const { content } = req.body;
    const convId = Message.getConversationId(req.user._id, req.params.userId);
    const msg = await Message.create({
      conversationId: convId,
      sender: req.user._id,
      receiver: req.params.userId,
      content
    });
    const populated = await msg.populate('sender', 'name role');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/chat/mentors/list  — users can list mentors
router.get('/mentors/list', protect, async (req, res) => {
  try {
    const mentors = await User.find({ role: 'mentor' }).select('-password');
    res.json(mentors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
