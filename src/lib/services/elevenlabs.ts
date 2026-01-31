// ==============================================================================
// ElevenLabs TTS Client - Calls our API route (key stays server-side)
// ==============================================================================

interface TTSOptions {
    voiceId?: string;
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
            console.error('[TTS] API error:', response.status);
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
 */
export function playAudio(blob: Blob): Promise<void> {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);

        audio.onended = () => {
            URL.revokeObjectURL(url);
            resolve();
        };

        audio.onerror = (error) => {
            URL.revokeObjectURL(url);
            reject(error);
        };

        audio.play().catch(reject);
    });
}

/**
 * Speak text using ElevenLabs TTS via API route
 * Convenience function that combines textToSpeech + playAudio
 */
export async function speak(text: string, options: TTSOptions = {}): Promise<boolean> {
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
let audioQueue: string[] = [];
let isPlaying = false;

/**
 * Queue text to be spoken (for sequential playback of multiple items)
 */
export async function queueSpeak(text: string, options: TTSOptions = {}): Promise<void> {
    audioQueue.push(text);

    if (!isPlaying) {
        isPlaying = true;
        while (audioQueue.length > 0) {
            const nextText = audioQueue.shift()!;
            await speak(nextText, options);
        }
        isPlaying = false;
    }
}
