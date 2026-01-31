// ==============================================================================
// TTS API Route - Proxies ElevenLabs requests (keeps API key server-side)
// ==============================================================================

import { NextRequest, NextResponse } from 'next/server';

const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;
// George - natural conversational male voice
const DEFAULT_VOICE_ID = 'JBFqnCBsd6RMkjVDRZzb';

export async function POST(request: NextRequest) {
    if (!ELEVENLABS_API_KEY || ELEVENLABS_API_KEY === 'your_elevenlabs_api_key_here') {
        return NextResponse.json(
            { error: 'ElevenLabs API key not configured' },
            { status: 503 }
        );
    }

    try {
        const body = await request.json();
        const { text, voiceId = DEFAULT_VOICE_ID } = body;

        if (!text || typeof text !== 'string') {
            return NextResponse.json(
                { error: 'Text is required' },
                { status: 400 }
            );
        }

        // Limit text length to prevent abuse
        if (text.length > 3000) {
            return NextResponse.json(
                { error: 'Text too long (max 3000 chars)' },
                { status: 400 }
            );
        }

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
            console.error('[TTS] ElevenLabs error:', response.status);
            return NextResponse.json(
                { error: 'TTS generation failed' },
                { status: response.status }
            );
        }

        // Return audio as binary
        const audioBuffer = await response.arrayBuffer();
        return new NextResponse(audioBuffer, {
            headers: {
                'Content-Type': 'audio/mpeg',
                'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
            },
        });
    } catch (error) {
        console.error('[TTS] Error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
