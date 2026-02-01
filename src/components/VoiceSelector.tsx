"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { VOICE_OPTIONS } from "@/lib/services/audio-email";
import { speak } from "@/lib/services/elevenlabs";
import { Play, Volume2 } from "lucide-react";
import { useVoice } from "@/components/VoiceContext";
import { toast } from "sonner";

interface VoiceSelectorProps {
    selectedVoiceId: string;
    onSelect: (voiceId: string) => void;
}

export function VoiceSelector({ selectedVoiceId, onSelect }: VoiceSelectorProps) {
    const [playingId, setPlayingId] = useState<string | null>(null);
    const { isVoiceEnabled } = useVoice();

    const playPreview = async (voice: typeof VOICE_OPTIONS[0]) => {
        if (!isVoiceEnabled) {
            toast.error("Voice output is muted. Enable it in the sidebar to hear previews.");
            return;
        }

        if (playingId === voice.id) {
            // Logic to stop would go here if we had a handle on the audio context
            // For now, simpler to just let it finish short clip
            return;
        }

        setPlayingId(voice.id);

        // Dynamic preview using our TTS API
        try {
            await speak("This is my voice", { voiceId: voice.id });
        } catch (e) {
            console.error("Preview failed", e);
        } finally {
            setPlayingId(null);
        }
    };

    return (
        <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Select Voice</label>
            <div className="grid gap-2">
                {VOICE_OPTIONS.map((voice) => (
                    <div
                        key={voice.id}
                        className={`
                            flex items-center justify-between p-3 rounded-lg border-2 cursor-pointer transition-all
                            ${selectedVoiceId === voice.id
                                ? "border-sea bg-sea/5"
                                : "border-gray-200 hover:border-gray-300"
                            }
                        `}
                        onClick={() => onSelect(voice.id)}
                    >
                        <div className="flex-1">
                            <div className="flex items-center gap-2">
                                <span className="font-medium text-ink">{voice.name}</span>
                                {selectedVoiceId === voice.id && (
                                    <span className="text-xs bg-sea text-white px-2 py-0.5 rounded font-bold">Selected</span>
                                )}
                            </div>
                            <p className="text-sm text-gray-500">{voice.description}</p>
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                                e.stopPropagation();
                                playPreview(voice);
                            }}
                            className="ml-2 min-w-[100px]"
                            disabled={playingId !== null && playingId !== voice.id}
                        >
                            {playingId === voice.id ? <><Volume2 className="w-4 h-4 mr-2 animate-pulse" /> Playing...</> : <><Play className="w-4 h-4 mr-2" /> Preview</>}
                        </Button>
                    </div>
                ))}
            </div>
        </div>
    );
}
