import express from 'express';
import path from 'path';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import authRoutes from './routes/auth';
import userRoutes from './routes/users';

const app = express();
// ...
app.use(cors());
app.use(express.json());

import apiRoutes from './routes/api';
// ...
app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/api', apiRoutes);
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: "*", // Allow any origin for local testing
        methods: ["GET", "POST"]
    }
});
app.set('io', io);

// Connect to MongoDB
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27077/messenger-app';
mongoose.connect(MONGO_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));

const PORT = 3001;

app.use(cors());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/auth', authRoutes);

// Basic health check
app.get('/', (req, res) => {
    res.send('Messenger API is running');
});

// Start server
httpServer.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

// Socket.io connection handler
import jwt from 'jsonwebtoken';
import User from './models/User';
import Channel from './models/Channel';

import Message from './models/Message';
import ChannelMembership from './models/ChannelMembership';

// ... (existing imports)

// Socket.io connection handler
io.use(async (socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error('Authentication error'));
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super-secret-key-change-this') as { userId: string };
        socket.data.userId = decoded.userId;
        next();
    } catch (err) {
        next(new Error('Authentication error'));
    }
});

io.on('connection', async (socket) => {
    const userId = socket.data.userId;
    console.log(`User connected: ${userId}`);

    // Update DB to online
    await User.findByIdAndUpdate(userId, { isOnline: true });

    // Broadcast status to all clients
    io.emit('user_status', { userId, status: 'online' });

    // Join user to their own room for direct messaging and notifications
    socket.join(userId);

    // Join all channels the user is part of
    const userChannels = await Channel.find({
        $or: [
            { type: 'public' },
            { members: userId }
        ]
    });

    userChannels.forEach(channel => {
        socket.join(channel._id.toString());
    });

    socket.on('join_channel', (channelId) => {
        socket.join(channelId);
    });

    socket.on('typing_start', (channelId) => {
        socket.to(channelId).emit('user_typing', { userId, channelId, isTyping: true });
    });

    socket.on('typing_stop', (channelId) => {
        socket.to(channelId).emit('user_typing', { userId, channelId, isTyping: false });
    });

    // Message Status Updates
    socket.on('mark_delivered', async (messageId) => {
        try {
            const message = await Message.findByIdAndUpdate(messageId, { status: 'delivered' }, { new: true });
            if (message && message.sender) {
                // Notify sender
                io.to(message.sender.toString()).emit('message_status_update', { messageId, status: 'delivered', channelId: message.channel.toString() });
            }
        } catch (e) {
            console.error('Error marking delivered:', e);
        }
    });

    socket.on('mark_read', async (messageIds) => { // Accepts array or single ID
        const ids = Array.isArray(messageIds) ? messageIds : [messageIds];
        try {
            await Message.updateMany({ _id: { $in: ids } }, { status: 'read' });

            // We need to find the messages to know who to notify. 
            // Optimistically, we can assume they belong to the same channel/conversations.
            // For now, let's just fetch them to be safe or rely on client to send separate requests?
            // Bulk update is better. But we need to notify senders.
            const messages = await Message.find({ _id: { $in: ids } });

            messages.forEach(msg => {
                if (msg.sender) {
                    io.to(msg.sender.toString()).emit('message_status_update', { messageId: msg._id, status: 'read', channelId: msg.channel.toString() });
                }
            });
        } catch (e) {
            console.error('Error marking read:', e);
        }
    });

    socket.on('disconnect', async () => {
        console.log(`User disconnected: ${userId}`);
        // Update DB to offline
        await User.findByIdAndUpdate(userId, { isOnline: false });
        io.emit('user_status', { userId, status: 'offline' });
    });
});

export { app, io };
