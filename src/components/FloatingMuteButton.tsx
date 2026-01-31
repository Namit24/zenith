"use client";

import { useVoice } from "@/components/VoiceContext";

/**
 * Floating mute button - fixed at bottom right corner
 * Persists across all pages for universal voice control
 */
export function FloatingMuteButton() {
    const { isVoiceEnabled, toggleVoice, isSpeaking } = useVoice();

    return (
        <button
            onClick={toggleVoice}
            className={`
                fixed bottom-6 right-6 z-50
                w-14 h-14 rounded-full
                flex items-center justify-center
                shadow-lg border-2
                transition-all duration-200
                hover:scale-110 active:scale-95
                ${isVoiceEnabled
                    ? "bg-green-500 border-green-600 text-white hover:bg-green-600"
                    : "bg-gray-700 border-gray-800 text-gray-300 hover:bg-gray-600"
                }
                ${isSpeaking ? "animate-pulse ring-4 ring-green-300" : ""}
            `}
            title={isVoiceEnabled ? "Voice ON - Click to mute" : "Voice OFF - Click to unmute"}
            aria-label={isVoiceEnabled ? "Mute voice" : "Unmute voice"}
        >
            <span className="text-2xl">
                {isVoiceEnabled ? "🔊" : "🔇"}
            </span>
        </button>
    );
}
