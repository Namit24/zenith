"use client";

import { useState, useEffect, use } from "react";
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

interface Campaign {
    id: string;
    query: string;
    status: string;
    target_count: number;
    generated_dorks: Record<string, string> | null;
}

export default function CampaignPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [campaign, setCampaign] = useState<Campaign | null>(null);
    const [prospects, setProspects] = useState<Prospect[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadCampaign();
    }, [id]);

    const loadCampaign = async () => {
        try {
            const res = await fetch(`/api/campaigns/${id}`);
            const data = await res.json();
            if (data.campaign) {
                setCampaign(data.campaign);
                setProspects(data.prospects || []);
            }
        } catch (error) {
            toast.error("Failed to load campaign");
        }
        setLoading(false);
    };

    const handleMessage = async (prospect: Prospect) => {
        // Generate personalized message
        try {
            const res = await fetch("/api/generate-message", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prospect_id: prospect.id }),
            });
            const data = await res.json();
            const message = data.message || "Hey! Would love to connect.";

            // Check if platform supports deep link
            if (prospect.platform === "twitter" && prospect.twitter_numeric_id) {
                // Twitter DM with prefilled message
                const encodedMsg = encodeURIComponent(message);
                window.open(
                    `https://x.com/messages/compose?recipient_id=${prospect.twitter_numeric_id}&text=${encodedMsg}`,
                    "_blank"
                );
            } else if (prospect.platform === "linkedin" && prospect.username) {
                // LinkedIn messaging
                window.open(
                    `https://www.linkedin.com/messaging/thread/new/?recipient=${prospect.username}`,
                    "_blank"
                );
            } else {
                // Fallback: copy message and open profile
                await navigator.clipboard.writeText(message);
                toast.success("Message copied to clipboard!");
                window.open(prospect.profile_url, "_blank");
            }
        } catch (error) {
            toast.error("Failed to generate message");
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
            <div className="min-h-screen p-8 max-w-6xl mx-auto">
                <p>Loading...</p>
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
        <div className="min-h-screen p-8 max-w-6xl mx-auto">
            <div className="flex justify-between items-start mb-8">
                <div>
                    <Link href="/" className="text-sm text-gray-500 hover:text-gray-700">← Back</Link>
                    <h1 className="text-2xl font-bold mt-2">{campaign.query}</h1>
                    <p className="text-gray-500">Target: {campaign.target_count} prospects</p>
                </div>
                <Badge variant={campaign.status === "completed" ? "default" : "secondary"}>
                    {campaign.status}
                </Badge>
            </div>

            {/* Generated Dorks */}
            {campaign.generated_dorks && (
                <Card className="mb-8">
                    <CardHeader>
                        <CardTitle className="text-sm">Generated Google Dorks</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2 text-sm font-mono">
                            {Object.entries(campaign.generated_dorks).map(([platform, dork]) => (
                                <div key={platform} className="flex gap-2">
                                    <span className="font-semibold capitalize w-24">{platform}:</span>
                                    <span className="text-gray-600 break-all">{dork}</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Prospects Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Prospects ({prospects.length})</CardTitle>
                </CardHeader>
                <CardContent>
                    {prospects.length === 0 ? (
                        <p className="text-gray-500">No prospects found yet.</p>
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
                                                View Profile
                                            </a>
                                        </TableCell>
                                        <TableCell>
                                            {prospect.email ? (
                                                <span className="text-sm">{prospect.email}</span>
                                            ) : (
                                                <span className="text-gray-400 text-sm">Not found</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            {prospect.email_sent ? (
                                                <Badge variant="default">Email Sent</Badge>
                                            ) : prospect.email ? (
                                                <Badge variant="secondary">Ready</Badge>
                                            ) : (
                                                <Badge variant="outline">No email</Badge>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Button size="sm" variant="outline" onClick={() => handleMessage(prospect)}>
                                                Message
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
