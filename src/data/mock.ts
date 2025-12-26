import type { Channel, DirectMessage, User, Workspace } from "../types";

export const currentUser: User = {
    id: 'u1',
    username: 'yogesh',
    email: 'yogesh@example.com',
    name: 'Yogesh',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Yogesh',
    status: 'online',
};

export const users: User[] = [
    currentUser,
    {
        id: 'u2',
        username: 'sarah',
        email: 'sarah@example.com',
        name: 'Sarah Connor',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
        status: 'online',
    },
    {
        id: 'u3',
        username: 'john',
        email: 'john@example.com',
        name: 'John Doe',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
        status: 'busy',
    },
    {
        id: 'u4',
        username: 'alice',
        email: 'alice@example.com',
        name: 'Alice Smith',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice',
        status: 'offline',
    }
];

export const workspaces: Workspace[] = [
    {
        id: 'w1',
        name: 'Acme Corp',
        imageUrl: 'https://placehold.co/100x100/4A154B/FFF?text=AC',
    },
    {
        id: 'w2',
        name: 'Nebula',
        imageUrl: 'https://placehold.co/100x100/1164A3/FFF?text=NB',
    }
];

export const channels: Channel[] = [
    { id: 'c1', name: 'general', type: 'public', unreadCount: 0 },
    { id: 'c2', name: 'random', type: 'public', unreadCount: 2 },
    { id: 'c3', name: 'engineering', type: 'private', unreadCount: 0 },
    { id: 'c4', name: 'design', type: 'public', unreadCount: 5 },
];

export const directMessages: DirectMessage[] = [
    { id: 'dm1', userId: 'u2', user: users[1], unreadCount: 1 },
    { id: 'dm2', userId: 'u3', user: users[2], unreadCount: 0 },
    { id: 'dm3', userId: 'u4', user: users[3], unreadCount: 0 },
];
