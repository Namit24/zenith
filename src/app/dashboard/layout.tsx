"use client";

import { Sidebar } from "@/components/dashboard/Sidebar";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Loader2 } from "lucide-react";

interface UserStatus {
    hasProfile: boolean;
    gmailConnected: boolean;
    loading: boolean;
}

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const isSettingsPage = pathname === "/dashboard/settings";
    const [userStatus, setUserStatus] = useState<UserStatus>({
        hasProfile: false,
        gmailConnected: false,
        loading: true,
    });

    useEffect(() => {
        checkUserStatus();
    }, []);

    const checkUserStatus = async () => {
        try {
            const res = await fetch("/api/user-info");
            const data = await res.json();
            setUserStatus({
                hasProfile: !!(data.userInfo?.about_me),
                gmailConnected: data.gmailConnected || false,
                loading: false,
            });
        } catch (error) {
            console.error("Failed to check user status:", error);
            setUserStatus(prev => ({ ...prev, loading: false }));
        }
    };

    // Show loading state
    if (userStatus.loading) {
        return (
            <div className="bg-paper text-ink font-display antialiased h-screen flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-sea" />
            </div>
        );
    }

    // Redirect non-onboarded users to settings (except if already on settings)
    const needsOnboarding = !userStatus.hasProfile || !userStatus.gmailConnected;
    if (needsOnboarding && !isSettingsPage) {
        // Use window.location for client-side redirect
        if (typeof window !== "undefined") {
            window.location.href = "/dashboard/settings";
        }
        return (
            <div className="bg-paper text-ink font-display antialiased h-screen flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-sea" />
            </div>
        );
    }

    return (
        <div className="bg-paper text-ink font-display antialiased selection:bg-ink selection:text-white h-screen flex flex-col overflow-hidden">

            {/* Noise Overlay */}
            <div className="grain"></div>

            {/* Global Grid Lines */}
            <div className="fixed inset-0 pointer-events-none z-0 opacity-[0.05] flex justify-between px-6 md:px-12 max-w-[1400px] mx-auto">
                <div className="w-px h-full bg-ink"></div>
                <div className="w-px h-full bg-ink hidden md:block"></div>
                <div className="w-px h-full bg-ink hidden lg:block"></div>
                <div className="w-px h-full bg-ink hidden md:block"></div>
                <div className="w-px h-full bg-ink"></div>
            </div>

            {/* Navigation */}
            <nav className="fixed top-0 left-0 w-full z-40 border-b border-white/10 bg-ink/90 backdrop-blur-md transition-colors duration-300">
                <div className="mx-auto flex h-20 max-w-[1400px] items-center justify-between px-6 md:px-12">
                    <div className="flex items-center gap-4">
                        <button className="md:hidden text-white/60 hover:text-white transition-colors">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 6h16M4 12h16M4 18h16" /></svg>
                        </button>

                        <Link href="/" className="group flex items-center gap-3">
                            <Image
                                src="/assets/catalyst_text.svg"
                                alt="Catalyst"
                                width={120}
                                height={32}
                                className="h-8 w-auto transition-opacity group-hover:opacity-80"
                                priority
                            />
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Main Layout Wrapper */}
            <div className="flex h-screen pt-20 overflow-hidden relative z-10">
                <Sidebar />

                <main className="flex-1 flex flex-col relative z-10 overflow-y-auto h-full scrollbar-hide">
                    {/* Background Blob for pages */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-sea/10 to-transparent blur-[100px] rounded-full pointer-events-none animate-pulse-slow"></div>

                    <div className="w-full px-6 relative flex justify-center flex-1">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
