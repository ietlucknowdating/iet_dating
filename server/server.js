// Load environment variables FIRST before any other imports
import "dotenv/config"

import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';

import rateLimit from 'express-rate-limit';

// Routes
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import chatRoutes from './routes/chatRoutes.js';

// Services
import { setupChatSocket } from './socket/chatSocket.js';

// Configuration

const app = express();
app.set('trust proxy', 1);
app.use(helmet());
const PORT = process.env.PORT || 5000;

// Security & Middleware
app.use(helmet());
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());


// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100
});
app.use('/api/', limiter);

// HTTP Server & Socket.io Setup
// NOTE: We wrap Express with http.createServer to allow Socket.io to attach
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*", // Allow any origin for debugging
        methods: ["GET", "POST"]
    }
});

// Initialize Socket Handlers
setupChatSocket(io);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/chat', chatRoutes);

// Support Routes (imported dynamically to keep server.js clean)
import supportRoutes from './routes/supportRoutes.js';
app.use('/api/support', supportRoutes);

// Health Check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});

// Error Handling
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!', message: err.message });
});
console.log("MongoDB URI:" + process.env.MONGODB_URI);
// Database & Server Start
const startServer = async () => {
    try {
        const mongoUri = process.env.MONGODB_URI;

        // Attempt MongoDB connection
        // We don't await this to block server start if DB is down (optional strategy, 
        // but here we want to fail fast to show the user the error)
        await mongoose.connect(mongoUri);
        console.log('✅ Connected to MongoDB');

        // Start listening
        server.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error('\n❌ CRITICAL ERROR: DATABASE CONNECTION FAILED');
        console.error('----------------------------------------------------');
        console.error('Error Details:', error.message);
        console.error('----------------------------------------------------');
        console.error('SOLUTION:');
        console.error('1. If running locally: Start MongoDB (run "mongod")');
        console.error('2. If using cloud: Update .env with your Atlas URI');
        console.error('----------------------------------------------------\n');
        process.exit(1); // Exit to make it clear it failed
    }
};

startServer();
