'use client';

import { FormEvent, useState } from 'react';

export default function LoginPage() {
  const [email, setEmail] = useState('aliyahmueller.work@gmail.com');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const [mode, setMode] = useState<'password' | 'email'>('password');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [message, setMessage] = useState('Sign in with your owner password. Email-code sign-in remains available when delivery is configured.');
  const [busy, setBusy] = useState(false);

  async function signInWithPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('Verifying your owner credentials…');
    try {
      const response = await fetch('/api/auth/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to sign in.');
      window.location.assign('/');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  }

  async function sendCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('Checking owner access and sending your one-time code…');
    try {
      const response = await fetch('/api/auth/magic-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to send the verification code.');
      setStep('code');
      setMessage('A six-digit code was requested. Check your inbox and Spam/Junk folder.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to send the verification code.');
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('Verifying your one-time code…');
    try {
      const response = await fetch('/api/auth/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), token: token.trim() })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'That code could not be verified.');
      window.location.assign('/');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'That code could not be verified.');
    } finally {
      setBusy(false);
    }
  }

  return <main className="auth-shell"><section className="auth-card"><div className="auth-mark">⌘</div><div className="auth-eyebrow">OWNER ACCESS · SECURE SIGN-IN</div><h1>JARVIS</h1><p className="auth-subtitle">Command Center</p><p className="auth-copy">Your workspace is protected. Sign in with your authorized owner account.</p>
    <div className="auth-mode-switch"><button type="button" className={mode === 'password' ? 'auth-mode active' : 'auth-mode'} onClick={() => {setMode('password');setStep('email');setToken('');setMessage('Sign in with your owner password.');}}>Owner password</button><button type="button" className={mode === 'email' ? 'auth-mode active' : 'auth-mode'} onClick={() => {setMode('email');setStep('email');setToken('');setMessage('Request a six-digit code by email.');}}>Email code</button></div>
    {mode === 'password' ? <form onSubmit={signInWithPassword} className="auth-form"><label htmlFor="owner-email">Owner email</label><input id="owner-email" type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} /><label htmlFor="owner-password">Password</label><input id="owner-password" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your owner password"/><button type="submit" disabled={busy || !email.trim() || !password}>{busy ? 'Signing in…' : 'Sign in securely'}</button><p className="auth-hint">If you have not set an owner password yet, use the Supabase project dashboard to set one for your existing owner account. JARVIS will never display or store your password in chat.</p></form> : step === 'email' ? <form onSubmit={sendCode} className="auth-form"><label htmlFor="owner-email-code">Email address</label><input id="owner-email-code" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/><button type="submit" disabled={busy || !email.trim()}>{busy ? 'Sending…' : 'Send me a sign-in code'}</button></form> : <form onSubmit={verifyCode} className="auth-form"><label htmlFor="owner-email-confirm">Owner email</label><input id="owner-email-confirm" type="email" value={email} readOnly/><label htmlFor="owner-code">Six-digit verification code</label><input id="owner-code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={token} onChange={e=>setToken(e.target.value.replace(/\D/g, '').slice(0,6))} placeholder="000000"/><button type="submit" disabled={busy || token.length !== 6}>{busy ? 'Verifying…' : 'Verify and sign in'}</button><button type="button" className="auth-back" disabled={busy} onClick={()=>{setStep('email');setToken('');setMessage('Enter your owner email to request another code.')}}>Request another code</button></form>}
    <p className="auth-message" role="status">{message}</p><a className="auth-back" href="/">Return to preview</a></section></main>;
}
