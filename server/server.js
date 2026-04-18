const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const axios = require('axios');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Voice Translate Server Running! ✅');
});

// Translation Route
app.post('/translate', async (req, res) => {
  try {
    const { text, from, to } = req.body;
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${from}|${to}`;
    const response = await axios.get(url);
    const translated = response.data.responseData.translatedText;
    console.log(`Translated: ${text} → ${translated}`);
    res.json({ translated });
  } catch (error) {
    console.log('Translation error:', error.message);
    res.status(500).json({ error: 'Translation failed' });
  }
});

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join_room', (data) => {
    socket.join(data.room);
    socket.data.name = data.name;
    socket.data.room = data.room;
    socket.data.lang = data.lang;
    console.log(`${data.name} joined room: ${data.room}`);

    // Room-ல் உள்ள members எண்ணுங்க
    const roomMembers = io.sockets.adapter.rooms.get(data.room);
    const memberCount = roomMembers ? roomMembers.size : 0;
    console.log(`Room ${data.room} has ${memberCount} members`);

    if (memberCount > 1) {
  // 2nd person join → 2nd person-க்கே incoming call போகும்!
  socket.emit('incoming_call', {
    callerName: data.name
  });
      console.log(`✅ Incoming call sent to first user`);
    } else {
      // 1st person - காத்திருக்கட்டும்
      console.log(`⏳ First user waiting in room: ${data.room}`);
    }
  });

  // ✅ Accept Call
  socket.on('call_accepted', (data) => {
    console.log(`✅ Call accepted in room: ${data.room}`);
    io.to(data.room).emit('user_joined', {
      name: socket.data.name
    });
  });

  // ❌ Reject Call
  socket.on('call_rejected', (data) => {
    console.log(`❌ Call rejected in room: ${data.room}`);
    socket.to(data.room).emit('call_rejected');
  });

  // 🚪 Leave Room
  socket.on('leave_room', (data) => {
    socket.leave(data.room);
    socket.to(data.room).emit('user_left');
    console.log(`🚪 User left room: ${data.room}`);
  });

  // 🌐 Translation
  socket.on('translated_text', (data) => {
    socket.to(data.room).emit('receive_translation', data);
    console.log(`${data.name}: ${data.original} → ${data.translated}`);
  });

  // 🔌 Disconnect
  socket.on('disconnect', () => {
    if (socket.data.room) {
      socket.to(socket.data.room).emit('user_left');
      console.log(`User disconnected from room: ${socket.data.room}`);
    }
    console.log('User disconnected:', socket.id);
  });
});

const PORT = 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});