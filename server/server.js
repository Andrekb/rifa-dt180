const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory data storage
const raffleNumbers = {};
const users = {};
const sessions = {};

// Initialize raffle numbers (1-1000)
for (let i = 1; i <= 1000; i++) {
  raffleNumbers[i] = {
    number: i,
    status: 'available', // available, reserved, purchased
    reservedBy: null,
    reservedAt: null,
    purchasedBy: null,
    purchasedAt: null
  };
}

// Helper function to check if reservation has expired (5 minutes)
const isReservationExpired = (reservedAt) => {
  if (!reservedAt) return true;
  const now = new Date();
  const reservedTime = new Date(reservedAt);
  const diffInMinutes = (now - reservedTime) / (1000 * 60);
  return diffInMinutes > 5;
};

// Helper function to clean up expired reservations
const cleanupExpiredReservations = () => {
  const now = new Date();
  Object.values(raffleNumbers).forEach(number => {
    if (number.status === 'reserved' && isReservationExpired(number.reservedAt)) {
      number.status = 'available';
      number.reservedBy = null;
      number.reservedAt = null;
    }
  });
};

// Middleware to clean up expired reservations on each request
app.use((req, res, next) => {
  cleanupExpiredReservations();
  next();
});

// API Routes

// GET /api/raffle-numbers - Get all raffle numbers with their status
app.get('/api/raffle-numbers', (req, res) => {
  res.json(Object.values(raffleNumbers));
});

// GET /api/raffle-numbers/:number - Get specific raffle number details
app.get('/api/raffle-numbers/:number', (req, res) => {
  const number = parseInt(req.params.number);
  
  // Validate number
  if (isNaN(number) || number < 1 || number > 1000) {
    return res.status(400).json({ error: 'Invalid raffle number. Must be between 1 and 1000.' });
  }
  
  const raffleNumber = raffleNumbers[number];
  if (!raffleNumber) {
    return res.status(404).json({ error: 'Raffle number not found.' });
  }
  
  res.json(raffleNumber);
});

// POST /api/raffle-numbers/:number/reserve - Reserve a number for a session
app.post('/api/raffle-numbers/:number/reserve', (req, res) => {
  const number = parseInt(req.params.number);
  const { sessionId } = req.body;
  
  // Validate input
  if (isNaN(number) || number < 1 || number > 1000) {
    return res.status(400).json({ error: 'Invalid raffle number. Must be between 1 and 1000.' });
  }
  
  if (!sessionId) {
    return res.status(400).json({ error: 'Session ID is required.' });
  }
  
  const raffleNumber = raffleNumbers[number];
  if (!raffleNumber) {
    return res.status(404).json({ error: 'Raffle number not found.' });
  }
  
  // Check if session exists
  if (!sessions[sessionId]) {
    return res.status(404).json({ error: 'Session not found.' });
  }
  
  // Check if number is already purchased
  if (raffleNumber.status === 'purchased') {
    return res.status(400).json({ error: 'This number has already been purchased.' });
  }
  
  // Check if number is already reserved by another session
  if (raffleNumber.status === 'reserved' && raffleNumber.reservedBy !== sessionId) {
    return res.status(400).json({ error: 'This number is already reserved by another user.' });
  }
  
  // If already reserved by same session, extend reservation
  if (raffleNumber.status === 'reserved' && raffleNumber.reservedBy === sessionId) {
    raffleNumber.reservedAt = new Date();
    return res.json({ message: 'Reservation extended.', raffleNumber });
  }
  
  // Reserve the number
  raffleNumber.status = 'reserved';
  raffleNumber.reservedBy = sessionId;
  raffleNumber.reservedAt = new Date();
  
  res.json({ message: 'Number reserved successfully.', raffleNumber });
});

// DELETE /api/raffle-numbers/:number/reserve - Release a reserved number
app.delete('/api/raffle-numbers/:number/reserve', (req, res) => {
  const number = parseInt(req.params.number);
  const { sessionId } = req.body;
  
  // Validate input
  if (isNaN(number) || number < 1 || number > 1000) {
    return res.status(400).json({ error: 'Invalid raffle number. Must be between 1 and 1000.' });
  }
  
  if (!sessionId) {
    return res.status(400).json({ error: 'Session ID is required.' });
  }
  
  const raffleNumber = raffleNumbers[number];
  if (!raffleNumber) {
    return res.status(404).json({ error: 'Raffle number not found.' });
  }
  
  // Check if session exists
  if (!sessions[sessionId]) {
    return res.status(404).json({ error: 'Session not found.' });
  }
  
  // Check if number is reserved by this session
  if (raffleNumber.status !== 'reserved' || raffleNumber.reservedBy !== sessionId) {
    return res.status(400).json({ error: 'This number is not reserved by your session.' });
  }
  
  // Release the reservation
  raffleNumber.status = 'available';
  raffleNumber.reservedBy = null;
  raffleNumber.reservedAt = null;
  
  res.json({ message: 'Number reservation released successfully.', raffleNumber });
});

// POST /api/raffle-numbers/:number/purchase - Complete purchase of a number
app.post('/api/raffle-numbers/:number/purchase', (req, res) => {
  const number = parseInt(req.params.number);
  const { sessionId, userId } = req.body;
  
  // Validate input
  if (isNaN(number) || number < 1 || number > 1000) {
    return res.status(400).json({ error: 'Invalid raffle number. Must be between 1 and 1000.' });
  }
  
  if (!sessionId) {
    return res.status(400).json({ error: 'Session ID is required.' });
  }
  
  if (!userId) {
    return res.status(400).json({ error: 'User ID is required.' });
  }
  
  const raffleNumber = raffleNumbers[number];
  if (!raffleNumber) {
    return res.status(404).json({ error: 'Raffle number not found.' });
  }
  
  // Check if session exists
  if (!sessions[sessionId]) {
    return res.status(404).json({ error: 'Session not found.' });
  }
  
  // Check if user exists
  if (!users[userId]) {
    return res.status(404).json({ error: 'User not found.' });
  }
  
  // Check if number is already purchased
  if (raffleNumber.status === 'purchased') {
    return res.status(400).json({ error: 'This number has already been purchased.' });
  }
  
  // Check if number is reserved by this session
  if (raffleNumber.status !== 'reserved' || raffleNumber.reservedBy !== sessionId) {
    return res.status(400).json({ error: 'This number is not reserved by your session.' });
  }
  
  // Check if reservation has expired
  if (isReservationExpired(raffleNumber.reservedAt)) {
    raffleNumber.status = 'available';
    raffleNumber.reservedBy = null;
    raffleNumber.reservedAt = null;
    return res.status(400).json({ error: 'Reservation has expired. Please reserve the number again.' });
  }
  
  // Complete the purchase
  raffleNumber.status = 'purchased';
  raffleNumber.purchasedBy = userId;
  raffleNumber.purchasedAt = new Date();
  raffleNumber.reservedBy = null;
  raffleNumber.reservedAt = null;
  
  res.json({ message: 'Number purchased successfully.', raffleNumber });
});

// POST /api/users - Create a new user
app.post('/api/users', (req, res) => {
  const { name, email, phone } = req.body;
  
  // Validate input
  if (!name || !email || !phone) {
    return res.status(400).json({ error: 'Name, email, and phone are required.' });
  }
  
  // Create new user
  const userId = uuidv4();
  const newUser = {
    id: userId,
    name,
    email,
    phone,
    createdAt: new Date()
  };
  
  users[userId] = newUser;
  
  res.status(201).json({ message: 'User created successfully.', user: newUser });
});

// POST /api/sessions - Create a new session
app.post('/api/sessions', (req, res) => {
  const { userId } = req.body;
  
  // Validate input
  if (userId && !users[userId]) {
    return res.status(404).json({ error: 'User not found.' });
  }
  
  // Create new session
  const sessionId = uuidv4();
  const newSession = {
    id: sessionId,
    userId: userId || null,
    createdAt: new Date()
  };
  
  sessions[sessionId] = newSession;
  
  res.status(201).json({ message: 'Session created successfully.', session: newSession });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// Start server
app.listen(PORT, () => {
  console.log(`Raffle server running on port ${PORT}`);
});

module.exports = app;