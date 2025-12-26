import type { Workspace } from "../../types";
import { cn } from "../../lib/utils";
import { Plus } from "lucide-react";

interface WorkspaceSwitcherProps {
    workspaces: Workspace[];
    activeWorkspaceId: string;
    onWorkspaceSelect: (id: string) => void;
}

export function WorkspaceSwitcher({ workspaces, activeWorkspaceId, onWorkspaceSelect }: WorkspaceSwitcherProps) {
    return (
        <div className="w-[70px] bg-sidebar-active/20 flex flex-col items-center py-3 gap-3 border-r border-sidebar-active/30">
            {workspaces.map((ws) => (
                <button
                    key={ws.id}
                    onClick={() => onWorkspaceSelect(ws.id)}
                    className={cn(
                        "w-10 h-10 rounded-md overflow-hidden transition-all border-2 relative hover:scale-105 active:scale-95 group",
                        activeWorkspaceId === ws.id
                            ? "border-white shadow-md"
                            : "border-transparent opacity-70 hover:opacity-100"
                    )}
                >
                    <img src={ws.imageUrl} alt={ws.name} className="w-full h-full object-cover" />
                    {/* Tooltip hint could go here */}
                </button>
            ))}

            <button className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all">
                <Plus size={20} />
            </button>
        </div>
    );
}
