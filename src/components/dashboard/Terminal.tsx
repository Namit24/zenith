"use client";

import { useEffect, useRef } from "react";
import { useVoice } from "@/components/VoiceContext";

interface LogEntry {
    timestamp: string;
    type: 'info' | 'success' | 'error';
    message: string;
    details?: any;
}

interface TerminalProps {
    logs: LogEntry[] | null;
}

export function Terminal({ logs }: TerminalProps) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const spokenLogsRef = useRef<Set<string>>(new Set());
    const { speakQueued, isVoiceEnabled } = useVoice();

    // Auto-scroll logs
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [logs]);

    // Speak logs logic
    useEffect(() => {
        if (!isVoiceEnabled || !logs) return;

        const speakableTypes = ['success', 'info'];
        const skipKeywords = ['fetching', 'loading', 'checking', 'milliseconds'];

        logs.forEach((log) => {
            const logKey = `${log.timestamp}-${log.message}`;
            if (spokenLogsRef.current.has(logKey)) return;

            if (!speakableTypes.includes(log.type)) return;
            if (skipKeywords.some(kw => log.message.toLowerCase().includes(kw))) return;

            let toSpeak = log.message;
            if (toSpeak.length > 100) {
                toSpeak = toSpeak.substring(0, 100) + '...';
            }

            spokenLogsRef.current.add(logKey);
            speakQueued(toSpeak);
        });
    }, [logs, isVoiceEnabled, speakQueued]);

    return (
        <div className="w-full bg-ink rounded-xl border border-ink/5 shadow-2xl overflow-hidden font-mono text-xs relative group">
            <div className="flex items-center justify-between px-4 py-2 border-b border-white/10 bg-white/5">
                <div className="flex gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500/80"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500/80"></div>
                </div>
                <div className="text-white/30 uppercase tracking-widest text-[10px]">Orchestrator Log</div>
            </div>

            <div
                ref={scrollRef}
                className="h-64 p-4 overflow-y-auto space-y-2 relative scrollbar-hide"
            >
                {/* Scanline Effect */}
                <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 bg-[length:100%_2px,3px_100%] opacity-20"></div>

                {!logs || logs.length === 0 ? (
                    <div className="text-white/30 italic">Initializing systems...</div>
                ) : (
                    logs.map((log, i) => (
                        <div key={i} className="flex gap-3 text-white/80 font-light">
                            <span className="text-white/30 shrink-0">[{new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}]</span>
                            <span className={`${log.type === 'error' ? 'text-coral' :
                                    log.type === 'success' ? 'text-leaf' : 'text-white/80'
                                }`}>
                                <span className="mr-2 opacity-50">{">"}</span>
                                {log.message}
                            </span>
                        </div>
                    ))
                )}
                {(!logs || logs.length > 0) && (
                    <div className="w-2 h-4 bg-sea animate-pulse mt-2"></div>
                )}
            </div>
        </div>
    );
}
