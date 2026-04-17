require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }
});

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Inject io into req for use in routes
app.use((req, _, next) => { req.io = io; next(); });

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/jobs', require('./routes/jobs'));

// Health check
app.get('/api/health', (_, res) => res.json({ status: 'ok', time: new Date() }));

// ── Socket.IO ──────────────────────────────────────────────
const Message = require('./models/Message');
const User = require('./models/User');
const jwt = require('jsonwebtoken');

const onlineUsers = new Map(); // userId → socketId

io.use(async (socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) return next(new Error('Authentication error'));
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.id;
    next();
  } catch { next(new Error('Invalid token')); }
});

io.on('connection', async (socket) => {
  const uid = socket.userId;
  onlineUsers.set(uid, socket.id);
  socket.join(uid); // join personal room for notifications
  await User.findByIdAndUpdate(uid, { isOnline: true });
  io.emit('user_online', uid);

  // Send message
  socket.on('send_message', async ({ receiverId, content }) => {
    try {
      const convId = Message.getConversationId(uid, receiverId);
      const msg = await Message.create({
        conversationId: convId, sender: uid, receiver: receiverId, content
      });
      const populated = await Message.findById(msg._id).populate('sender', 'name role');
      io.to(receiverId).emit('new_message', populated);
      socket.emit('message_sent', populated);
    } catch (err) {
      socket.emit('error', err.message);
    }
  });

  // Typing indicators
  socket.on('typing', ({ to }) => io.to(to).emit('user_typing', { from: uid }));
  socket.on('stop_typing', ({ to }) => io.to(to).emit('user_stop_typing', { from: uid }));

  // Disconnect
  socket.on('disconnect', async () => {
    onlineUsers.delete(uid);
    await User.findByIdAndUpdate(uid, { isOnline: false, lastSeen: new Date() });
    io.emit('user_offline', uid);
  });
});

// MongoDB + Start
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅  MongoDB connected');
    const PORT = process.env.PORT || 5000;
    server.listen(PORT, () => console.log(`🚀  Server running on http://localhost:${PORT}`));
  })
  .catch(err => { console.error('❌  MongoDB error:', err.message); process.exit(1); });
