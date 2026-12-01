import { NextResponse, type NextRequest } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  const ownerEmail = process.env.JARVIS_OWNER_EMAIL?.trim().toLowerCase();
  if (!ownerEmail) {
    return NextResponse.json({ error: 'Owner sign-in is not configured.' }, { status: 503 });
  }

  let email = '';
  let token = '';
  try {
    const body = await request.json();
    email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    token = typeof body.token === 'string' ? body.token.trim() : '';
  } catch {
    return NextResponse.json({ error: 'Enter the six-digit code from your email.' }, { status: 400 });
  }

  if (email !== ownerEmail) {
    return NextResponse.json({ error: 'That email is not authorized for JARVIS owner access.' }, { status: 403 });
  }
  if (!/^\d{6}$/.test(token)) {
    return NextResponse.json({ error: 'Enter the complete six-digit code.' }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.verifyOtp({ email: ownerEmail, token, type: 'email' });
  if (error) {
    return NextResponse.json({ error: 'That code is invalid or expired. Request a new code and try again.' }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
