import { ChevronDown, Hash, Plus, LogOut } from "lucide-react";
import type { Channel, User } from "../../types";
import { cn } from "../../lib/utils";
import React from "react";

interface SidebarProps {
    channels: Channel[];
    directMessages: { id: string; userId: string; user: User; }[]; // Updated type to match App.tsx mapping
    currentUser: User;
    workspaceName: string;
    activeChannelId?: string;
    onSelectChannel: (id: string) => void;
    onSelectDm: (id: string) => void;
    typingUsers?: Record<string, string[]>;
    unreadCounts?: Record<string, number>;
    allChannels?: Channel[];
    onLogout?: () => void;
}

export function Sidebar({
    channels,
    directMessages,
    workspaceName,
    activeChannelId,
    onSelectChannel,
    onSelectDm,
    typingUsers = {},
    unreadCounts = {},
    allChannels = [],
    currentUser,
    onLogout
}: SidebarProps) {

    const [searchQuery, setSearchQuery] = React.useState("");

    // Helper to find channel ID for a DM user
    const getDmChannelId = (userId: string) => {
        return allChannels.find(c => c.type === 'dm' && c.members?.includes(userId))?.id;
    }

    const filteredChannels = channels.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()) && c.type !== 'dm');
    const filteredDms = directMessages.filter(dm => dm.user.name.toLowerCase().includes(searchQuery.toLowerCase()));

    return (
        <div className="w-[260px] flex flex-col min-w-0 bg-sidebar text-sidebar-foreground h-full shrink-0 border-r border-slate-200">
            {/* Workspace Header */}
            <div className="h-12 border-b border-sidebar-active/30 flex items-center px-4 hover:bg-sidebar-hover cursor-pointer transition-colors shrink-0">
                <h1 className="font-bold text-lg truncate flex-1">{workspaceName}</h1>
                <div className="bg-white text-sidebar-active rounded-full p-1 w-6 h-6 flex items-center justify-center text-xs font-bold">
                    <ChevronDown size={14} />
                </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-2 py-3 custom-scrollbar">
                {/* Search */}
                <div className="px-2 mb-4">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search users..."
                            className="w-full bg-sidebar-active/30 text-sidebar-foreground placeholder:text-sidebar-foreground/50 rounded px-2 py-1 text-sm border-none focus:ring-1 focus:ring-sidebar-active/50"
                            onChange={(e) => setSearchQuery(e.target.value)}
                            value={searchQuery}
                        />
                    </div>
                </div>

                {/* Sections */}
                <SidebarSection title="Channels" action={<Plus size={14} className="cursor-pointer hover:text-white" />}>
                    {filteredChannels.map(channel => (
                        <SidebarItem
                            key={channel.id}
                            isActive={!!activeChannelId && activeChannelId === channel.id}
                            unreadCount={unreadCounts[channel.id] || 0}
                            icon={<Hash size={15} className="mr-2 opacity-70" />}
                            label={channel.name}
                            onClick={() => onSelectChannel(channel.id)}
                            isTyping={typingUsers[channel.id]?.length > 0}
                        />
                    ))}
                </SidebarSection>

                <div className="h-4" />

                <SidebarSection title="Direct Messages" action={<Plus size={14} className="cursor-pointer hover:text-white" />}>
                    {filteredDms.map(dm => {
                        const channelId = getDmChannelId(dm.userId);
                        const isTyping = channelId ? typingUsers[channelId]?.some(id => id === dm.userId) : false;
                        const unreadCount = channelId ? (unreadCounts[channelId] || 0) : 0;

                        return (
                            <SidebarItem
                                key={dm.id}
                                isActive={!!activeChannelId && (activeChannelId === channelId || activeChannelId === dm.id)} // Match channel ID primarily
                                unreadCount={unreadCount}
                                imageUrl={dm.user.avatarUrl}
                                status={dm.user.status}
                                label={dm.user.name}
                                onClick={() => onSelectDm(dm.id)}
                                isTyping={isTyping}
                            />
                        )
                    })}
                </SidebarSection>
            </div>

            {/* User Footer */}
            <div className="p-2 border-t border-sidebar-active/30 bg-sidebar-active/10 shrink-0">
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <img src={currentUser?.avatarUrl} className="w-8 h-8 rounded-md bg-sidebar-active/20" />
                        <div className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border-2 border-sidebar ${currentUser?.isOnline ? 'bg-green-500' : 'bg-green-500'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="font-bold text-sm truncate">{currentUser?.name || currentUser?.username}</div>
                        <div className="text-xs text-sidebar-foreground/70 truncate flex items-center gap-1">
                            <div className={`w-2 h-2 rounded-full ${currentUser?.isOnline ? 'bg-green-500' : 'bg-slate-500'}`} />
                            <span>{currentUser?.isOnline ? 'Online' : 'Offline'}</span>
                        </div>
                    </div>
                    <button
                        onClick={onLogout}
                        className="p-2 hover:bg-sidebar-active/20 rounded-md text-sidebar-foreground/70 hover:text-white transition-colors"
                        title="Log out"
                    >
                        <LogOut size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
}

function SidebarSection({ title, children, action }: { title: string, children: React.ReactNode, action?: React.ReactNode }) {
    const [isCollapsed, setIsCollapsed] = React.useState(false);

    return (
        <div className="mb-2">
            <div className="flex items-center justify-between group px-2 mb-1 text-sidebar-foreground/70 hover:text-white transition-colors">
                <div
                    className="flex items-center text-xs font-medium cursor-pointer"
                    onClick={() => setIsCollapsed(!isCollapsed)}
                >
                    <ChevronDown size={12} className={cn("mr-1 transition-transform", isCollapsed && "-rotate-90")} />
                    <span>{title}</span>
                </div>
                {action && <div className="opacity-0 group-hover:opacity-100 transition-opacity">{action}</div>}
            </div>
            {!isCollapsed && <div className="flex flex-col gap-[1px]">{children}</div>}
        </div>
    )
}

function SidebarItem({
    label,
    icon,
    imageUrl,
    status,
    isActive,
    unreadCount,
    onClick,
    isTyping
}: {
    label: string,
    icon?: React.ReactNode,
    imageUrl?: string,
    status?: string,
    isActive?: boolean,
    unreadCount?: number,
    onClick?: () => void,
    isTyping?: boolean
}) {
    return (
        <div
            onClick={onClick}
            className={cn(
                "flex items-center px-2 py-0.5 rounded-md cursor-pointer select-none transition-colors text-sm mb-0.5",
                isActive ? "bg-sidebar-active text-white" : "text-sidebar-foreground/80 hover:bg-sidebar-hover hover:text-white",
                (unreadCount !== undefined && unreadCount > 0) && !isActive && "text-white font-bold"
            )}
        >
            {imageUrl ? (
                <div className="relative mr-2">
                    <img src={imageUrl} alt="" className="w-4 h-4 rounded-sm bg-white/10" />
                    <div className={cn(
                        "absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-sidebar",
                        status === 'online' ? 'bg-green-500' :
                            status === 'busy' ? 'bg-red-500' :
                                'bg-gray-400'
                    )} />
                </div>
            ) : (
                icon
            )}
            <div className="flex-1 min-w-0 flex items-center justify-between">
                <span className={cn("truncate", (unreadCount !== undefined && unreadCount > 0) && "font-semibold")}>{label}</span>
                <div className="flex items-center">
                    {isTyping && (
                        <span className="text-[10px] italic opacity-70 ml-2 animate-pulse mr-2">typing...</span>
                    )}
                    {(unreadCount !== undefined && unreadCount > 0) && (
                        <div className="bg-red-500 text-white text-[10px] font-bold px-1.5 h-4 rounded-full flex items-center justify-center min-w-[16px]">
                            {unreadCount}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
