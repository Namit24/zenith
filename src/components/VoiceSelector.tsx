"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { VOICE_OPTIONS } from "@/lib/services/audio-email";

interface VoiceSelectorProps {
    selectedVoiceId: string;
    onSelect: (voiceId: string) => void;
}

export function VoiceSelector({ selectedVoiceId, onSelect }: VoiceSelectorProps) {
    const [playingId, setPlayingId] = useState<string | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const playPreview = (voice: typeof VOICE_OPTIONS[0]) => {
        // Stop current audio if playing
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
        }

        if (playingId === voice.id) {
            setPlayingId(null);
            return;
        }

        const audio = new Audio(voice.previewUrl);
        audioRef.current = audio;
        setPlayingId(voice.id);

        audio.play();
        audio.onended = () => {
            setPlayingId(null);
            audioRef.current = null;
        };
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
                                ? "border-blue-500 bg-blue-50"
                                : "border-gray-200 hover:border-gray-300"
                            }
                        `}
                        onClick={() => onSelect(voice.id)}
                    >
                        <div className="flex-1">
                            <div className="flex items-center gap-2">
                                <span className="font-medium">{voice.name}</span>
                                {selectedVoiceId === voice.id && (
                                    <span className="text-xs bg-blue-500 text-white px-2 py-0.5 rounded">Selected</span>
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
                            className="ml-2"
                        >
                            {playingId === voice.id ? "⏹️" : "▶️"} Preview
                        </Button>
                    </div>
                ))}
            </div>
        </div>
    );
}
