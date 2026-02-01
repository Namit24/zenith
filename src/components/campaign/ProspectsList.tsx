"use client";

import { LinkedInIcon, TwitterIcon, GitHubIcon } from "./Icons";
import { ExternalLink, Filter, Download, Search } from "lucide-react";
import { Prospect } from "@/types";

// Avatar component - uses ui-avatars.com which never fails
function ProspectAvatar({ photoUrl, name, username }: { photoUrl?: string | null; name?: string | null; username?: string | null }) {
    const displayName = name || username || 'User';
    // Always use ui-avatars.com - simple and reliable
    const avatarUrl = photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=e7e5e4&color=78716c&bold=true&size=128`;

    return (
        <img
            src={avatarUrl}
            alt={username || "Profile"}
            className="h-9 w-9 rounded-full ring-2 ring-white shadow-sm object-cover"
        />
    );
}

interface ProspectsListProps {
    prospects: Prospect[];
    onAction: (prospect: Prospect) => void;
}

export function ProspectsList({ prospects, onAction }: ProspectsListProps) {
    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h3 className="text-2xl font-serif text-metallic-dark">Prospects</h3>
                <div className="flex flex-wrap items-center gap-3">
                    <div className="relative group">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 group-focus-within:text-stone-800 transition-colors">
                            <Search className="w-4 h-4" />
                        </span>
                        <input
                            className="h-10 w-full md:w-64 rounded-xl border border-stone-200 bg-white pl-10 pr-4 text-sm font-medium placeholder-stone-400 shadow-sm focus:border-stone-400 focus:outline-none focus:ring-0 transition-all text-ink"
                            placeholder="Search prospects..."
                            type="text"
                        />
                    </div>
                    <button className="flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-600 shadow-sm hover:bg-stone-50 hover:border-stone-300 transition-all">
                        <Filter className="w-5 h-5" />
                    </button>
                    <button className="flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-600 shadow-sm hover:bg-stone-50 hover:border-stone-300 transition-all">
                        <Download className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xl shadow-stone-200/50">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] text-left border-collapse text-ink">
                        <thead>
                            <tr className="border-b border-stone-100">
                                <th className="px-6 py-5 text-[11px] font-bold uppercase tracking-widest text-stone-400">Platform</th>
                                <th className="px-6 py-5 text-[11px] font-bold uppercase tracking-widest text-stone-400">Name</th>
                                <th className="px-6 py-5 text-[11px] font-bold uppercase tracking-widest text-stone-400">Profile Link</th>
                                <th className="px-6 py-5 text-[11px] font-bold uppercase tracking-widest text-stone-400">Email Address</th>
                                <th className="px-6 py-5 text-[11px] font-bold uppercase tracking-widest text-stone-400">Status</th>
                                <th className="px-6 py-5 text-[11px] font-bold uppercase tracking-widest text-stone-400 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-50">
                            {prospects.map((prospect) => (
                                <tr key={prospect.id} className="group hover:bg-stone-50/60 transition-colors">
                                    <td className="px-6 py-4">
                                        <PlatformBadge platform={prospect.platform} />
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <ProspectAvatar 
                                                photoUrl={prospect.photo_url} 
                                                name={prospect.full_name} 
                                                username={prospect.username} 
                                            />
                                            <span className="text-sm font-bold text-stone-900 group-hover:text-black">{prospect.full_name || prospect.username || "Unknown"}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <a className="flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-900 hover:underline transition-all" href={prospect.profile_url} target="_blank" rel="noopener noreferrer">
                                            {prospect.username || "Profile"}
                                            <ExternalLink className="w-3.5 h-3.5" />
                                        </a>
                                    </td>
                                    <td className="px-6 py-4">
                                        {prospect.email ? (
                                            <span className="text-sm font-bold text-stone-900">{prospect.email}</span>
                                        ) : (
                                            <span className="text-sm italic text-stone-400">Not found</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <StatusBadge email_sent={prospect.email_sent} email={prospect.email} />
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={() => onAction(prospect)}
                                            className="inline-flex items-center justify-center gap-1 rounded-lg border border-stone-300 bg-white px-4 py-1.5 text-xs font-bold text-stone-700 shadow-sm transition-all hover:border-stone-400 hover:shadow-md hover:-translate-y-0.5"
                                        >
                                            Message
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {prospects.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-6 py-10 text-center text-stone-400 text-sm">
                                        No prospects found yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

function PlatformBadge({ platform }: { platform: string }) {
    const p = platform.toLowerCase();
    if (p === 'linkedin') {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0077b5]/10 px-2.5 py-1 text-xs font-bold text-[#0077b5]">
                <LinkedInIcon /> LinkedIn
            </span>
        );
    }
    if (p === 'twitter' || p === 'x') {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1DA1F2]/10 px-2.5 py-1 text-xs font-bold text-[#1DA1F2]">
                <TwitterIcon /> Twitter
            </span>
        );
    }
    if (p === 'github') {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-2.5 py-1 text-xs font-bold text-stone-700">
                <GitHubIcon /> GitHub
            </span>
        );
    }
    return <span className="text-xs">{platform}</span>;
}

function StatusBadge({ email_sent, email }: { email_sent: boolean, email?: string | null }) {
    if (email_sent) {
        return (
            <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 ring-1 ring-inset ring-blue-700/10 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mr-1.5"></span>
                Email Sent
            </span>
        );
    }
    if (email) {
        return (
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/20 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5"></span>
                Ready
            </span>
        );
    }
    return (
        <span className="inline-flex items-center rounded-full bg-stone-100 px-3 py-1 text-xs font-bold text-stone-600 ring-1 ring-inset ring-stone-500/10 shadow-sm">
            Processing
        </span>
    );
}
