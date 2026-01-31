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
    const { about_me, email_mode, selected_voice_id } = body;

    // Build update object with provided fields
    const updateData: Record<string, any> = {
        user_id: user.id,
        updated_at: new Date().toISOString(),
    };

    if (about_me !== undefined) {
        updateData.about_me = about_me;
    }

    if (email_mode !== undefined) {
        updateData.email_mode = email_mode;
    }

    if (selected_voice_id !== undefined) {
        updateData.selected_voice_id = selected_voice_id;
    }

    // At least one field must be provided
    if (Object.keys(updateData).length <= 2) {
        return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
    }

    const { data, error } = await supabase
        .from('user_info')
        .upsert(updateData)
        .select()
        .single();

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ userInfo: data });
}
