const Conversation = require('../models/Conversation');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

const jwtSecret = process.env.JWT_SECRET;

// map userId -> socketId(s)
const onlineUsers = new Map();

module.exports = (io) => {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next();
    try {
      const payload = jwt.verify(token, jwtSecret);
      socket.userId = payload.id;
      return next();
    } catch (err) {
      return next();
    }
  });

  io.on('connection', (socket) => {
    const uid = socket.userId;
    if (uid) {
      // add socket to map (support multiple devices)
      const existing = onlineUsers.get(uid) || new Set();
      existing.add(socket.id);
      onlineUsers.set(uid, existing);

      // broadcast presence
      io.emit('user:online', { userId: uid });
    }

    socket.on('message:send', async ({ conversationId, toUserId, text }) => {
      // find or create convo if needed (client should create via /conversations/between)
      let convo;
      if (conversationId) {
        convo = await Conversation.findById(conversationId);
      } else {
        convo = await Conversation.findOne({ participants: { $all: [uid, toUserId] }});
        if (!convo) convo = await Conversation.create({ participants: [uid, toUserId], messages: [] });
      }

      const message = {
        sender: uid,
        text,
        delivered: false,
        read: false,
        createdAt: new Date()
      };

      convo.messages.push(message);
      convo.updatedAt = new Date();
      await convo.save();

      const populatedMessage = convo.messages[convo.messages.length - 1].toObject ? convo.messages[convo.messages.length - 1] : message;

      // emit to recipient sockets
      const sockets = onlineUsers.get(toUserId);
      if (sockets) {
        for (const sid of sockets) io.to(sid).emit('message:new', { conversationId: convo._id, message: populatedMessage });
        // mark delivered
        convo.messages[convo.messages.length-1].delivered = true;
        await convo.save();
      }

      // ack back to sender
      socket.emit('message:sent', { conversationId: convo._id, message: populatedMessage });
      // notify others (for last message preview updates)
      io.emit('conversation:updated', { conversationId: convo._id });
    });

    socket.on('typing:start', ({ conversationId, toUserId }) => {
      const sockets = onlineUsers.get(toUserId);
      if (sockets) for(const sid of sockets) io.to(sid).emit('typing:start', { conversationId, from: uid });
    });

    socket.on('typing:stop', ({ conversationId, toUserId }) => {
      const sockets = onlineUsers.get(toUserId);
      if (sockets) for(const sid of sockets) io.to(sid).emit('typing:stop', { conversationId, from: uid });
    });

    socket.on('message:read', async ({ conversationId, messageId }) => {
      const convo = await Conversation.findById(conversationId);
      if (!convo) return;
      const msg = convo.messages.id(messageId);
      if (msg) {
        msg.read = true;
        await convo.save();
        // notify sender
        io.emit('message:read', { conversationId, messageId });
      }
    });

    socket.on('disconnect', () => {
      if (uid) {
        const set = onlineUsers.get(uid);
        if (set) {
          set.delete(socket.id);
          if (set.size === 0) {
            onlineUsers.delete(uid);
            io.emit('user:offline', { userId: uid, lastSeen: new Date() });
            // Optionally update lastSeen in DB:
            User.findByIdAndUpdate(uid, { lastSeen: new Date() }).catch(()=>{});
          } else {
            onlineUsers.set(uid, set);
          }
        }
      }
    });
  });
};
