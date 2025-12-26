import { motion } from "framer-motion";
import { X, MessageSquare } from "lucide-react";
import { useEffect } from "react";

interface ToastProps {
    message: string;
    senderName: string;
    onClose: () => void;
}

export function Toast({ message, senderName, onClose }: ToastProps) {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, 5000);
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            className="fixed bottom-6 right-6 z-50 max-w-sm w-full bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden pointer-events-auto"
        >
            <div className="p-4 flex items-start gap-4">
                <div className="bg-blue-100 p-2 rounded-xl text-blue-600 shrink-0">
                    <MessageSquare size={20} />
                </div>
                <div className="flex-1 min-w-0 pt-0.5">
                    <div className="flex items-center justify-between mb-1">
                        <h4 className="font-bold text-slate-800 text-sm truncate">{senderName}</h4>
                        <span className="text-xs text-slate-400">Just now</span>
                    </div>
                    <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">{message}</p>
                </div>
                <button
                    onClick={onClose}
                    className="p-1 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors -mt-1 -mr-2"
                >
                    <X size={16} />
                </button>
            </div>
            <div className="h-1 bg-blue-50 w-full overflow-hidden">
                <motion.div
                    initial={{ width: "100%" }}
                    animate={{ width: "0%" }}
                    transition={{ duration: 5, ease: "linear" }}
                    className="h-full bg-blue-500"
                />
            </div>
        </motion.div>
    );
}
