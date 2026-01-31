import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: userInfo, error } = await supabase
        .from('user_info')
        .select('*')
        .eq('user_id', user.id)
        .single();

    // Check if gmail invalid tokens exist
    const { count } = await supabase
        .from('user_gmail_tokens')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

    // Not an error if not found - user just hasn't set it up yet
    if (error && error.code !== 'PGRST116') {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
        userInfo,
        gmailConnected: count ? count > 0 : false
    });
}

export async function POST(request: NextRequest) {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { about_me } = body;

    if (!about_me) {
        return NextResponse.json({ error: 'about_me is required' }, { status: 400 });
    }

    const { data, error } = await supabase
        .from('user_info')
        .upsert({
            user_id: user.id,
            about_me,
            updated_at: new Date().toISOString(),
        })
        .select()
        .single();

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ userInfo: data });
}
