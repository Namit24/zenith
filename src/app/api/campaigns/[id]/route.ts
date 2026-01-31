import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const supabase = await createClient();
    const { id } = await params;

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: campaign, error: campaignError } = await supabase
        .from('campaigns')
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .single();

    if (campaignError || !campaign) {
        return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
    }

    const { data: prospects, error: prospectsError } = await supabase
        .from('prospects')
        .select('*')
        .eq('campaign_id', id)
        .order('created_at', { ascending: true });

    if (prospectsError) {
        return NextResponse.json({ error: prospectsError.message }, { status: 500 });
    }

    return NextResponse.json({ campaign, prospects });
}
