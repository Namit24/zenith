import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { runCampaign } from '@/lib/services/orchestrator';

export async function GET() {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: campaigns, error } = await supabase
        .from('campaigns')
        .select('*, prospects(count)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ campaigns });
}

export async function POST(request: NextRequest) {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { query, target_count = 5 } = body;

    if (!query) {
        return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    // Create campaign record only (don't run yet)
    const { data: campaign, error } = await supabase
        .from('campaigns')
        .insert({
            user_id: user.id,
            name: query.slice(0, 50),
            query,
            target_count: target_count || 5,
            status: 'pending', // Waiting for trigger
        })
        .select()
        .single();

    if (error || !campaign) {
        return NextResponse.json({ error: error?.message || 'Failed' }, { status: 500 });
    }

    return NextResponse.json({
        success: true,
        campaign // Return campaign so frontend has ID
    });
}
