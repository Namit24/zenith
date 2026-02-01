import { useEffect, useRef, useState, useCallback } from "react";
import { Terminal as TerminalIcon } from "lucide-react";
import { useVoice } from "@/components/VoiceContext";

interface LogEntry {
    timestamp: string;
    type: 'info' | 'success' | 'error' | 'code' | 'dim';
    message: string;
}

interface OrchestratorTerminalProps {
    logs: LogEntry[] | null;
    enableNarration?: boolean;
}

export function OrchestratorTerminal({ logs, enableNarration = false }: OrchestratorTerminalProps) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [displayLogs, setDisplayLogs] = useState<LogEntry[]>([]);
    const lastNarratedIndex = useRef<number>(-1);
    const { speakQueued, isVoiceEnabled } = useVoice();

    // Narrate new logs as they appear
    const narrateLog = useCallback((log: LogEntry) => {
        if (!enableNarration || !isVoiceEnabled) return;
        
        // Skip certain log types for narration
        if (log.type === 'dim' || log.type === 'code') return;
        
        // Clean up message for narration
        let message = log.message;
        // Remove technical prefixes
        message = message.replace(/^(Hunter|Dork ready|Searching):\s*/i, '');
        // Skip very short messages
        if (message.length < 10) return;
        
        speakQueued(message);
    }, [enableNarration, isVoiceEnabled, speakQueued]);

    useEffect(() => {
        if (!logs) return;
        
        // Narrate new logs
        if (enableNarration && logs.length > lastNarratedIndex.current + 1) {
            const newLogs = logs.slice(lastNarratedIndex.current + 1);
            newLogs.forEach(narrateLog);
            lastNarratedIndex.current = logs.length - 1;
        }
        
        setDisplayLogs(logs);
    }, [logs, enableNarration, narrateLog]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [displayLogs]);

    const getLogStyle = (type: string) => {
        switch (type) {
            case 'info': return { color: 'text-blue-400', prefix: 'ℹ' };
            case 'success': return { color: 'text-teal-400', prefix: '✓' };
            case 'code': return { color: 'text-amber-400/90', prefix: '$' };
            case 'dim': return { color: 'text-stone-600', prefix: '#' };
            case 'error': return { color: 'text-red-400', prefix: '✗' };
            default: return { color: 'text-stone-400', prefix: '>' };
        }
    };

    return (
        <div className="overflow-hidden rounded-2xl border border-stone-300 bg-[#0f0f0f] shadow-2xl shadow-black/20 group relative mt-10">
            <div className="flex items-center justify-between border-b border-white/5 px-6 py-3 bg-[#1a1a1a] backdrop-blur-md">
                <div className="flex items-center gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded bg-teal-900/30 text-teal-400 ring-1 ring-teal-500/20">
                        <TerminalIcon className="w-3.5 h-3.5" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-stone-200 font-mono tracking-tight">Orchestrator Log</h3>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></span>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-teal-500/80">Live</span>
                </div>
            </div>

            {/* Terminal Window */}
            <div ref={scrollRef} className="p-6 font-mono text-xs leading-relaxed overflow-y-auto h-[180px] custom-scrollbar relative">
                {/* Scanline effect */}
                <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 bg-[length:100%_2px,3px_100%] opacity-20"></div>

                <div className="flex flex-col gap-1.5">
                    {displayLogs.length === 0 && (
                        <div className="text-stone-600 italic">Initializing system...</div>
                    )}
                    {displayLogs.map((log, i) => {
                        const style = getLogStyle(log.type);
                        return (
                            <div key={i} className="flex gap-2 animate-in fade-in slide-in-from-left-2 duration-300">
                                <span className={`${style.color} w-3 text-center opacity-70 select-none`}>{style.prefix}</span>
                                <span className={`${log.type === 'dim' ? 'text-stone-600' : 'text-stone-300'} break-all`}>
                                    {log.message}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
