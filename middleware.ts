import { NextResponse, type NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Temporary open entrance for local development and Vercel Preview deployments only.
  // Production deployments continue to use the owner-authentication flow.
  const isDevelopment = process.env.NODE_ENV === 'development';
  const isVercelPreview = process.env.VERCEL_ENV === 'preview';
  if (isDevelopment || isVercelPreview) {
    const response = NextResponse.next();
    response.headers.set('Cache-Control', 'private, no-store');
    response.headers.set('X-JARVIS-Access-Mode', 'development-preview');
    return response;
  }

  // Production authentication is enforced by the server-rendered home page.
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)']
};
