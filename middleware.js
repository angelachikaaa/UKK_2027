import { NextResponse } from 'next/server';

const ROLE_HOME = {
  admin: '/admin/dashboard',
  organizer: '/organizer/homepage',
  user: '/user/homepage',
};

function homeFor(role) {
  return ROLE_HOME[role] || ROLE_HOME.user;
}

export function middleware(request) {
  const token = request.cookies.get('token')?.value;
  const role = request.cookies.get('role')?.value;
  const { pathname } = request.nextUrl;

  if (token && pathname === '/') {
    return NextResponse.redirect(new URL(homeFor(role), request.url));
  }

  const isPublicPage =
    pathname === '/' || pathname.startsWith('/login') || pathname.startsWith('/register') || (pathname.startsWith('/user/events/') && pathname !== '/user/events') || pathname.startsWith('/_next') || pathname.startsWith('/api');

  if (!isPublicPage && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (token && !isPublicPage) {
    if (role === 'admin' && (pathname.startsWith('/user') || pathname.startsWith('/organizer'))) {
      return NextResponse.redirect(new URL(homeFor(role), request.url));
    }

    if (role === 'organizer' && (pathname.startsWith('/user') || pathname.startsWith('/admin'))) {
      return NextResponse.redirect(new URL(homeFor(role), request.url));
    }

    if (role === 'user' && (pathname.startsWith('/admin') || pathname.startsWith('/organizer'))) {
      return NextResponse.redirect(new URL(homeFor(role), request.url));
    }
  }

  if (token && (pathname === '/login' || pathname === '/register')) {
    return NextResponse.redirect(new URL(homeFor(role), request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
