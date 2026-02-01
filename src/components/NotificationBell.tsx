"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import Link from "next/link";
import {
    Bell,
    MessageCircle,
    Send,
    Clock,
    X,
    Sparkles,
    Mail
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Notification {
    id: string;
    type: "reply_received" | "followup_sent" | "followup_reminder";
    title: string;
    message: string;
    prospect_id: string | null;
    campaign_id: string | null;
    created_at: string;
    read?: boolean;
    prospect?: {
        full_name: string | null;
        email: string | null;
        platform: string;
    };
}

export function NotificationBell() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [open, setOpen] = useState(false);
    const [isHovered, setIsHovered] = useState(false);

    const fetchNotifications = useCallback(async () => {
        try {
            const res = await fetch("/api/notifications");
            if (res.ok) {
                const data = await res.json();
                setNotifications(data.notifications || []);
            }
        } catch (error) {
            console.error("Failed to fetch notifications:", error);
        }
    }, []);

    // Initial load and polling
    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000); // Poll every 30 seconds
        return () => clearInterval(interval);
    }, [fetchNotifications]);

    // Optimistic delete single notification
    const dismissNotification = async (id: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setNotifications((prev) => prev.filter((n) => n.id !== id));
        try {
            await fetch(`/api/notifications?id=${id}`, { method: "DELETE" });
        } catch (error) {
            console.error("Failed to delete notification:", error);
            fetchNotifications(); // Refresh on error
        }
    };

    // Optimistic clear all
    const clearAll = async () => {
        setNotifications([]);
        setOpen(false);
        try {
            await fetch("/api/notifications", { method: "DELETE" });
        } catch (error) {
            console.error("Failed to clear notifications:", error);
            fetchNotifications();
        }
    };

    const getIcon = (type: string) => {
        switch (type) {
            case "reply_received":
                return <MessageCircle className="w-4 h-4 text-sea" />;
            case "followup_sent":
                return <Send className="w-4 h-4 text-ocean" />;
            case "followup_reminder":
                return <Clock className="w-4 h-4 text-sun" />;
            default:
                return <Sparkles className="w-4 h-4 text-ink/60" />;
        }
    };

    const getBgColor = (type: string) => {
        switch (type) {
            case "reply_received":
                return "bg-sea/10";
            case "followup_sent":
                return "bg-ocean/10";
            case "followup_reminder":
                return "bg-sun/10";
            default:
                return "bg-ink/5";
        }
    };

    const formatTime = (dateStr: string) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return "just now";
        if (diffMins < 60) return `${diffMins}m`;
        if (diffHours < 24) return `${diffHours}h`;
        return `${diffDays}d`;
    };

    const unreadCount = notifications.length;

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                        "relative w-9 h-9 rounded-full transition-all duration-300",
                        open ? "bg-white/80 text-ink shadow-sm" : "text-ink/60 hover:text-ink hover:bg-white/60"
                    )}
                >
                    <Bell className={cn("w-4 h-4 transition-transform duration-500", open && "rotate-12 scale-110")} />
                    {unreadCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-coral rounded-full shadow-[0_0_8px_rgba(220,38,38,0.5)] animate-pulse" />
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent
                className="w-[380px] p-0 mr-4 mt-2 bg-white/80 backdrop-blur-xl border border-white/20 shadow-glass rounded-xl overflow-hidden"
                align="end"
                sideOffset={8}
            >
                <div className="flex items-center justify-between px-4 py-3 border-b border-ink/5 bg-white/50">
                    <div className="flex items-center gap-2">
                        <h3 className="font-display font-semibold text-sm text-ink">Notifications</h3>
                        {unreadCount > 0 && (
                            <span className="bg-ink/5 text-ink/60 text-[10px] font-mono px-1.5 py-0.5 rounded-full">
                                {unreadCount}
                            </span>
                        )}
                    </div>
                    {unreadCount > 0 && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-auto p-0 text-xs text-ink/40 hover:text-coral transition-colors font-medium flex items-center gap-1"
                            onClick={clearAll}
                        >
                            <span className="text-[10px] uppercase tracking-wider">Clear all</span>
                        </Button>
                    )}
                </div>

                <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                    {notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                            <div className="w-12 h-12 rounded-full bg-ink/5 flex items-center justify-center mb-3">
                                <Mail className="w-5 h-5 text-ink/20" />
                            </div>
                            <p className="text-sm font-medium text-ink/60">All caught up</p>
                            <p className="text-xs text-ink/40 mt-1 max-w-[200px]">
                                No new notifications at the moment.
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y divide-ink/5">
                            {notifications.map((notification) => (
                                <div
                                    key={notification.id}
                                    className="group relative flex items-start gap-4 p-4 hover:bg-white/60 transition-colors duration-200"
                                >
                                    {/* Icon Bubble */}
                                    <div className={cn(
                                        "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center border border-white/50 shadow-sm",
                                        getBgColor(notification.type)
                                    )}>
                                        {getIcon(notification.type)}
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0 pt-0.5">
                                        <div className="flex items-center justify-between gap-2 mb-1">
                                            <span className="text-xs font-medium text-ink/50 uppercase tracking-tight">
                                                {notification.type.replace(/_/g, " ")}
                                            </span>
                                            <span className="text-[10px] font-mono text-ink/30 whitespace-nowrap">
                                                {formatTime(notification.created_at)}
                                            </span>
                                        </div>

                                        <h4 className="text-sm font-medium text-ink leading-tight mb-1">
                                            {notification.title}
                                        </h4>
                                        <p className="text-xs text-ink/60 leading-relaxed line-clamp-2">
                                            {notification.message}
                                        </p>

                                        {notification.campaign_id && (
                                            <Link
                                                href={`/dashboard/campaign/${notification.campaign_id}`}
                                                className="inline-flex items-center gap-1 mt-2 text-xs font-medium text-sea hover:text-sea/80 transition-colors group/link"
                                                onClick={() => setOpen(false)}
                                            >
                                                View Campaign
                                                <Send className="w-3 h-3 transition-transform group-hover/link:translate-x-0.5" />
                                            </Link>
                                        )}
                                    </div>

                                    {/* Dismiss Button - Visible on Group Hover */}
                                    <button
                                        onClick={(e) => dismissNotification(notification.id, e)}
                                        className="opacity-0 group-hover:opacity-100 absolute top-2 right-2 p-1.5 rounded-full text-ink/20 hover:text-coral hover:bg-coral/10 transition-all"
                                        title="Dismiss"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </PopoverContent>
        </Popover>
    );
}
