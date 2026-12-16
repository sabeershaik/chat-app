const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  maxHttpBufferSize: 1e7, // 10MB for gallery images
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// Simple persistent JSON store so chat history survives refreshes & restarts
const DATA_FILE = path.join(__dirname, 'chat-data.json');
let chatHistory = {}; // { [channelId]: Message[] }

try {
  if (fs.existsSync(DATA_FILE)) {
    chatHistory = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  }
} catch (err) {
  console.error('Could not load chat history, starting fresh:', err);
  chatHistory = {};
}

function saveHistory() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(chatHistory, null, 2));
  } catch (err) {
    console.error('Failed to save chat history:', err);
  }
}

const users = {}; // { [socketId]: { username, room } }

function getUsersInRoom(room) {
  return Object.values(users)
    .filter((u) => u.room === room)
    .map((u) => u.username);
}

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Join main room & load saved history
  socket.on('join_room', ({ username, room }) => {
    socket.join(room);
    users[socket.id] = { username, room };

    // Send existing history for this room to the joining user
    socket.emit('chat_history', {
      channel: room,
      messages: chatHistory[room] || [],
    });

    socket.to(room).emit('receive_message', {
      id: `${Date.now()}-sys`,
      channel: room,
      type: 'system',
      message: `${username} joined the room`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });

    io.to(room).emit('room_users', getUsersInRoom(room));
  });

  // Join/load a 1-on-1 Direct Message channel
  socket.on('join_dm', ({ dmChannel }) => {
    socket.join(dmChannel);
    socket.emit('chat_history', {
      channel: dmChannel,
      messages: chatHistory[dmChannel] || [],
    });
  });

  // Send & persist message (works for both group rooms and 1-on-1 DMs)
  socket.on('send_message', (data) => {
    const channel = data.channel || data.room;
    const msg = { ...data, channel, type: 'user', reactions: {} };

    if (!chatHistory[channel]) chatHistory[channel] = [];
    chatHistory[channel].push(msg);
    // Keep last 100 messages per channel
    if (chatHistory[channel].length > 100) {
      chatHistory[channel] = chatHistory[channel].slice(-100);
    }
    saveHistory();

    socket.to(channel).emit('receive_message', msg);
  });

  // Delete / unsend message for everyone
  socket.on('delete_message', ({ channel, messageId }) => {
    if (chatHistory[channel]) {
      chatHistory[channel] = chatHistory[channel].filter((m) => m.id !== messageId);
      saveHistory();
    }
    io.to(channel).emit('message_deleted', { channel, messageId });
  });

  // Toggle emoji reaction & persist
  socket.on('toggle_reaction', ({ channel, messageId, emoji, username }) => {
    if (chatHistory[channel]) {
      chatHistory[channel] = chatHistory[channel].map((msg) => {
        if (msg.id !== messageId) return msg;
        const current = msg.reactions?.[emoji] || [];
        const updated = current.includes(username)
          ? current.filter((u) => u !== username)
          : [...current, username];

        const reactions = { ...msg.reactions };
        if (updated.length > 0) reactions[emoji] = updated;
        else delete reactions[emoji];
        return { ...msg, reactions };
      });
      saveHistory();
    }

    socket.to(channel).emit('message_reaction', { channel, messageId, emoji, username });
  });

  socket.on('typing', ({ channel, username }) => {
    socket.to(channel).emit('user_typing', { channel, username });
  });

  socket.on('disconnect', () => {
    const user = users[socket.id];
    if (user) {
      const { username, room } = user;
      delete users[socket.id];

      socket.to(room).emit('receive_message', {
        id: `${Date.now()}-sys`,
        channel: room,
        type: 'system',
        message: `${username} left the room`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });

      io.to(room).emit('room_users', getUsersInRoom(room));
    }
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`SERVER RUNNING ON PORT ${PORT}`);
});