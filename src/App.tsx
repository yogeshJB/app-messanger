import { useState, useEffect, useRef } from 'react';
import { WorkspaceSwitcher } from './components/layout/WorkspaceSwitcher';
import { Sidebar } from './components/layout/Sidebar';
import { ChatArea } from './components/features/ChatArea';
import { workspaces } from './data/mock';
import type { Message, User, Channel } from './types';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import { fetchUsers, fetchChannels, fetchMessages, createOrGetDm, sendMessage } from './api';
import { io } from 'socket.io-client';

function MessengerAppContent() {
  const { isAuthenticated, logout, user: currentUser, token } = useAuth();
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(workspaces[0].id);
  const [activeChannelId, setActiveChannelId] = useState<string | null>(null);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [socketInstance, setSocketInstance] = useState<any>(null);
  const [typingUsers, setTypingUsers] = useState<Record<string, string[]>>({});
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});
  const [initialUnreadCount, setInitialUnreadCount] = useState(0);

  const unreadCountsRef = useRef(unreadCounts);
  useEffect(() => {
    unreadCountsRef.current = unreadCounts;
  }, [unreadCounts]);

  useEffect(() => {
    if (!isAuthenticated || !token) return;

    // Initialize socket
    const socket = io('http://localhost:3001', {
      auth: { token }
    });

    socket.on('connect', () => {
      console.log('Connected to socket');
      setSocketInstance(socket);
    });

    socket.on('typing_update', ({ channelId, userIds }) => {
      setTypingUsers(prev => ({
        ...prev,
        [channelId]: userIds
      }));
    });

    socket.on('user_status', ({ userId, status }) => {
      setUsers(prev => prev.map(u =>
        u.id === userId ? { ...u, isOnline: status === 'online', status: status } : u
      ));
    });

    return () => {
      socket.disconnect();
    };
  }, [isAuthenticated, token]);

  // Initial Data Fetch
  useEffect(() => {
    if (!isAuthenticated) return;

    Promise.all([fetchUsers(), fetchChannels()])
      .then(([usersData, channelsData]) => {
        setUsers(usersData);
        setChannels(channelsData);

        // Initialize unread counts
        const counts: Record<string, number> = {};
        channelsData.forEach((c: any) => {
          if (c.unreadCount) {
            counts[c.id] = c.unreadCount;
          }
        });
        setUnreadCounts(counts);
      })
      .catch(err => console.error('Failed to fetch initial data:', err));
  }, [isAuthenticated]);

  // Fetch Messages when active channel changes
  useEffect(() => {
    if (!activeChannelId) return;

    fetchMessages(activeChannelId)
      .then(msgs => setMessages(msgs))
      .catch(err => console.error('Failed to fetch messages:', err));

    if (socketInstance) {
      socketInstance.emit('join_channel', activeChannelId);

      // Capture unread count before clearing
      const currentUnread = unreadCountsRef.current[activeChannelId] || 0;
      setInitialUnreadCount(currentUnread);

      // Clear unread count for the active channel
      setUnreadCounts(prev => ({ ...prev, [activeChannelId]: 0 }));
    }
  }, [activeChannelId, socketInstance]);

  // Listen for new messages
  useEffect(() => {
    if (!socketInstance) return;

    const handleNewMessage = (msg: any) => {
      if (msg.channel === activeChannelId || msg.channelId === activeChannelId) {
        const normalized: Message = {
          ...msg,
          id: msg._id,
          senderId: msg.sender._id || msg.sender
        };
        setMessages(prev => [...prev, normalized]);

        // Mark as delivered immediately
        if (msg.sender._id !== currentUser?.id) {
          socketInstance.emit('mark_delivered', msg._id);
        }
      } else {
        const channelId = msg.channelId || msg.channel;
        const senderId = msg.sender._id || msg.sender;
        if (channelId && senderId !== currentUser?.id) {
          setUnreadCounts(prev => ({
            ...prev,
            [channelId]: (prev[channelId] || 0) + 1
          }));
        }
      }
    };

    // Message Status Update Listener (Sent/Delivered/Read confirmation from other user)
    const handleStatusUpdate = ({ messageId, status, channelId }: any) => {
      if (channelId === activeChannelId) {
        setMessages(prev => prev.map(m => m.id === messageId ? { ...m, status } : m));
      }
    };

    socketInstance.on('new_message', handleNewMessage);
    socketInstance.on('message_status_update', handleStatusUpdate);

    return () => {
      socketInstance.off('new_message', handleNewMessage);
      socketInstance.off('message_status_update', handleStatusUpdate);
    }
  }, [socketInstance, activeChannelId, currentUser?.id]);

  // Handle Marking as Read/Delivered Logic
  useEffect(() => {
    if (!socketInstance || !activeChannelId || messages.length === 0 || !currentUser) return;

    const unreadMessages = messages.filter(m =>
      m.senderId !== currentUser.id && m.status !== 'read'
    );

    if (unreadMessages.length > 0) {
      // Mark as Read if window is focused (simplified assumption since we are in the chat)
      // In a real app, track window focus.
      socketInstance.emit('mark_read', unreadMessages.map(m => m.id));
    }

  }, [messages.length, activeChannelId, socketInstance]);

  // Handle "Delivered" when receiving new message
  // Modified handleNewMessage inside the effect above or separate logic?
  // Let's modify handleNewMessage to emit 'mark_delivered' immediately for incoming messages


  const handleSendMessage = async (content: string, files?: File[]) => {
    if (!activeChannelId || !currentUser) return;
    try {
      await sendMessage(activeChannelId, content, files);
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  const handleDmSelect = async (userId: string) => {
    try {
      const channel = await createOrGetDm(userId);
      if (!channels.find(c => c.id === channel._id)) {
        setChannels(prev => [...prev, { ...channel, id: channel._id }]);
      }
      setActiveChannelId(channel._id);
    } catch (err) {
      console.error('Failed to create/get DM:', err);
    }
  };

  const activeChannelObj = channels.find(c => c.id === activeChannelId);

  if (!isAuthenticated) return <AuthPage />;

  return (
    <div className="flex h-screen bg-white overflow-hidden">
      <WorkspaceSwitcher
        workspaces={workspaces}
        activeWorkspaceId={activeWorkspaceId}
        onWorkspaceSelect={setActiveWorkspaceId}
      />
      <Sidebar
        workspaceName={workspaces.find(w => w.id === activeWorkspaceId)?.name || 'Workspace'}
        channels={channels}
        directMessages={users.filter(u => u.id !== currentUser?.id).map(u => ({
          id: u.id,
          userId: u.id,
          user: u,
        }))}
        activeChannelId={activeChannelId ?? undefined}
        onSelectChannel={setActiveChannelId}
        onSelectDm={handleDmSelect}
        currentUser={users.find(u => u.id === currentUser?.id) || currentUser!}
        unreadCounts={unreadCounts}
        allChannels={channels}
        onLogout={logout}
      />
      {activeChannelId && activeChannelObj ? (
        <ChatArea
          channel={activeChannelObj}
          messages={messages}
          users={users}
          currentUserId={currentUser?.id}
          onSendMessage={handleSendMessage}
          typingUsers={typingUsers[activeChannelId] || []}
          unreadCount={initialUnreadCount}
          onTyping={(isTyping) => {
            if (socketInstance) {
              socketInstance.emit(isTyping ? 'typing_start' : 'typing_stop', activeChannelId);
            }
          }}
        />
      ) : (
        <div className="flex-1 flex items-center justify-center text-gray-400 bg-slate-50">
          <div className="text-center">
            <h3 className="text-xl font-semibold text-slate-600 mb-2">Welcome to Messenger</h3>
            <p>Select a channel or user to start chatting</p>
          </div>
        </div>
      )}
    </div>
  );
}

function MessengerApp() {
  return (
    <AuthProvider>
      <MessengerAppContent />
    </AuthProvider>
  );
}

export default MessengerApp;
