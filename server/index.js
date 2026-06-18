const express      = require('express');
const mongoose     = require('mongoose');
const cors         = require('cors');
const dotenv       = require('dotenv');
const http         = require('http');
const { Server }   = require('socket.io');
const rateLimit    = require('express-rate-limit');
const { startDeadlineReminder } = require('./utils/deadlineReminder');

dotenv.config();

const authRoutes      = require('./routes/auth');
const userRoutes      = require('./routes/users');
const taskRoutes      = require('./routes/tasks');
const teamRoutes      = require('./routes/teams');
const chatRoutes      = require('./routes/chat');
const analyticsRoutes = require('./routes/analytics');
const projectRoutes   = require('./routes/projects');
const notifRoutes     = require('./routes/notifications');
const adminRoutes     = require('./routes/admin');

const app    = express();
const server = http.createServer(app);

const ALLOWED_ORIGINS = [
  'http://localhost:3000',
  'http://localhost:5173',
  process.env.FRONTEND_ORIGIN,
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g. mobile apps, curl, Postman)
    if (!origin || ALLOWED_ORIGINS.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS blocked: origin ${origin} not allowed`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// FIX #1 — io was commented out but io.on('connection') was NOT → ReferenceError on startup
const io = new Server(server, {
  cors: { origin: ALLOWED_ORIGINS, methods: ['GET', 'POST'] }
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── FIX #14: rate limiting ───────────────────────────────────────────────────
// Broad limiter for all /api/auth/* routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { message: 'Too many requests. Please try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false
});

// Tighter limiter specifically for login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: 'Too many login attempts. Please try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false
});

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/taskify')
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// ─── FIX #5: all routes consistently under /api — AuthContext was calling localhost:4000
//     without /api prefix and the server was on port 8080, not 4000. ─────────────────
app.use('/api/auth',          authLimiter,  authRoutes);
app.use('/api/auth/login',    loginLimiter);
app.use('/api/users',         userRoutes);
app.use('/api/tasks',         taskRoutes);
app.use('/api/teams',         teamRoutes);
app.use('/api/chat',          chatRoutes);
app.use('/api/analytics',     analyticsRoutes);
app.use('/api/projects',      projectRoutes);
app.use('/api/notifications', notifRoutes);
app.use('/api/admin',         adminRoutes);

// Make io accessible inside route handlers via req.app.get('io')
app.set('io', io);

// Socket.io — real-time chat
io.on('connection', (socket) => {
  socket.on('join_room',      (roomId) => socket.join(roomId));
  socket.on('join_user_room', (userId) => socket.join(`user_${userId}`));
  socket.on('send_message',   (data)   => socket.to(data.roomId).emit('receive_message', data));
  socket.on('disconnect',     ()       => console.log('User disconnected:', socket.id));
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!', error: err.message });
});

const PORT = process.env.PORT || 8080;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  // Start deadline reminder cron job
  startDeadlineReminder();
});

module.exports = { app, io };