import { Response } from 'express';
import Channel from '../models/Channel';
import Message from '../models/Message';
import ChannelMembership from '../models/ChannelMembership';
import { AuthRequest } from '../middleware/auth';
import { io } from '../index';

// Create or return existing DM channel between current user and target user
export const createOrGetDm = async (req: AuthRequest, res: Response) => {
    try {
        const currentUserId = req.userId;
        const { targetUserId } = req.body;

        if (!targetUserId) {
            return res.status(400).json({ error: 'Target user ID is required' });
        }

        // Check if DM exists
        // We look for a channel of type 'dm' that contains BOTH users
        // Note: This logic assumes a strict 2-person DM.
        const query: any = {
            type: 'dm',
            members: { $all: [currentUserId, targetUserId] }
        };

        let channel = await Channel.findOne(query);

        if (!channel) {
            channel = await Channel.create({
                name: 'dm', // Generic name, frontend handles display name
                type: 'dm',
                members: [currentUserId, targetUserId]
            });

            // Force both users to join the new channel room if they are connected
            // We can target their specific rooms (which they joined on connect) and make them join the new channel
            if (currentUserId) io.in(currentUserId).socketsJoin(channel._id.toString());
            io.in(targetUserId).socketsJoin(channel._id.toString());
        }

        res.json(channel);
    } catch (error) {
        console.error('Create DM error:', error);
        res.status(500).json({ error: 'Failed to create/get DM channel' });
    }
};

export const getChannels = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.userId;
        // Fetch public channels OR channels where user is a member
        const query: any = {
            $or: [
                { type: 'public' },
                { members: userId }
            ]
        };
        const channels = await Channel.find(query);

        // Calculate unread counts
        const channelsWithUnread = await Promise.all(channels.map(async (channel) => {
            const membership = await ChannelMembership.findOne({ userId: userId as any, channelId: channel._id as any });
            const lastReadAt = membership ? membership.lastReadAt : new Date(0); // Default to epoch if no membership

            const unreadCount = await Message.countDocuments({
                channel: channel._id as any,
                createdAt: { $gt: lastReadAt },
                sender: { $ne: userId as any } // Don't count own messages
            });

            return {
                ...channel.toObject(),
                unreadCount
            };
        }));

        res.json(channelsWithUnread);
    } catch (error) {
        console.error('Get channels error:', error);
        res.status(500).json({ error: 'Failed to fetch channels' });
    }
}
