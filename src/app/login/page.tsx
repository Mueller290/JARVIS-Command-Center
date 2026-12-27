'use client';

import { useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('Continue securely with your Google account.');

  async function signInWithGoogle() {
    setBusy(true);
    setMessage('Connecting to Google…');
    try {
      const supabase = createSupabaseBrowserClient();
      const requestedNext = new URLSearchParams(window.location.search).get('next');
      const safeNext = requestedNext && requestedNext.startsWith('/') && !requestedNext.startsWith('//')
        ? requestedNext
        : '/';
      const callbackUrl = new URL('/auth/callback', window.location.origin);
      callbackUrl.searchParams.set('next', safeNext);
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: callbackUrl.toString() }
      });
      if (error) throw error;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Google sign-in could not be started.');
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <div className="auth-mark">⌘</div>
        <div className="auth-eyebrow">OWNER ACCESS · GOOGLE SIGN-IN</div>
        <h1>JARVIS</h1>
        <p className="auth-subtitle">Command Center</p>
        <p className="auth-copy">Sign in with the Google account authorized for your JARVIS workspace.</p>
        <div className="auth-form">
          <button type="button" onClick={signInWithGoogle} disabled={busy}>
            {busy ? 'Connecting…' : 'Continue with Google'}
          </button>
        </div>
        <p className="auth-message" role="status">{message}</p>
        <a className="auth-back" href="/">Return to preview</a>
      </section>
    </main>
  );
}
