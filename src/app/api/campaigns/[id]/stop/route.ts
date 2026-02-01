import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    const { id } = await context.params;
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify campaign belongs to user
    const { data: campaign } = await supabase
        .from('campaigns')
        .select('id, user_id, status')
        .eq('id', id)
        .eq('user_id', user.id)
        .single();

    if (!campaign) {
        return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
    }

    // Add a log entry about stopping using RPC
    const logEntry = {
        timestamp: new Date().toISOString(),
        type: 'info',
        message: 'Campaign stopped by user'
    };

    try {
        await supabase.rpc('append_log', {
            row_id: id,
            new_log: logEntry
        });
    } catch {
        // Fallback: manually update logs if RPC doesn't exist
        const { data: current } = await supabase
            .from('campaigns')
            .select('logs')
            .eq('id', id)
            .single();

        const currentLogs = current?.logs || [];
        await supabase
            .from('campaigns')
            .update({ logs: [...currentLogs, logEntry] })
            .eq('id', id);
    }

    // Update campaign status to stopped/failed
    const { error } = await supabase
        .from('campaigns')
        .update({ status: 'failed' })
        .eq('id', id);

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
}
