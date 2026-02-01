// ==============================================================================
// ElevenLabs TTS Client - Calls our API route (key stays server-side)
// ==============================================================================

interface TTSOptions {
    voiceId?: string;
}

// Track if user has interacted with the page (required for audio autoplay)
let userHasInteracted = false;

// Initialize user interaction tracking
if (typeof window !== 'undefined') {
    const markInteracted = () => {
        userHasInteracted = true;
        // Remove listeners once we've captured interaction
        window.removeEventListener('click', markInteracted);
        window.removeEventListener('keydown', markInteracted);
        window.removeEventListener('touchstart', markInteracted);
    };
    
    window.addEventListener('click', markInteracted);
    window.addEventListener('keydown', markInteracted);
    window.addEventListener('touchstart', markInteracted);
}

/**
 * Convert text to speech via our API route (keeps ElevenLabs key server-side)
 * Returns audio blob that can be played
 */
export async function textToSpeech(
    text: string,
    options: TTSOptions = {}
): Promise<Blob | null> {
    const { voiceId } = options;

    try {
        const response = await fetch('/api/tts', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                text,
                voiceId,
            }),
        });

        if (!response.ok) {
            console.error('[TTS] API error:', response.status, await response.text());
            return null;
        }

        return await response.blob();
    } catch (error) {
        console.error('[TTS] Failed to generate speech:', error);
        return null;
    }
}

/**
 * Play audio blob in the browser
 * Handles browser autoplay policies gracefully
 */
export function playAudio(blob: Blob): Promise<void> {
    return new Promise((resolve, reject) => {
        // Check if we can play audio
        if (!userHasInteracted) {
            console.warn('[TTS] Cannot play audio - user has not interacted with page yet');
            resolve(); // Resolve silently to not break the queue
            return;
        }

        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);

        audio.onended = () => {
            URL.revokeObjectURL(url);
            resolve();
        };

        audio.onerror = (error) => {
            console.error('[TTS] Audio playback error:', error);
            URL.revokeObjectURL(url);
            resolve(); // Resolve instead of reject to not break queue
        };

        audio.play().catch((error) => {
            console.error('[TTS] Failed to start playback:', error);
            URL.revokeObjectURL(url);
            resolve(); // Resolve to continue queue
        });
    });
}

/**
 * Speak text using ElevenLabs TTS via API route
 * Convenience function that combines textToSpeech + playAudio
 */
export async function speak(text: string, options: TTSOptions = {}): Promise<boolean> {
    if (!text || text.trim().length === 0) {
        return false;
    }

    const blob = await textToSpeech(text, options);
    if (!blob) return false;

    try {
        await playAudio(blob);
        return true;
    } catch (error) {
        console.error('[TTS] Failed to play audio:', error);
        return false;
    }
}

// Audio queue for sequential playback
interface QueueItem {
    text: string;
    options: TTSOptions;
}

let audioQueue: QueueItem[] = [];
let isPlaying = false;

/**
 * Queue text to be spoken (for sequential playback of multiple items)
 * Properly passes options through to the speak function
 */
export async function queueSpeak(text: string, options: TTSOptions = {}): Promise<void> {
    if (!text || text.trim().length === 0) {
        return;
    }

    audioQueue.push({ text, options });

    if (!isPlaying) {
        isPlaying = true;
        while (audioQueue.length > 0) {
            const item = audioQueue.shift()!;
            await speak(item.text, item.options);
        }
        isPlaying = false;
    }
}

/**
 * Clear the audio queue (useful when navigating away or disabling voice)
 */
export function clearAudioQueue(): void {
    audioQueue = [];
}
