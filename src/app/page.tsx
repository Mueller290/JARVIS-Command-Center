import { redirect } from 'next/navigation';
import Dashboard from './dashboard';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  // Open entrance is intentionally limited to local development and Vercel Preview.
  // This lets the owner enter the workspace and configure security from inside JARVIS.
  // Production deployments retain the owner-only Supabase authentication gate.
  const isDevelopment = process.env.NODE_ENV === 'development';
  const isVercelPreview = process.env.VERCEL_ENV === 'preview';
  if (isDevelopment || isVercelPreview) {
    return <Dashboard authConfigured={false} />;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return <Dashboard authConfigured={false} />;
  const ownerEmail = process.env.JARVIS_OWNER_EMAIL?.trim().toLowerCase();
  if (!ownerEmail) redirect('/login?setup=owner');
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user || user.email?.trim().toLowerCase() !== ownerEmail) redirect('/login');
  return <Dashboard authConfigured signedInEmail={user.email ?? ''} />;
}
