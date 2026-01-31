"use client";

import { useEffect, useRef } from "react";

/**
 * Background service that polls inbox-check endpoint every 5 minutes
 * This runs whenever the app is open in ANY browser tab
 * The endpoint processes all users, not just the current one
 * 
 * Free alternative to Vercel Cron for MVP testing
 */
export function BackgroundInboxMonitor() {
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        const POLL_INTERVAL = 5 * 60 * 1000; // 5 minutes

        const checkInbox = async () => {
            try {
                // This endpoint processes ALL users with Gmail tokens
                const res = await fetch("/api/cron/inbox-check", {
                    method: "POST",
                    // Prevent caching
                    cache: "no-store",
                });

                if (res.ok) {
                    const data = await res.json();
                    console.log("[BackgroundMonitor] Inbox check completed:", data);
                } else {
                    console.error("[BackgroundMonitor] Inbox check failed:", res.status);
                }
            } catch (error) {
                console.error("[BackgroundMonitor] Error:", error);
            }
        };

        // Run immediately on mount, then every 5 minutes
        checkInbox();
        intervalRef.current = setInterval(checkInbox, POLL_INTERVAL);

        // Cleanup on unmount
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, []);

    // This component renders nothing - it's just for the side effect
    return null;
}
