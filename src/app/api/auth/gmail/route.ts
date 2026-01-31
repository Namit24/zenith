import { NextResponse } from 'next/server';
import { getGmailAuthUrl } from '@/lib/services/gmail';

export async function GET() {
    const authUrl = getGmailAuthUrl();
    return NextResponse.redirect(authUrl);
}
