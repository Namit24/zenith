// ==============================================================================
// Inbox Check Cron Job - Run every 5 minutes to check for replies
// ==============================================================================

import { NextResponse } from 'next/server';
import { processAllUsersInbox } from '@/lib/services/inbox-monitor';

/**
 * POST /api/cron/inbox-check
 * 
 * This endpoint should be called every 5 minutes by Vercel Cron,
 * an external cron service, or client-side setInterval for development.
 */
export async function POST() {
    try {
        console.log('[Inbox Check] Starting inbox monitoring run...');

        const result = await processAllUsersInbox();

        console.log(`[Inbox Check] Completed:`, result);

        return NextResponse.json({
            success: true,
            ...result,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        console.error('[Inbox Check] Error:', error);
        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
            },
            { status: 500 }
        );
    }
}

// Also support GET for easy testing in browser
export async function GET() {
    return POST();
}
