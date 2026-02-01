"use client";

import { useMemo } from "react";
import { Copy, ExternalLink, Mail, CheckCircle, Clock, AlertCircle } from "lucide-react";
import Image from "next/image";
import { Prospect } from "@/types";

interface ProspectsTableProps {
    prospects: Prospect[];
    onAction: (prospect: Prospect) => void;
}

export function ProspectsTable({ prospects, onAction }: ProspectsTableProps) {
    const getPlatformIcon = (platform: string) => {
        // Implementation could use Lucide icons or Svgs
        // kept simple for now
        return platform.charAt(0).toUpperCase();
    };

    const getStatusBadge = (prospect: Prospect) => {
        if (prospect.email_sent) {
            return (
                <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-leaf/10 text-leaf text-[10px] font-medium border border-leaf/20">
                    <CheckCircle className="w-3 h-3" />
                    CONTACTED
                </span>
            );
        }
        if (prospect.email) {
            return (
                <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-sea/10 text-sea text-[10px] font-medium border border-sea/20">
                    <Mail className="w-3 h-3" />
                    VERIFIED
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-ink/5 text-ink/40 text-[10px] font-medium border border-ink/10">
                <Clock className="w-3 h-3" />
                FINDING
            </span>
        );
    };

    return (
        <div className="glass-panel overflow-hidden rounded-2xl">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-ink/5 bg-white/40 text-xs font-mono text-ink/50 uppercase tracking-widest">
                            <th className="p-4 font-normal">Contact</th>
                            <th className="p-4 font-normal">Platform</th>
                            <th className="p-4 font-normal">Enrichment</th>
                            <th className="p-4 font-normal">Status</th>
                            <th className="p-4 font-normal text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="text-sm">
                        {prospects.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="p-8 text-center text-ink/30 italic">
                                    No prospects identified yet. Agent scanning...
                                </td>
                            </tr>
                        ) : (
                            prospects.map((prospect) => (
                                <tr key={prospect.id} className="border-b border-ink/5 hover:bg-white/40 transition-colors group">
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-ink/5 flex items-center justify-center text-xs font-bold text-ink/40">
                                                {prospect.full_name ? prospect.full_name.charAt(0) : "?"}
                                            </div>
                                            <div>
                                                <div className="font-medium text-ink">
                                                    {prospect.full_name || prospect.username || "Unknown Target"}
                                                </div>
                                                <a href={prospect.profile_url} target="_blank" className="text-xs text-ink/40 hover:text-sea flex items-center gap-1">
                                                    View Profile <ExternalLink className="w-3 h-3" />
                                                </a>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4 capitalize text-ink/70">
                                        {prospect.platform}
                                    </td>
                                    <td className="p-4">
                                        {prospect.email ? (
                                            <span className="text-ink/60 font-mono text-xs">{prospect.email}</span>
                                        ) : (
                                            <span className="text-ink/20 text-xs italic">Scanning...</span>
                                        )}
                                    </td>
                                    <td className="p-4">
                                        {getStatusBadge(prospect)}
                                    </td>
                                    <td className="p-4 text-right">
                                        <button
                                            onClick={() => onAction(prospect)}
                                            className="px-3 py-1.5 rounded-md bg-white border border-ink/10 text-xs font-medium text-ink hover:border-sea hover:text-sea transition-all shadow-sm hover:shadow active:scale-95"
                                        >
                                            Generate
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
