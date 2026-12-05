import { redirect } from 'next/navigation';

// The temporary development preview opens directly at the Command Center.
// Keep /login from presenting the old email-code form in this development branch.
export default function LoginPage() {
  redirect('/');
}
