import { format, isToday, isYesterday, isSameDay } from "date-fns";
import type { Channel, Message, User } from "../../types";
import { Hash, Info, Search, Smile, Paperclip, Send, Plus, X, Calendar, Check } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import EmojiPicker, { type EmojiClickData } from 'emoji-picker-react';

interface ChatAreaProps {
    channel: Channel;
    messages: Message[];
    users: User[];
    currentUserId?: string;
    onSendMessage: (content: string, files?: File[]) => void;
    typingUsers?: string[]; // IDs of users typing
    onTyping?: (isTyping: boolean) => void;
    unreadCount?: number;
}

export function ChatArea({ channel, messages, users, currentUserId, onSendMessage, typingUsers = [], onTyping, unreadCount = 0 }: ChatAreaProps) {
    const [inputValue, setInputValue] = useState("");
    const [showProfile, setShowProfile] = useState<User | null>(null);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

    const typingTimeoutRef = useRef<any>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Auto-scroll logic
    useEffect(() => {
        if (unreadCount > 0) {
            // If there are unread messages, wait a tick for render then scroll to marker
            setTimeout(() => {
                const marker = document.querySelector('.unread-divider');
                if (marker) {
                    marker.scrollIntoView({ behavior: 'smooth', block: 'center' });
                } else {
                    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
                }
            }, 100);
        } else {
            // Default: Scroll to bottom
            messagesEndRef.current?.scrollIntoView({ behavior: 'auto' });
        }
    }, [channel.id, messages.length, unreadCount]);

    // Determine context (DM vs Channel) to use in effects
    const isDm = channel.type === 'dm';
    const otherMemberId = isDm && channel.members && currentUserId
        ? channel.members.find((id: string) => id !== currentUserId)
        : null;

    const otherUser = otherMemberId
        ? users.find(u => u.id === otherMemberId)
        : (isDm ? users.find(u => u.username === channel.name || u.name === channel.name) : undefined);

    // Auto-update profile sidebar if open
    useEffect(() => {
        if (showProfile) {
            if (isDm && otherUser) {
                setShowProfile(otherUser);
            } else if (!isDm) {
                // Option: Close or show generic/first user? 
                // User asked to "update the use profile preview"
                // If moving from DM A -> DM B, it updates.
                // If moving from DM A -> Channel, likely should close or show something relevant.
                // Let's close it for channels to avoid confusion, or keep it if it was a user profile that is also in the channel?
                // Safest is to close if we can't determine who to show.
                setShowProfile(null);
            }
        }
    }, [channel.id, otherUser]);

    const handleSend = async () => {
        if (!inputValue.trim() && selectedFiles.length === 0) return;

        // If we have files, we need to handle it differently. 
        // Ideally onSendMessage should accept files, but since it's a prop, we might need to change the prop signature or handle it here if onSendMessage is just a wrapper.
        // Assuming onSendMessage is passed from App.tsx, we need to update App.tsx first? No, I already updated api.ts but not App.tsx handleSendMessage.
        // Wait, I need to update App.tsx handleSendMessage signature first or cast it.
        // Let's assume onSendMessage in Props will be updated.
        // Actually, let's fix the prop in this file first.

        // @ts-ignore - Temporary ignore until App.tsx is updated
        onSendMessage(inputValue, selectedFiles);

        setInputValue("");
        setSelectedFiles([]);
        setShowEmojiPicker(false);

        if (onTyping) {
            onTyping(false);
            if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        }
    };

    const handleEmojiClick = (emojiData: EmojiClickData) => {
        setInputValue(prev => prev + emojiData.emoji);
        setShowEmojiPicker(false);
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setSelectedFiles(Array.from(e.target.files));
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setInputValue(e.target.value);

        if (onTyping) {
            onTyping(true);

            // Debounce broadcast of "stop"
            if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = setTimeout(() => {
                onTyping(false);
            }, 2000); // Stop typing after 2 seconds of inactivity
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const activeTypingNames = typingUsers
        .filter(id => id !== currentUserId)
        .map(id => users.find(u => u.id === id)?.name || 'Someone')
        .slice(0, 3);

    const [showDateFilter, setShowDateFilter] = useState(false);
    const [dateRange, setDateRange] = useState<{ start: string, end: string }>({ start: '', end: '' });

    const toggleDateFilter = () => setShowDateFilter(!showDateFilter);

    const scrollToDate = (date: Date) => {
        // Find the first message after or on this date
        const targetMsgIndex = messages.findIndex(m => new Date(m.createdAt) >= date);
        if (targetMsgIndex !== -1) {
            // We need a way to scroll to this message. 
            // Since we map messages, we can try to find the element by ID or index.
            // Existing code: <div key={msg.id} ...>
            // We can assume ID is present.
            const msgId = messages[targetMsgIndex].id;
            const el = document.getElementById(`msg-${msgId}`);
            if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            } else {
                // Determine if it's near top or bottom if element not rendered? 
                // Virtualization isn't used here, so it should be rendered.
                // But wait, the ID might not be set on the div yet in previous code.
                // Let's check the render loop.
            }
        } else {
            // If date is in future, scroll to bottom. If in past before all messages, scroll to top.
            if (date > new Date()) messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
            else {
                // Scroll to top
                const container = messagesEndRef.current?.parentElement;
                if (container) container.scrollTo({ top: 0, behavior: 'smooth' });
            }
        }
        setShowDateFilter(false);
    };

    const handleDateOption = (option: 'recent' | 'week' | 'month' | 'beginning' | 'range') => {
        const now = new Date();
        switch (option) {
            case 'recent':
                messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
                setShowDateFilter(false);
                break;
            case 'week':
                scrollToDate(new Date(now.setDate(now.getDate() - 7)));
                break;
            case 'month':
                scrollToDate(new Date(now.setMonth(now.getMonth() - 1)));
                break;
            case 'beginning':
                // Scroll to top container
                const container = messagesEndRef.current?.parentElement;
                if (container) container.scrollTo({ top: 0, behavior: 'smooth' });
                setShowDateFilter(false);
                break;
            case 'range':
                // logic handled in UI for custom range form submission
                break;
        }
    };

    const applyCustomRange = () => {
        if (dateRange.start) {
            scrollToDate(new Date(dateRange.start));
        }
    };

    return (
        <div className="flex flex-1 min-w-0 h-full relative">
            <div className="flex flex-col h-full w-full">
                {/* Header */}
                <div className="h-16 px-6 border-b border-slate-100 flex items-center justify-between bg-white shrink-0 z-20">
                    <div className="flex items-center gap-3 overflow-hidden">
                        {channel.type === 'public' ? (
                            <Hash size={20} className="mr-2 text-slate-400" />
                        ) : (
                            <div className={`w-2 h-2 rounded-full mr-2 ${otherUser?.isOnline ? 'bg-green-500' : 'bg-slate-300'}`}></div>
                        )}
                        <span className="font-bold text-slate-800 text-lg truncate">
                            {isDm && otherUser ? (otherUser.name || otherUser.username) : channel.name}
                        </span>
                    </div>

                    <div className="flex items-center gap-4 text-slate-400 relative">
                        <button className="hover:text-slate-600 transition-colors"><Search size={20} /></button>

                        {/* Date Navigation */}
                        <div className="relative">
                            <button
                                onClick={toggleDateFilter}
                                className={`hover:text-slate-600 transition-colors ${showDateFilter ? 'text-blue-500' : ''}`}
                                title="Jump to Date"
                            >
                                <Calendar size={20} />
                            </button>

                            <AnimatePresence>
                                {showDateFilter && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 10 }}
                                        className="absolute top-full right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-100 p-2 z-50"
                                    >
                                        <div className="text-xs font-semibold text-slate-400 px-3 py-2 uppercase tracking-wider">Date Navigation</div>
                                        <button onClick={() => handleDateOption('recent')} className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg transition-colors">Most Recent</button>
                                        <button onClick={() => handleDateOption('week')} className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg transition-colors">Last Week</button>
                                        <button onClick={() => handleDateOption('month')} className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg transition-colors">Last Month</button>
                                        <button onClick={() => handleDateOption('beginning')} className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg transition-colors">The Very Beginning</button>

                                        <div className="border-t border-slate-100 my-1"></div>

                                        <div className="px-3 py-2">
                                            <div className="text-xs font-medium text-slate-600 mb-2">Jump to Range</div>
                                            <div className="space-y-2">
                                                <input
                                                    type="date"
                                                    className="w-full text-xs p-1.5 border border-slate-200 rounded outline-none focus:border-blue-400"
                                                    value={dateRange.start}
                                                    onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                                                />
                                                <button
                                                    onClick={applyCustomRange}
                                                    className="w-full bg-blue-500 text-white text-xs py-1.5 rounded hover:bg-blue-600 transition-colors"
                                                >
                                                    Go to Date
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        <button
                            onClick={() => {
                                if (isDm && otherUser) {
                                    setShowProfile(otherUser);
                                } else {
                                    // setShowProfile(users[0]); // Don't show random user for logic safety
                                    setShowProfile(null);
                                }
                            }}
                            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                        >
                            <Info size={20} />
                        </button>
                    </div>
                </div>


                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {messages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-80">
                            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
                                <span className="text-4xl">👋</span>
                            </div>
                            <h3 className="text-lg font-semibold text-slate-600 mb-1">No messages yet</h3>
                            <p className="text-sm">Start the conversation!</p>
                        </div>
                    ) : (
                        messages.map((msg, i) => {
                            const sender = users.find(u => u.id === msg.senderId) || { name: 'Unknown', avatarUrl: '', id: '?' } as User;
                            const isMe = msg.senderId === currentUserId;
                            const isSequential = i > 0 && messages[i - 1].senderId === msg.senderId;

                            // Calculate if this is the first unread message
                            const firstUnreadIndex = messages.length - (unreadCount || 0);
                            const isFirstUnread = i === firstUnreadIndex && (unreadCount || 0) > 0;

                            // Date Separator Logic
                            const isNewDay = i === 0 || !isSameDay(new Date(msg.createdAt), new Date(messages[i - 1].createdAt));
                            let dateLabel = '';
                            if (isNewDay) {
                                const date = new Date(msg.createdAt);
                                if (isToday(date)) dateLabel = 'Today';
                                else if (isYesterday(date)) dateLabel = 'Yesterday';
                                else dateLabel = format(date, 'MMMM d, yyyy');
                            }

                            return (
                                <div key={msg.id} id={`msg-${msg.id}`} className="flex flex-col">
                                    {isNewDay && (
                                        <div className="flex items-center justify-center my-6">
                                            <div className="bg-slate-100 text-slate-500 text-xs font-medium px-4 py-1 rounded-full shadow-sm border border-slate-200">
                                                {dateLabel}
                                            </div>
                                        </div>
                                    )}

                                    {isFirstUnread && (
                                        <div className="flex items-center my-6 unread-divider">
                                            <div className="flex-1 h-px bg-red-200"></div>
                                            <div className="px-4 py-1 bg-red-50 text-red-500 text-xs font-bold rounded-full border border-red-200 shadow-sm mx-4">
                                                New Messages
                                            </div>
                                            <div className="flex-1 h-px bg-red-200"></div>
                                        </div>
                                    )}

                                    <div className={`flex group ${isSequential && !isNewDay && !isFirstUnread ? 'mt-1' : 'mt-4'} ${isMe ? 'justify-end' : ''}`}>
                                        {!isMe && (!isSequential || isNewDay || isFirstUnread) && (
                                            <div className="w-10 h-10 shrink-0 mr-3">
                                                <img src={sender?.avatarUrl} className="w-full h-full rounded-lg bg-slate-100 object-cover shadow-sm" />
                                            </div>
                                        )}
                                        {!isMe && (isSequential && !isNewDay && !isFirstUnread) && <div className="w-13 mr-0" />}

                                        <div className={`flex flex-col max-w-[70%] ${isMe ? 'items-end' : 'items-start'}`}>
                                            {(!isSequential || isNewDay || isFirstUnread) && !isMe && (
                                                <div className="flex items-baseline mb-1 ml-1">
                                                    <span className="font-bold text-slate-700 mr-2 text-sm">{sender?.name}</span>
                                                    <span className="text-[10px] text-slate-400">{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                </div>
                                            )}
                                            {/* My Message Status */}
                                            {isMe && !isSequential && (
                                                <div className="flex items-center justify-end mb-1 mr-1 gap-1">
                                                    <span className="text-[10px] text-slate-400">{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                    {msg.status === 'read' ? (
                                                        <div className="flex text-blue-500"><Check size={12} /><Check size={12} className="-ml-1" /></div>
                                                    ) : msg.status === 'delivered' ? (
                                                        <div className="flex text-slate-400"><Check size={12} /><Check size={12} className="-ml-1" /></div>
                                                    ) : (
                                                        <Check size={12} className="text-slate-300" />
                                                    )}
                                                </div>
                                            )}
                                            <div className={`px-4 py-2.5 rounded-2xl shadow-sm text-sm leading-relaxed ${isMe
                                                ? 'bg-blue-600 text-white rounded-tr-sm'
                                                : isFirstUnread || (i > firstUnreadIndex)
                                                    ? 'bg-red-50 border border-red-100 text-slate-800 rounded-tl-sm' // Highlight unread
                                                    : 'bg-white border border-slate-100 text-slate-800 rounded-tl-sm'
                                                } transition-colors duration-1000`}>

                                                {msg.attachments?.map((att, idx) => (
                                                    <div key={idx} className="mb-2">
                                                        {att.mimeType.startsWith('image/') ? (
                                                            <img src={`http://localhost:3001${att.url}`} alt={att.originalName} className="max-w-full rounded-lg" />
                                                        ) : att.mimeType.startsWith('video/') ? (
                                                            <video src={`http://localhost:3001${att.url}`} controls className="max-w-full rounded-lg bg-black" />
                                                        ) : att.mimeType.startsWith('audio/') ? (
                                                            <audio src={`http://localhost:3001${att.url}`} controls className="w-full" />
                                                        ) : (
                                                            <a href={`http://localhost:3001${att.url}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 underline">
                                                                <Paperclip size={14} />
                                                                {att.originalName}
                                                            </a>
                                                        )}
                                                    </div>
                                                ))}

                                                {msg.content}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )
                        })
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Typing Indicator */}
                {activeTypingNames.length > 0 && (
                    <div className="px-6 py-1 text-xs text-slate-400 italic">
                        {activeTypingNames.join(', ')} {activeTypingNames.length === 1 ? 'is' : 'are'} typing...
                    </div>
                )}

                {/* Input */}
                <div className="p-6 pt-2">
                    {/* File Preview */}
                    {selectedFiles.length > 0 && (
                        <div className="flex gap-2 mb-2 overflow-x-auto p-2">
                            {selectedFiles.map((file, i) => (
                                <div key={i} className="relative bg-slate-100 rounded-lg p-2 flex items-center gap-2 border border-slate-200">
                                    <span className="text-xs truncate max-w-[100px]">{file.name}</span>
                                    <button onClick={() => setSelectedFiles(prev => prev.filter((_, idx) => idx !== i))} className="text-slate-400 hover:text-red-500">
                                        <X size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Emoji Picker */}
                    <AnimatePresence>
                        {showEmojiPicker && (
                            <div className="absolute bottom-24 left-6 z-50">
                                <div className="fixed inset-0" onClick={() => setShowEmojiPicker(false)}></div>
                                <div className="relative z-50 shadow-2xl rounded-xl">
                                    <EmojiPicker onEmojiClick={handleEmojiClick} />
                                </div>
                            </div>
                        )}
                    </AnimatePresence>

                    <div className="border border-slate-200 rounded-2xl shadow-sm bg-white focus-within:ring-2 focus-within:ring-blue-100 focus-within:border-blue-400 transition-all overflow-hidden">
                        <textarea
                            value={inputValue}
                            onChange={handleInputChange}
                            onKeyDown={handleKeyDown}
                            className="w-full max-h-60 min-h-[60px] p-4 resize-none outline-none text-slate-800 bg-transparent placeholder:text-slate-400"
                            placeholder={`Message ${isDm ? (otherUser ? otherUser.name : 'user') : '#' + channel.name}`}
                        />
                        <div className="flex items-center justify-between p-2 bg-slate-50/50 border-t border-slate-100">
                            <div className="flex items-center gap-1">
                                <input
                                    type="file"
                                    multiple
                                    className="hidden"
                                    ref={fileInputRef}
                                    onChange={handleFileSelect}
                                />
                                <button className="p-2 hover:bg-slate-200/50 rounded-full text-slate-500 transition-colors"><Plus size={18} /></button>
                                <div className="w-px h-4 bg-slate-300 mx-1" />
                                <button
                                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                                    className={`p-2 hover:bg-slate-200/50 rounded-full transition-colors ${showEmojiPicker ? 'text-blue-500 bg-blue-50' : 'text-slate-500'}`}
                                >
                                    <Smile size={18} />
                                </button>
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="p-2 hover:bg-slate-200/50 rounded-full text-slate-500 transition-colors"
                                >
                                    <Paperclip size={18} />
                                </button>
                            </div>
                            <button
                                onClick={handleSend}
                                disabled={!inputValue.trim() && selectedFiles.length === 0}
                                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white p-2 rounded-xl transition-all flex items-center gap-2 shadow-md shadow-blue-200"
                            >
                                <Send size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            {/* Profile Sidebar */}
            <AnimatePresence>
                {showProfile && (
                    <motion.div
                        initial={{ x: '100%', opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: '100%', opacity: 0 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="w-80 bg-white border-l border-slate-200 shadow-xl z-20 absolute right-0 top-0 bottom-0 flex flex-col"
                    >
                        <div className="h-16 border-b flex items-center justify-between px-6 bg-slate-50/50">
                            <h3 className="font-bold text-slate-700">Profile</h3>
                            <button onClick={() => setShowProfile(null)} className="p-2 hover:bg-slate-200 rounded-full text-slate-500">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6 flex flex-col items-center">
                            <img src={showProfile.avatarUrl} className="w-32 h-32 rounded-full border-4 border-slate-100 shadow-lg mb-4" />
                            <h2 className="text-xl font-bold text-slate-800">{showProfile.name}</h2>
                            <p className="text-slate-500 text-sm mb-6">@{showProfile.username}</p>

                            <div className="w-full space-y-4">
                                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Email</label>
                                    <div className="text-slate-700">{showProfile.email}</div>
                                </div>
                                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Status</label>
                                    <div className="flex items-center gap-2">
                                        <div className={`w-2 h-2 rounded-full ${showProfile.isOnline ? 'bg-green-500' : 'bg-slate-400'}`} />
                                        <span className="text-slate-700 capitalize">{showProfile.isOnline ? 'Online' : 'Offline'}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div >
    );
}
