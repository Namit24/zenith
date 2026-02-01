"use client";

import { useState, useEffect, use, useRef } from "react";
import { toast } from "sonner";
import Link from "next/link";
import { useVoice } from "@/components/VoiceContext";
import { CampaignStats } from "@/components/campaign/CampaignStats";
import { OrchestratorTerminal } from "@/components/campaign/OrchestratorTerminal";
import { ProspectsList } from "@/components/campaign/ProspectsList";
import gsap from "gsap";
import { ArrowLeft, Loader2, Edit, Play } from "lucide-react";
import { Prospect } from "@/types";

interface LogEntry {
    timestamp: string;
    type: 'info' | 'success' | 'error';
    message: string;
    details?: any;
}

interface Campaign {
    id: string;
    query: string;
    status: string;
    target_count: number;
    generated_dorks: Record<string, string> | null;
    logs: LogEntry[] | null;
}


export default function CampaignPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [campaign, setCampaign] = useState<Campaign | null>(null);
    const [prospects, setProspects] = useState<Prospect[]>([]);
    const [loading, setLoading] = useState(true);
    const containerRef = useRef<HTMLDivElement>(null);

    // Animate in
    useEffect(() => {
        if (!loading && campaign) {
            const ctx = gsap.context(() => {
                gsap.to(".gsap-fade-in", {
                    y: 0,
                    opacity: 1,
                    duration: 0.8,
                    stagger: 0.1,
                    ease: "power2.out"
                });
            }, containerRef);
            return () => ctx.revert();
        }
    }, [loading]); // Fixed: Removed campaign from deps to prevent re-animation on updates

    // Initial Load
    useEffect(() => {
        loadCampaign();
    }, [id]);

    // Poll for updates while active
    useEffect(() => {
        const interval = setInterval(() => {
            if (campaign && campaign.status !== 'completed' && campaign.status !== 'failed') {
                loadCampaign(true);
            }
        }, 2000);

        return () => clearInterval(interval);
    }, [id, campaign?.status]);

    // Trigger execution if pending
    useEffect(() => {
        if (campaign?.status === 'pending') {
            console.log("Triggering campaign run...");
            fetch(`/api/campaigns/${id}/run`, { method: 'POST' })
                .then(res => res.json())
                .then(data => {
                    if (data.error) toast.error("Failed to start campaign: " + data.error);
                    else toast.info("Campaign started!");
                })
                .catch(err => console.error("Trigger failed", err));
        }
    }, [campaign?.status, id]);

    const loadCampaign = async (isPolling = false) => {
        try {
            const res = await fetch(`/api/campaigns/${id}`);
            const data = await res.json();
            if (data.campaign) {
                setCampaign(data.campaign);
                setProspects(data.prospects || []);
            }
        } catch (error) {
            if (!isPolling) toast.error("Failed to load campaign");
        }
        if (!isPolling) setLoading(false);
    };

    const handleMessage = async (prospect: Prospect) => {
        const toastId = toast.loading('Generating AI message...');

        try {
            const res = await fetch("/api/generate-message", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prospect_id: prospect.id }),
            });
            const data = await res.json();

            if (!res.ok) {
                toast.error('Failed to generate message', { id: toastId });
                return;
            }

            const message = data.message;
            const platform = prospect.platform.toLowerCase();
            const needsClipboard = !(platform === 'twitter' && prospect.twitter_numeric_id);

            if (needsClipboard) {
                try {
                    await navigator.clipboard.writeText(message);
                    toast.success("Message copied! Opening profile...", { id: toastId });
                } catch (clipboardError) {
                    console.error('Clipboard write failed:', clipboardError);
                    toast.error("Couldn't copy automatically. Please copy manually.", { id: toastId });
                }
            } else {
                toast.success("Opening DM with message...", { id: toastId });
            }

            let url = prospect.profile_url;
            if (platform === 'twitter' && prospect.twitter_numeric_id) {
                const encodedMsg = encodeURIComponent(message);
                url = `https://x.com/messages/compose?recipient_id=${prospect.twitter_numeric_id}&text=${encodedMsg}`;
            }

            window.open(url, "_blank");

        } catch (error) {
            console.error('Message generation failed:', error);
            toast.error('Failed to generate message', { id: toastId });
        }
    };

    if (loading) {
        return (
            <div className="h-full flex items-center justify-center bg-background-offwhite">
                <Loader2 className="w-8 h-8 animate-spin text-metallic-dark" />
            </div>
        );
    }

    if (!campaign) {
        return (
            <div className="h-full flex flex-col items-center justify-center space-y-4 bg-background-offwhite">
                <p className="text-stone-500">Campaign not found</p>
                <Link href="/dashboard" className="text-metallic-dark hover:underline font-bold">
                    Back to Command Center
                </Link>
            </div>
        );
    }

    const verifiedEmails = prospects.filter(p => p.email).length;
    const repliedCount = prospects.filter(p => p.replied).length;

    return (
        <div className="min-h-screen bg-background-offwhite text-stone-900 font-display selection:bg-stone-200">
            {/* Background Atmosphere */}
            <div className="fixed top-0 left-0 w-full h-[400px] bg-gradient-to-b from-white to-transparent pointer-events-none z-0"></div>
            <div className="fixed top-20 right-[-100px] w-[600px] h-[600px] bg-stone-200/20 rounded-full blur-[100px] pointer-events-none z-0"></div>

            {/* Main Content */}
            <main ref={containerRef} className="flex-2 px-0 pt-10 pb-8 relative z-10 w-full flex justify-center">
                <div className="w-full max-w-[1100px] flex flex-col gap-10">

                    {/* Breadcrumbs & Title */}
                    <div className="flex flex-col gap-8 gsap-fade-in opacity-0 translate-y-5">

                        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                            <div className="flex flex-col gap-3 max-w-2xl">
                                <h1 className="font-serif text-6xl text-metallic-dark leading-[0.9] tracking-tight">{campaign.query}</h1>
                                <p className="text-stone-500 font-medium">Outreach campaign active. Orchestrated by Catalyst Agent.</p>
                            </div>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="gsap-fade-in opacity-0 translate-y-5">
                        <CampaignStats
                            targetCount={campaign.target_count}
                            prospectsCount={prospects.length}
                            verifiedCount={verifiedEmails}
                            repliedCount={repliedCount}
                            status={campaign.status}
                        />
                    </div>

                    {/* Terminal */}
                    <div className="gsap-fade-in opacity-0 translate-y-5">
                        <OrchestratorTerminal logs={campaign.logs} />
                    </div>

                    {/* Prospects */}
                    <div className="gsap-fade-in opacity-0 translate-y-5">
                        <ProspectsList prospects={prospects} onAction={handleMessage} />
                    </div>

                </div>
            </main>
        </div>
    );
}
