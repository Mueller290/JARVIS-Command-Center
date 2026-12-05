'use client';

import { useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(
    'Continue with the Google account authorized for your JARVIS workspace.'
  );

  async function signInWithGoogle() {
    setBusy(true);
    setMessage('Connecting to Google securely…');
    try {
      const supabase = createSupabaseBrowserClient();
      const redirectTo = new URL('/auth/callback', window.location.origin).toString();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          queryParams: {
            access_type: 'offline',
            prompt: 'select_account'
          }
        }
      });
      if (error) throw error;
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Google sign-in could not be started. Please try again.'
      );
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <div className="auth-mark">⌘</div>
        <div className="auth-eyebrow">SECURE OWNER ACCESS</div>
        <h1>JARVIS</h1>
        <p className="auth-subtitle">Command Center</p>
        <p className="auth-copy">
          Sign in with Google to enter your private command center. You will not
          need a separate six-digit JARVIS authorization code.
        </p>
        <div className="auth-form">
          <button type="button" onClick={signInWithGoogle} disabled={busy}>
            {busy ? 'Connecting…' : 'Continue with Google'}
          </button>
        </div>
        <p className="auth-message" role="status">{message}</p>
        <p className="auth-copy">
          Only the authorized owner account can access this workspace. Your
          JARVIS security preferences can be configured after you sign in.
        </p>
      </section>
    </main>
  );
}
