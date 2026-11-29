import { createClient } from '@supabase/supabase-js';
import { NextResponse, type NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  const ownerEmail = process.env.JARVIS_OWNER_EMAIL?.trim().toLowerCase();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!ownerEmail || !url || !key) {
    return NextResponse.json({ error: 'Owner sign-in is not configured yet. Set the JARVIS owner email and Supabase settings.' }, { status: 503 });
  }

  let email = '';
  try {
    const body = await request.json();
    email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  } catch {
    return NextResponse.json({ error: 'Enter a valid owner email address.' }, { status: 400 });
  }
  if (!email || email !== ownerEmail) {
    return NextResponse.json({ error: 'That email is not authorized for JARVIS owner access.' }, { status: 403 });
  }

  const supabase = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
  const emailRedirectTo = new URL('/auth/callback', request.url).toString();
  const { error } = await supabase.auth.signInWithOtp({
    email: ownerEmail,
    options: { shouldCreateUser: false, emailRedirectTo }
  });
  if (error) {
    return NextResponse.json({ error: 'Supabase could not send the sign-in link. Confirm the owner account exists and email sign-in is enabled.' }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
