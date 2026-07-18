const dotenv = require('dotenv');
dotenv.config();

const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Track which document/user this socket belongs to
  let currentDoc = null;
  let currentUser = null;

  socket.on('join-document', ({ documentId, user }) => {
    currentDoc = documentId;
    currentUser = user;
    socket.join(`document:${documentId}`);

    // Tell everyone else in the room this user joined
    socket.to(`document:${documentId}`).emit('user-joined', user);
  });

  socket.on('leave-document', (documentId) => {
    socket.leave(`document:${documentId}`);
    if (currentUser) {
      socket.to(`document:${documentId}`).emit('user-left', currentUser);
    }
  });

  // Broadcast content changes to everyone else in the room except who sent it 
  socket.on('document-change', ({ documentId, content, title, user }) => {
    socket.to(`document:${documentId}`).emit('document-updated', { content, title, user });
  });

  // Broadcast "user is typing"
  socket.on('typing', ({ documentId, user }) => {
    socket.to(`document:${documentId}`).emit('user-typing', user);
  });

  socket.on('disconnect', () => {
    if (currentDoc && currentUser) {
      socket.to(`document:${currentDoc}`).emit('user-left', currentUser);
    }
    console.log('User disconnected:', socket.id);
  });
});

app.set('io', io);

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});