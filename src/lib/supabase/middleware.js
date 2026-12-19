import { NextResponse } from 'next/server';

export async function updateSession(request) {
  const supabaseResponse = NextResponse.next({
    request,
  });

  const userSessionCookie = request.cookies.get('user_session');
  const pathname = request.nextUrl.pathname;

  const isAuthPage =
    pathname.startsWith('/login') ||
    pathname.startsWith('/signup') ||
    pathname.startsWith('/register') ||
    pathname.startsWith('/forgot-password') ||
    pathname.startsWith('/verify-email');
  const isProtectedPath =
    pathname.startsWith('/super-admin') ||
    pathname.startsWith('/accounting') ||
    pathname.startsWith('/whatsapp-inbox') ||
    pathname.startsWith('/ai-assistant');

  // Protect internal routes if not logged in
  if (isProtectedPath && !userSessionCookie) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
