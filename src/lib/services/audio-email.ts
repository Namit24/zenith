// ==============================================================================
// Audio Email Service - Generate audio for email attachments
// ==============================================================================

const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;
const DEFAULT_VOICE_ID = 'JBFqnCBsd6RMkjVDRZzb';

// Popular ElevenLabs voices with cached sample URLs
export const VOICE_OPTIONS = [
    {
        id: 'JBFqnCBsd6RMkjVDRZzb',
        name: 'George',
        description: 'Warm, conversational male voice',
        previewUrl: 'https://storage.googleapis.com/eleven-public-prod/premade/voices/JBFqnCBsd6RMkjVDRZzb/e6206d1a-0721-4b10-9d41-57cd64b2f240.mp3',
    },
    {
        id: 'EXAVITQu4vr4xnSDxMaL',
        name: 'Sarah',
        description: 'Soft, friendly female voice',
        previewUrl: 'https://storage.googleapis.com/eleven-public-prod/premade/voices/EXAVITQu4vr4xnSDxMaL/01a3e33c-6e99-4ee7-8543-efdb80fbe6af.mp3',
    },
    {
        id: 'onwK4e9ZLuTAKqWW03F9',
        name: 'Daniel',
        description: 'Authoritative British male',
        previewUrl: 'https://storage.googleapis.com/eleven-public-prod/premade/voices/onwK4e9ZLuTAKqWW03F9/6e6fc040-78f3-4f86-837e-9fdd9889da73.mp3',
    },
    {
        id: 'pFZP5JQG7iQjIQuC4Bku',
        name: 'Lily',
        description: 'Warm British female',
        previewUrl: 'https://storage.googleapis.com/eleven-public-prod/premade/voices/pFZP5JQG7iQjIQuC4Bku/0b0e28d8-1e0a-4fbb-adb6-4c3d09d7fb0e.mp3',
    },
    {
        id: 'TX3LPaxmHKxFdv7VOQHJ',
        name: 'Liam',
        description: 'Casual American male',
        previewUrl: 'https://storage.googleapis.com/eleven-public-prod/premade/voices/TX3LPaxmHKxFdv7VOQHJ/63148076-6e73-4c05-8db1-4b7b5dc4fdb4.mp3',
    },
    {
        id: 'XB0fDUnXU5powFXDhCwa',
        name: 'Charlotte',
        description: 'Professional female narrator',
        previewUrl: 'https://storage.googleapis.com/eleven-public-prod/premade/voices/XB0fDUnXU5powFXDhCwa/942356dc-f10d-4d89-bda5-4f8505ee038b.mp3',
    },
];

/**
 * Generate audio from text using ElevenLabs API (server-side)
 * Returns Buffer that can be used as email attachment
 */
export async function generateAudioForEmail(
    text: string,
    voiceId: string = DEFAULT_VOICE_ID
): Promise<Buffer | null> {
    if (!ELEVENLABS_API_KEY || ELEVENLABS_API_KEY === 'your_elevenlabs_api_key_here') {
        console.error('[AudioEmail] ElevenLabs API key not configured');
        return null;
    }

    try {
        const response = await fetch(
            `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
            {
                method: 'POST',
                headers: {
                    'xi-api-key': ELEVENLABS_API_KEY,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    text,
                    model_id: 'eleven_multilingual_v2',
                    voice_settings: {
                        stability: 0.5,
                        similarity_boost: 0.75,
                    },
                }),
            }
        );

        if (!response.ok) {
            console.error('[AudioEmail] ElevenLabs error:', response.status);
            return null;
        }

        const arrayBuffer = await response.arrayBuffer();
        return Buffer.from(arrayBuffer);
    } catch (error) {
        console.error('[AudioEmail] Failed to generate audio:', error);
        return null;
    }
}

/**
 * Create email body for audio note emails (includes transcript as fallback)
 */
export function createAudioEmailBody(
    recipientFirstName: string,
    transcript: string,
    senderName?: string
): string {
    return `Hey ${recipientFirstName}!

I've attached a personal audio note for you - give it a listen when you get a chance! 🎧

---

📝 Transcript (in case you can't play the audio):

${transcript}

---

${senderName ? `Best,\n${senderName}` : 'Best!'}`;
}
