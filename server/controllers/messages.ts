import { Response } from 'express';
import Message from '../models/Message';
import { AuthRequest } from '../middleware/auth';
import { io } from '../index'; // For broadcasting

export const getMessages = async (req: AuthRequest, res: Response) => {
    try {
        const { channelId } = req.params;
        const messages = await Message.find({ channel: channelId } as any)
            .sort({ createdAt: 1 }) // Oldest first
            .populate('sender', 'username avatarUrl name'); // Populate basic sender info

        res.json(messages);
    } catch (error) {
        console.error('Get messages error:', error);
        res.status(500).json({ error: 'Failed to fetch messages' });
    }
};

export const sendMessage = async (req: AuthRequest, res: Response) => {
    try {
        const currentUserId = req.userId;
        const { channelId, content } = req.body;
        const files = req.files as Express.Multer.File[];

        if (!channelId || (!content && (!files || files.length === 0))) {
            return res.status(400).json({ error: 'Channel ID and content or files are required' });
        }

        const attachments = files ? files.map(file => ({
            originalName: file.originalname,
            mimeType: file.mimetype,
            filename: file.filename,
            url: `/uploads/${file.filename}`
        })) : [];

        const message = await Message.create({
            content: content || '', // Allow empty content if files exist
            sender: currentUserId,
            channel: channelId,
            attachments
        } as any);

        // Populate sender for realtime return
        await (message as any).populate('sender', 'username avatarUrl name');

        // Emit via Socket.io
        io.to(channelId).emit('new_message', message);

        res.json(message);
    } catch (error) {
        console.error('Send message error:', error);
        res.status(500).json({ error: 'Failed to send message' });
    }
};
