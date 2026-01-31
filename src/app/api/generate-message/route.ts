import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generatePersonalizedMessage } from '@/lib/services/gemini';

export async function POST(request: NextRequest) {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { prospect_id } = body;

    if (!prospect_id) {
        return NextResponse.json({ error: 'prospect_id is required' }, { status: 400 });
    }

    // Get user info
    const { data: userInfo } = await supabase
        .from('user_info')
        .select('about_me')
        .eq('user_id', user.id)
        .single();

    // Get prospect
    const { data: prospect, error } = await supabase
        .from('prospects')
        .select('*')
        .eq('id', prospect_id)
        .single();

    if (error || !prospect) {
        return NextResponse.json({ error: 'Prospect not found' }, { status: 404 });
    }

    // Generate personalized message
    const message = await generatePersonalizedMessage(
        userInfo?.about_me || 'I wanted to reach out to connect.',
        {
            full_name: prospect.full_name,
            platform: prospect.platform,
            snippet: prospect.serp_snippet,
        }
    );

    return NextResponse.json({ message });
}
