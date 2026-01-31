import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { runCampaign } from '@/lib/services/orchestrator';

export async function POST(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    const { id } = await context.params;
    const supabase = await createClient();

    // Auth check
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Load campaign to get query/target (though runCampaign fetches it, strict typings require args)
    // Actually runCampaign signature: (userId, query, targetCount, campaignId)
    // If campaignId is passed, query/targetCount are ignored/overridden by DB fetch inside runCampaign?
    // Let's check orchestrator.
    // Logic: if (campaignId) { campaign = fetch... }
    // It uses `campaign.query` from DB.
    // So arguments `query` and `targetCount` passed to `runCampaign` are ignored.
    // But TS requires them. I'll pass dummy values.

    const { data: campaign } = await supabase.from('campaigns').select('query, target_count').eq('id', id).single();
    if (!campaign) {
        return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
    }

    // Run execution
    // We await it here so the request stays alive while processing.
    // Since client polls logs, user sees progress.
    // If it times out (Vercel), valid concern. But local is fine.
    // For Vercel, we'd need background tasks.
    const result = await runCampaign(user.id, campaign.query, campaign.target_count, id);

    if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 500 });
    }

    return NextResponse.json({ success: true, campaign: result.campaign });
}
