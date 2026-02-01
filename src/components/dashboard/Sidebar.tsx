"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Plus, Settings, History, Mic, MicOff, Volume2, VolumeX } from "lucide-react";
import { useVoice } from "@/components/VoiceContext";

interface Campaign {
    id: string;
    name: string;
    query: string;
    status: string;
    created_at: string;
}

export function Sidebar() {
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const pathname = usePathname();
    const { isVoiceEnabled, toggleVoice } = useVoice();

    useEffect(() => {
        fetchCampaigns();

        // Listen for campaign deletions to refresh the list
        const handleCampaignDeleted = () => {
            fetchCampaigns();
        };
        window.addEventListener('campaign-deleted', handleCampaignDeleted);
        
        return () => {
            window.removeEventListener('campaign-deleted', handleCampaignDeleted);
        };
    }, []);

    const fetchCampaigns = async () => {
        try {
            const res = await fetch("/api/campaigns");
            const data = await res.json();
            if (data.campaigns) {
                setCampaigns(data.campaigns);
            }
        } catch (error) {
            console.error("Failed to load campaigns", error);
        }
    };

    return (
        <aside className="w-80 h-full border-r border-ink/5 bg-white/30 backdrop-blur-sm flex flex-col md:relative absolute z-30 -translate-x-full md:translate-x-0" id="sidebar">
            {/* Header */}
            <div className="p-4 border-b border-ink/5 flex justify-between items-center bg-white/40">
                <span className="text-xs font-mono text-ink font-bold uppercase tracking-widest">History</span>
                <Link
                    href="/dashboard"
                    className="text-ink/40 hover:text-sea transition-colors p-1 hover:bg-black/5 rounded group"
                    title="New Prompt"
                >
                    <Plus className="w-4 h-4 transition-transform group-hover:rotate-90" />
                </Link>
            </div>

            {/* History List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {campaigns.length === 0 && (
                    <div className="text-sm text-ink/30 text-center py-4">No recent history</div>
                )}

                {campaigns.map((campaign) => (
                    <Link
                        key={campaign.id}
                        href={`/dashboard/campaign/${campaign.id}`}
                        className={`block group p-3 rounded-lg border transition-all ${pathname === `/dashboard/campaign/${campaign.id}`
                            ? "bg-white/80 border-ink/5 shadow-sm border-l-4 border-l-sea"
                            : "hover:bg-white/50 border-transparent hover:border-ink/5 opacity-80 hover:opacity-100"
                            }`}
                    >
                        <h3 className="text-sm font-medium text-ink truncate font-display">{campaign.query}</h3>
                        <div className="flex justify-between items-center mt-2">
                            <span className="text-xs text-ink/60 font-mono">
                                {new Date(campaign.created_at).toLocaleDateString()}
                            </span>
                            {campaign.status === "running" && (
                                <span className="w-1.5 h-1.5 rounded-full bg-sea shadow-[0_0_8px_rgba(13,148,136,0.6)] animate-pulse"></span>
                            )}
                        </div>
                    </Link>
                ))}
            </div>

            {/* Bottom Actions */}
            <div className="p-4 border-t border-ink/5 bg-white/40 backdrop-blur-md flex items-center justify-around">

                {/* Notification Bell */}
                <div className="flex items-center justify-center">
                    <NotificationBell />
                </div>

                {/* Voice Toggle */}
                <button
                    onClick={toggleVoice}
                    className={`w-9 h-9 flex items-center justify-center rounded-full transition-all border ${isVoiceEnabled
                        ? "bg-sea/10 text-sea border-sea/20 hover:bg-sea/20"
                        : "text-ink/40 border-transparent hover:bg-white/60 hover:text-ink/80"
                        }`}
                    title={isVoiceEnabled ? "Mute Voice" : "Enable Voice"}
                >
                    {isVoiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>

                {/* Settings */}
                <Link
                    href="/dashboard/settings"
                    className="w-9 h-9 flex items-center justify-center rounded-full text-ink/40 hover:text-ink/80 hover:bg-white/60 transition-all border border-transparent hover:border-ink/5"
                    title="Settings"
                >
                    <Settings className="w-4 h-4" />
                </Link>
            </div>
        </aside>
    );
}

import { NotificationBell } from "@/components/NotificationBell";
