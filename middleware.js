// middleware.js
import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

const PUBLIC_PATHS = ['/signin', '/signup', '/api/auth/signin', '/api/auth/signout'];

export async function middleware(req) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  const url = req.nextUrl.clone();
  if (PUBLIC_PATHS.includes(url.pathname) || token) {
    return NextResponse.next();
  }

  url.pathname = '/signin';
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
