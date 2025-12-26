import { Response } from 'express';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';

export const getUsers = async (req: AuthRequest, res: Response) => {
    try {
        const currentUserId = req.userId;
        const { search } = req.query;

        let query: any = { _id: { $ne: currentUserId } };

        if (search) {
            const searchRegex = new RegExp(search as string, 'i');
            query = {
                ...query,
                $or: [
                    { username: searchRegex },
                    { email: searchRegex }
                ]
            };
        }

        const users = await User.find(query).select('-passwordHash');
        res.json(users);
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
};
