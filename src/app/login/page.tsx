'use client';

import { useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

const OWNER_EMAIL = 'aliyahmueller.work@gmail.com';

export default function LoginPage() {
  const [email, setEmail] = useState(OWNER_EMAIL);
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('A one-time sign-in code will be sent to your Gmail inbox.');

  async function sendCode() {
    setBusy(true);
    setMessage('Sending your verification code…');
    try {
      const normalizedEmail = email.trim().toLowerCase();
      if (normalizedEmail !== OWNER_EMAIL) {
        throw new Error('Use the owner Gmail address authorized for this JARVIS workspace.');
      }
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithOtp({
        email: normalizedEmail,
        options: { shouldCreateUser: false }
      });
      if (error) throw error;
      setStep('code');
      setMessage('Code sent. Check your Gmail inbox, including Spam, then enter the six-digit code below.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'The verification code could not be sent.');
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode() {
    setBusy(true);
    setMessage('Verifying your code…');
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.verifyOtp({
        email: email.trim().toLowerCase(),
        token: code.trim(),
        type: 'email'
      });
      if (error) throw error;
      const requestedNext = new URLSearchParams(window.location.search).get('next');
      const safeNext = requestedNext && requestedNext.startsWith('/') && !requestedNext.startsWith('//')
        ? requestedNext
        : '/';
      window.location.assign(safeNext);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'That code could not be verified. Check it and try again.');
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <div className="auth-mark">⌘</div>
        <div className="auth-eyebrow">OWNER ACCESS · EMAIL VERIFICATION</div>
        <h1>JARVIS</h1>
        <p className="auth-subtitle">Command Center</p>
        {step === 'email' ? (
          <>
            <p className="auth-copy">Enter the owner Gmail address and JARVIS will email you a six-digit sign-in code.</p>
            <div className="auth-form">
              <label htmlFor="owner-email">Gmail address</label>
              <input
                id="owner-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
              <button type="button" onClick={sendCode} disabled={busy || !email.trim()}>
                {busy ? 'Sending code…' : 'Send verification code'}
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="auth-copy">Enter the six-digit code sent to <strong>{email}</strong>.</p>
            <div className="auth-form">
              <label htmlFor="verification-code">Six-digit verification code</label>
              <input
                id="verification-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]*"
                maxLength={6}
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\\D/g, '').slice(0, 6))}
                placeholder="123456"
                required
              />
              <button type="button" onClick={verifyCode} disabled={busy || code.length !== 6}>
                {busy ? 'Verifying…' : 'Verify code and sign in'}
              </button>
              <button className="auth-back" type="button" onClick={sendCode} disabled={busy}>
                Resend code
              </button>
              <button className="auth-back" type="button" onClick={() => { setStep('email'); setCode(''); setMessage('Enter your owner Gmail address to request a new code.'); }} disabled={busy}>
                Change email
              </button>
            </div>
          </>
        )}
        <p className="auth-message" role="status">{message}</p>
        <a className="auth-back" href="/">Return to preview</a>
      </section>
    </main>
  );
}
