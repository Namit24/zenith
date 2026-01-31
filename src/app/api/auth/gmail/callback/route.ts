import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getTokensFromCode, getUserEmail } from '@/lib/services/gmail';

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');
    const error = searchParams.get('error');

    if (error) {
        return NextResponse.redirect(new URL('/?error=gmail_auth_failed', request.url));
    }

    if (!code) {
        return NextResponse.redirect(new URL('/?error=no_code', request.url));
    }

    try {
        const supabase = await createClient();

        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.redirect(new URL('/login?error=unauthorized', request.url));
        }

        // Exchange code for tokens
        const tokens = await getTokensFromCode(code);

        if (!tokens.access_token || !tokens.refresh_token) {
            return NextResponse.redirect(new URL('/?error=token_error', request.url));
        }

        // Get user's email from Google
        const email = await getUserEmail(tokens.access_token);

        if (!email) {
            return NextResponse.redirect(new URL('/?error=email_error', request.url));
        }

        // Save tokens to database
        await supabase.from('user_gmail_tokens').upsert({
            user_id: user.id,
            access_token: tokens.access_token,
            refresh_token: tokens.refresh_token,
            token_expiry: new Date(tokens.expiry_date || Date.now() + 3600000).toISOString(),
            email,
            updated_at: new Date().toISOString(),
        });

        return NextResponse.redirect(new URL('/?gmail=connected', request.url));
    } catch (err) {
        console.error('Gmail callback error:', err);
        return NextResponse.redirect(new URL('/?error=callback_error', request.url));
    }
}
