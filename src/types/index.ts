export interface User {
    id: string;
    username: string;
    email: string;
    name: string;
    avatarUrl?: string; // Made optional as it might not be always present
    status: 'online' | 'offline' | 'busy' | 'away';
    isOnline?: boolean;
}

export interface Channel {
    id: string;
    name: string;
    type: 'public' | 'private' | 'dm';
    unreadCount?: number;
    members?: string[]; // IDs of members, relevant for DMs
}

export interface DirectMessage {
    id: string;
    userId: string;
    user: User;
    unreadCount?: number;
}

export interface Message {
    id: string;
    content: string;
    senderId: string;
    channelId?: string; // If in a channel
    dmId?: string; // If in a DM
    status?: 'sent' | 'delivered' | 'read';
    createdAt: string;
    reactions?: Record<string, string[]>; // emoji -> [userIds]
    attachments?: {
        originalName: string;
        mimeType: string;
        filename: string;
        url: string;
    }[];
}

export interface Workspace {
    id: string;
    name: string;
    imageUrl: string;
}
