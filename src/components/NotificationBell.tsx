"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Bell } from "lucide-react";

interface Notification {
    id: string;
    type: "reply_received" | "followup_sent" | "followup_reminder";
    title: string;
    message: string;
    prospect_id: string | null;
    campaign_id: string | null;
    created_at: string;
    prospect?: {
        full_name: string | null;
        email: string | null;
        platform: string;
    };
}

export function NotificationBell() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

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
    const dismissNotification = async (id: string) => {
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
                return "💬";
            case "followup_sent":
                return "📤";
            case "followup_reminder":
                return "⏰";
            default:
                return "🔔";
        }
    };

    const getTypeColor = (type: string) => {
        switch (type) {
            case "reply_received":
                return "bg-green-100 text-green-800";
            case "followup_sent":
                return "bg-blue-100 text-blue-800";
            case "followup_reminder":
                return "bg-orange-100 text-orange-800";
            default:
                return "bg-gray-100 text-gray-800";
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
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        return `${diffDays}d ago`;
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="relative w-9 h-9 rounded-full text-ink/40 hover:text-ink/80 hover:bg-white/60"
                >
                    <Bell className="w-4 h-4" />
                    {notifications.length > 0 && (
                        <span className="absolute top-1 right-1 bg-sea text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center border border-white">
                            {notifications.length > 9 ? "9+" : notifications.length}
                        </span>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="end">
                <div className="flex items-center justify-between px-4 py-3 border-b">
                    <h3 className="font-semibold">Notifications</h3>
                    {notifications.length > 0 && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs text-gray-500 hover:text-gray-700"
                            onClick={clearAll}
                        >
                            Clear all
                        </Button>
                    )}
                </div>
                <div className="max-h-96 overflow-y-auto">
                    {notifications.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                            <span className="text-2xl block mb-2">🎉</span>
                            <p>You're all caught up!</p>
                        </div>
                    ) : (
                        notifications.map((notification) => (
                            <div
                                key={notification.id}
                                className="p-3 border-b hover:bg-gray-50 transition-colors"
                            >
                                <div className="flex items-start gap-3">
                                    <span className="text-lg flex-shrink-0">
                                        {getIcon(notification.type)}
                                    </span>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span
                                                className={`text-xs px-1.5 py-0.5 rounded ${getTypeColor(
                                                    notification.type
                                                )}`}
                                            >
                                                {notification.type.replace("_", " ")}
                                            </span>
                                            <span className="text-xs text-gray-400">
                                                {formatTime(notification.created_at)}
                                            </span>
                                        </div>
                                        <p className="text-sm font-medium truncate">
                                            {notification.title}
                                        </p>
                                        <p className="text-xs text-gray-600 truncate">
                                            {notification.message}
                                        </p>
                                        <div className="flex items-center gap-2 mt-2">
                                            {notification.campaign_id && (
                                                <Link
                                                    href={`/campaign/${notification.campaign_id}`}
                                                    className="text-xs text-blue-600 hover:underline"
                                                    onClick={() => setOpen(false)}
                                                >
                                                    View Campaign
                                                </Link>
                                            )}
                                            <button
                                                onClick={() => dismissNotification(notification.id)}
                                                className="text-xs text-gray-400 hover:text-gray-600"
                                            >
                                                Dismiss
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </PopoverContent>
        </Popover>
    );
}
