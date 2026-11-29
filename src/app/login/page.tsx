'use client';

import { FormEvent, useState } from 'react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('Use your owner email to receive a secure sign-in link.');
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage('Checking owner access and sending your secure sign-in link…');
    try {
      const response = await fetch('/api/auth/magic-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to send the sign-in link.');
      setMessage('Check your email for the sign-in link. Return here after opening it.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to send the sign-in link. Check Supabase configuration.'); }
    finally { setBusy(false); }
  }
  return <main className="auth-shell"><section className="auth-card"><div className="auth-mark">⌘</div><div className="auth-eyebrow">OWNER ACCESS · SECURE SIGN-IN</div><h1>JARVIS</h1><p className="auth-subtitle">Command Center</p><p className="auth-copy">Your workspace is protected. Sign in with your authorized owner email to continue.</p><form onSubmit={submit} className="auth-form"><label htmlFor="owner-email">Email address</label><input id="owner-email" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/><button type="submit" disabled={busy || !email.trim()}>{busy ? 'Sending…' : 'Email me a sign-in link'}</button></form><p className="auth-message" role="status">{message}</p><a className="auth-back" href="/">Return to preview</a></section></main>;
}
