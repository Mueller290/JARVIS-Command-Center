'use client';

import { useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('Continue with the Google account authorized for JARVIS.');

  async function signInWithGoogle() {
    setBusy(true);
    setMessage('Connecting securely to Google…');
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/`,
          queryParams: { prompt: 'select_account' }
        }
      });
      if (error) throw error;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Google sign-in could not be started.');
      setBusy(false);
    }
  }

  return <main className="auth-shell"><section className="auth-card"><div className="auth-mark">⌘</div><div className="auth-eyebrow">OWNER ACCESS · GOOGLE SIGN-IN</div><h1>JARVIS</h1><p className="auth-subtitle">Command Center</p><p className="auth-copy">Sign in using the Google account authorized for your JARVIS workspace. No six-digit email code is needed.</p><div className="auth-form"><button type="button" onClick={signInWithGoogle} disabled={busy}>{busy ? 'Connecting to Google…' : 'Continue with Google'}</button></div><p className="auth-message" role="status">{message}</p><a className="auth-back" href="/">Return to preview</a></section></main>;
}
