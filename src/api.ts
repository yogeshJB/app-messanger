import axios from 'axios';

const api = axios.create({
    baseURL: `http://${window.location.hostname}:3001`,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const fetchUsers = async () => {
    const response = await api.get('/users');
    return response.data.map((u: any) => ({ ...u, id: u._id, name: u.name || u.username }));
};

export const fetchChannels = async () => {
    const response = await api.get('/api');
    return response.data.map((c: any) => ({ ...c, id: c._id }));
};

export const createOrGetDm = async (targetUserId: string) => {
    const response = await api.post('/api/dm', { targetUserId });
    return { ...response.data, id: response.data._id };
};

export const fetchMessages = async (channelId: string) => {
    const response = await api.get(`/api/${channelId}/messages`);
    return response.data.map((m: any) => ({ ...m, id: m._id, senderId: m.sender._id || m.sender }));
};

export const sendMessage = async (channelId: string, content: string, files?: File[]) => {
    let response;
    if (files && files.length > 0) {
        const formData = new FormData();
        formData.append('channelId', channelId);
        formData.append('content', content);
        files.forEach(file => formData.append('files', file));

        response = await api.post('/api/messages', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    } else {
        response = await api.post('/api/messages', { channelId, content });
    }
    const m = response.data;
    return { ...m, attachment: m.attachments, id: m._id, senderId: m.sender._id || m.sender };
};

export const fetchMe = async () => {
    const response = await api.get('/auth/me');
    const u = response.data;
    return { ...u, id: u._id, name: u.name || u.username };
};

export default api;
