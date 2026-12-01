import { NextResponse, type NextRequest } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  const ownerEmail = process.env.JARVIS_OWNER_EMAIL?.trim().toLowerCase();
  if (!ownerEmail) {
    return NextResponse.json({ error: 'Owner sign-in is not configured.' }, { status: 503 });
  }

  let email = '';
  let password = '';
  try {
    const body = await request.json();
    email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    password = typeof body.password === 'string' ? body.password : '';
  } catch {
    return NextResponse.json({ error: 'Enter your owner email and password.' }, { status: 400 });
  }

  if (email !== ownerEmail) {
    return NextResponse.json({ error: 'That email is not authorized for JARVIS owner access.' }, { status: 403 });
  }
  if (password.length < 8 || password.length > 128) {
    return NextResponse.json({ error: 'Enter your owner password.' }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email: ownerEmail, password });
  if (error) {
    return NextResponse.json({ error: 'The owner email or password is incorrect. If you have not set a password yet, set one for your existing account in Supabase Auth.' }, { status: 401 });
  }
  return NextResponse.json({ ok: true });
}
