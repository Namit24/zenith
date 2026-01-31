"use client";

import { useState, useEffect, use, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import Link from "next/link";
import { useVoice } from "@/components/VoiceContext";
import { PLATFORM_CONFIGS } from "@/types"; // We will mock this or import if possible. 
// Ideally imports from @/types should work if it's just constants/types. 
// If PLATFORM_CONFIGS is not values but just types, we need to redefine or import correctly.
// Assuming PLATFORM_CONFIGS is a const object exported from types/index.ts.

interface Prospect {
    id: string;
    platform: string;
    profile_url: string;
    username: string | null;
    full_name: string | null;
    email: string | null;
    email_sent: boolean;
    twitter_numeric_id: string | null;
    serp_snippet: string | null;
}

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
    const scrollRef = useRef<HTMLDivElement>(null);
    const spokenLogsRef = useRef<Set<string>>(new Set());
    const { speakQueued, isVoiceEnabled } = useVoice();

    // Poll for updates while active
    useEffect(() => {
        loadCampaign();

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

    // Auto-scroll logs
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [campaign?.logs]);

    // Speak new log entries via TTS
    useEffect(() => {
        if (!isVoiceEnabled || !campaign?.logs) return;

        // Find messages worth speaking (skip verbose/technical ones)
        const speakableTypes = ['success', 'info'];
        const skipKeywords = ['fetching', 'loading', 'checking', 'milliseconds'];

        campaign.logs.forEach((log) => {
            const logKey = `${log.timestamp}-${log.message}`;
            if (spokenLogsRef.current.has(logKey)) return;

            // Only speak important messages
            if (!speakableTypes.includes(log.type)) return;
            if (skipKeywords.some(kw => log.message.toLowerCase().includes(kw))) return;

            // Short, speakable version
            let toSpeak = log.message;
            // Truncate very long messages
            if (toSpeak.length > 100) {
                toSpeak = toSpeak.substring(0, 100) + '...';
            }

            spokenLogsRef.current.add(logKey);
            speakQueued(toSpeak);
        });
    }, [campaign?.logs, isVoiceEnabled, speakQueued]);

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
        // Show loading toast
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

            // Determine if we need clipboard (most platforms except Twitter with numeric ID)
            const needsClipboard = !(platform === 'twitter' && prospect.twitter_numeric_id);

            // Copy to clipboard FIRST, while still in user-gesture context
            if (needsClipboard) {
                try {
                    await navigator.clipboard.writeText(message);
                    toast.success("Message copied! Opening profile...", { id: toastId });
                } catch (clipboardError) {
                    // Fallback: show the message in a way user can manually copy
                    console.error('Clipboard write failed:', clipboardError);
                    toast.error("Couldn't copy automatically. Please copy manually.", { id: toastId });
                    // Still open the URL
                }
            } else {
                toast.success("Opening DM with message...", { id: toastId });
            }

            // Build target URL
            let url = prospect.profile_url;
            if (platform === 'twitter' && prospect.twitter_numeric_id) {
                const encodedMsg = encodeURIComponent(message);
                url = `https://x.com/messages/compose?recipient_id=${prospect.twitter_numeric_id}&text=${encodedMsg}`;
            }

            // Open URL
            window.open(url, "_blank");

        } catch (error) {
            console.error('Message generation failed:', error);
            toast.error('Failed to generate message', { id: toastId });
        }
    };

    const getPlatformColor = (platform: string) => {
        const colors: Record<string, string> = {
            linkedin: "bg-blue-100 text-blue-800",
            twitter: "bg-sky-100 text-sky-800",
            instagram: "bg-pink-100 text-pink-800",
            github: "bg-gray-100 text-gray-800",
            peerlist: "bg-green-100 text-green-800",
        };
        return colors[platform] || "bg-gray-100 text-gray-800";
    };

    if (loading) {
        return (
            <div className="min-h-screen p-8 max-w-6xl mx-auto flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
        );
    }

    if (!campaign) {
        return (
            <div className="min-h-screen p-8 max-w-6xl mx-auto">
                <p>Campaign not found</p>
                <Link href="/">
                    <Button variant="outline" className="mt-4">← Back</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen p-8 max-w-6xl mx-auto space-y-8">
            <div className="flex justify-between items-start">
                <div>
                    <Link href="/" className="text-sm text-gray-500 hover:text-gray-700">← Back</Link>
                    <h1 className="text-2xl font-bold mt-2">{campaign.query}</h1>
                    <p className="text-gray-500">Target: {campaign.target_count} prospects</p>
                </div>
                <Badge variant={campaign.status === "completed" ? "default" : "secondary"} className="capitalize">
                    {campaign.status}
                </Badge>
            </div>

            {/* Thought Stream / Logs */}
            <Card className="bg-black text-green-400 font-mono text-sm border-gray-800 shadow-xl">
                <CardHeader className="border-b border-gray-800 py-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                        <span className="relative flex h-3 w-3">
                            {campaign.status !== 'completed' && (
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            )}
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                        </span>
                        AI Thought Stream & Logs
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="h-48 p-4 overflow-y-auto bg-black rounded-b-lg">
                        <div ref={scrollRef} className="space-y-1">
                            {campaign.logs && campaign.logs.length > 0 ? (
                                campaign.logs.map((log, i) => (
                                    <div key={i} className="flex gap-2">
                                        <span className="text-gray-500 shrink-0">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                                        <span className={
                                            log.type === 'error' ? 'text-red-400' :
                                                log.type === 'success' ? 'text-green-300 font-bold' :
                                                    'text-gray-300'
                                        }>
                                            {log.message}
                                        </span>
                                        {log.details && (
                                            <span className="text-gray-600 truncate max-w-xs">{JSON.stringify(log.details)}</span>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <div className="text-gray-600 italic">Waiting for logs...</div>
                            )}
                            {campaign.status !== 'completed' && (
                                <div className="animate-pulse">_</div>
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Generated Dorks */}
            {campaign.generated_dorks && (
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm">Generated Search Strategy</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {Object.entries(campaign.generated_dorks).map(([platform, dork]) => (
                                <div key={platform} className="text-sm p-3 bg-gray-50 rounded border">
                                    <div className="font-semibold capitalize mb-1">{platform}</div>
                                    <div className="text-gray-600 font-mono text-xs break-all">{dork}</div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Prospects Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Prospects found ({prospects.length})</CardTitle>
                </CardHeader>
                <CardContent>
                    {prospects.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            {campaign.status === 'searching' ? 'Searching for prospects...' : 'No prospects found yet.'}
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Platform</TableHead>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Profile</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {prospects.map((prospect) => (
                                    <TableRow key={prospect.id}>
                                        <TableCell>
                                            <span className={`px-2 py-1 rounded text-xs font-medium ${getPlatformColor(prospect.platform)}`}>
                                                {prospect.platform}
                                            </span>
                                        </TableCell>
                                        <TableCell>{prospect.full_name || prospect.username || "-"}</TableCell>
                                        <TableCell>
                                            <a
                                                href={prospect.profile_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-blue-600 hover:underline text-sm"
                                            >
                                                View
                                            </a>
                                        </TableCell>
                                        <TableCell>
                                            {prospect.email ? (
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-medium">{prospect.email}</span>
                                                </div>
                                            ) : campaign.status === 'completed' ? (
                                                <span className="text-red-300 text-xs">Not Found</span>
                                            ) : (
                                                <span className="text-gray-400 text-sm">-</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            {prospect.email_sent ? (
                                                <Badge variant="default" className="bg-green-600">Email Sent</Badge>
                                            ) : prospect.email ? (
                                                <Badge variant="secondary">Ready</Badge>
                                            ) : campaign.status === 'completed' ? (
                                                <Badge variant="outline" className="text-gray-400">Not Found</Badge>
                                            ) : (
                                                <Badge variant="outline">Searching...</Badge>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Button size="sm" variant="outline" onClick={() => handleMessage(prospect)}>
                                                Create Message
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
