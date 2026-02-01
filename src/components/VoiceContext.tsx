"use client";

import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from "react";
import { speak, queueSpeak, clearAudioQueue } from "@/lib/services/elevenlabs";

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

    // Load voice preference from localStorage on mount
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('voice-enabled');
            if (saved !== null) {
                setIsVoiceEnabled(saved === 'true');
            }
        }
    }, []);

    const toggleVoice = useCallback(() => {
        setIsVoiceEnabled(prev => {
            const newValue = !prev;
            // Save preference
            if (typeof window !== 'undefined') {
                localStorage.setItem('voice-enabled', String(newValue));
            }
            // Clear queue if disabling
            if (!newValue) {
                clearAudioQueue();
                if (audioRef.current) {
                    audioRef.current.pause();
                    audioRef.current = null;
                }
            }
            return newValue;
        });
    }, []);

    const speakNow = useCallback(async (text: string) => {
        if (!isVoiceEnabled || !text || text.trim().length === 0) return;

        setIsSpeaking(true);
        try {
            await speak(text);
        } catch (error) {
            console.error('[VoiceContext] speakNow error:', error);
        } finally {
            setIsSpeaking(false);
        }
    }, [isVoiceEnabled]);

    const speakQueued = useCallback(async (text: string) => {
        if (!isVoiceEnabled || !text || text.trim().length === 0) return;

        setIsSpeaking(true);
        try {
            await queueSpeak(text);
        } catch (error) {
            console.error('[VoiceContext] speakQueued error:', error);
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
