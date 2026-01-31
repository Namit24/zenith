"use client";

import React, { createContext, useContext, useState, useCallback, useRef } from "react";
import { speak, queueSpeak, textToSpeech, playAudio } from "@/lib/services/elevenlabs";

interface VoiceContextType {
    isSpeaking: boolean;
    isVoiceEnabled: boolean;
    toggleVoice: () => void;
    speakNow: (text: string) => Promise<void>;
    speakQueued: (text: string) => Promise<void>;
}

const VoiceContext = createContext<VoiceContextType | null>(null);

export function VoiceProvider({ children }: { children: React.ReactNode }) {
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const toggleVoice = useCallback(() => {
        setIsVoiceEnabled(prev => !prev);
        // Stop any current audio if disabling
        if (isVoiceEnabled && audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
        }
    }, [isVoiceEnabled]);

    const speakNow = useCallback(async (text: string) => {
        if (!isVoiceEnabled) return;

        setIsSpeaking(true);
        try {
            await speak(text);
        } finally {
            setIsSpeaking(false);
        }
    }, [isVoiceEnabled]);

    const speakQueued = useCallback(async (text: string) => {
        if (!isVoiceEnabled) return;

        setIsSpeaking(true);
        try {
            await queueSpeak(text);
        } finally {
            setIsSpeaking(false);
        }
    }, [isVoiceEnabled]);

    return (
        <VoiceContext.Provider value={{
            isSpeaking,
            isVoiceEnabled,
            toggleVoice,
            speakNow,
            speakQueued,
        }}>
            {children}
        </VoiceContext.Provider>
    );
}

export function useVoice() {
    const context = useContext(VoiceContext);
    if (!context) {
        throw new Error("useVoice must be used within a VoiceProvider");
    }
    return context;
}

/**
 * Voice toggle button component
 */
export function VoiceToggleButton() {
    const { isVoiceEnabled, toggleVoice, isSpeaking } = useVoice();

    return (
        <button
            onClick={toggleVoice}
            className={`p-2 rounded-full transition-colors ${isVoiceEnabled
                    ? "bg-green-100 text-green-700 hover:bg-green-200"
                    : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                } ${isSpeaking ? "animate-pulse" : ""}`}
            title={isVoiceEnabled ? "Voice enabled - click to mute" : "Voice disabled - click to enable"}
        >
            {isVoiceEnabled ? "🔊" : "🔇"}
        </button>
    );
}
