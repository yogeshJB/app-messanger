import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import Channel from '../models/Channel';

const SECRET_KEY = process.env.JWT_SECRET || 'super-secret-key-change-this';

export const signup = async (req: Request, res: Response) => {
    const { email, password, username, gender } = req.body;

    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: 'User already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        // Generate avatar based on gender
        let avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`; // Fallback
        if (gender === 'male') {
            avatarUrl = `https://avatar.iran.liara.run/public/boy?username=${username}`;
        } else if (gender === 'female') {
            avatarUrl = `https://avatar.iran.liara.run/public/girl?username=${username}`;
        }

        const user = await User.create({
            email,
            passwordHash: hashedPassword,
            username,
            gender: gender || 'other',
            avatarUrl
        });

        const token = jwt.sign({ userId: user._id }, SECRET_KEY, { expiresIn: '7d' });

        // Default channels assignment
        let generalChannel = await Channel.findOne({ name: 'general' });
        if (!generalChannel) {
            generalChannel = await Channel.create({ name: 'general', type: 'public' });
        }

        if (generalChannel) {
            generalChannel.members.push(user._id);
            await generalChannel.save();
        }

        // Broadcast new user
        const io = req.app.get('io');
        io.emit('new_user', { id: user._id, email: user.email, username: user.username, name: user.username, avatarUrl: user.avatarUrl, isOnline: true });

        res.json({ token, user: { id: user._id, email: user.email, username: user.username, avatarUrl: user.avatarUrl } });
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ error: 'Failed to create user' });
    }
};

export const login = async (req: Request, res: Response) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ error: 'Invalid user' });
        }

        const validPassword = await bcrypt.compare(password, user.passwordHash);
        if (!validPassword) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign({ userId: user._id }, SECRET_KEY, { expiresIn: '7d' });
        res.json({ token, user: { id: user._id, email: user.email, username: user.username, avatarUrl: user.avatarUrl } });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Failed to login' });
    }
};

export const getMe = async (req: any, res: Response) => {
    try {
        const user = await User.findById(req.userId).select('-passwordHash');
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
}
