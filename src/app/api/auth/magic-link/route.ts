import { createClient } from '@supabase/supabase-js';
import { NextResponse, type NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  const ownerEmail = process.env.JARVIS_OWNER_EMAIL?.trim().toLowerCase();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!ownerEmail || !url || !key) {
    return NextResponse.json({ error: 'Owner sign-in is not configured yet. Check the JARVIS owner email and Supabase settings.' }, { status: 503 });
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
  const { error } = await supabase.auth.signInWithOtp({
    email: ownerEmail,
    options: { shouldCreateUser: false }
  });
  if (error) {
    const rateLimited = error.status === 429 || /rate limit|security purposes/i.test(error.message);
    return NextResponse.json({
      error: rateLimited
        ? 'Supabase has temporarily limited email delivery. Wait before requesting another code.'
        : 'Supabase could not send the code. Confirm email sign-in is enabled and the owner account exists.'
    }, { status: rateLimited ? 429 : 400 });
  }
  return NextResponse.json({ ok: true });
}
