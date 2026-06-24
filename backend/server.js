require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./src/app');

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  }
});

// Stocker les sockets connectés par userId
const connectedUsers = new Map();

io.on('connection', (socket) => {
  console.log('Socket connecté :', socket.id);

  // L'utilisateur s'identifie après connexion
  socket.on('register', (userId) => {
    connectedUsers.set(String(userId), socket.id);
    console.log(`User ${userId} enregistré → socket ${socket.id}`);
  });

  socket.on('disconnect', () => {
    for (const [userId, socketId] of connectedUsers.entries()) {
      if (socketId === socket.id) {
        connectedUsers.delete(userId);
        break;
      }
    }
    console.log('Socket déconnecté :', socket.id);
  });
});

// Rendre io et connectedUsers accessibles depuis les modules
app.set('io', io);
app.set('connectedUsers', connectedUsers);

server.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});