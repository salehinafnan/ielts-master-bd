import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const protectedPrefixes = [
    '/dashboard',
    '/profile',
    '/academy',
    '/tests',
    '/cambridge-grader',
    '/exam',
    '/admin',
    '/pricing',
  ];

  const isProtected = protectedPrefixes.some((prefix) =>
    request.nextUrl.pathname.startsWith(prefix)
  );

  if (isProtected && !user) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = '/login';
    redirectUrl.searchParams.set('redirectTo', request.nextUrl.pathname);
    return NextResponse.redirect(redirectUrl);
  }

  const authEntryRoutes = ['/login', '/register'];
  const isAuthEntryRoute = authEntryRoutes.some(
    (route) =>
      request.nextUrl.pathname === route || request.nextUrl.pathname.startsWith(`${route}/`)
  );

  if (isAuthEntryRoute && user) {
    const requestedRedirect = request.nextUrl.searchParams.get('redirectTo') || '/dashboard';
    const safeRedirect =
      requestedRedirect.startsWith('/') &&
      !requestedRedirect.startsWith('//') &&
      !authEntryRoutes.some(
        (route) => requestedRedirect === route || requestedRedirect.startsWith(`${route}/`)
      )
        ? requestedRedirect
        : '/dashboard';

    const redirectResponse = NextResponse.redirect(new URL(safeRedirect, request.url));
    for (const cookie of response.cookies.getAll()) {
      redirectResponse.cookies.set(cookie);
    }
    return redirectResponse;
  }

  return response;
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/profile/:path*',
    '/academy/:path*',
    '/tests/:path*',
    '/cambridge-grader/:path*',
    '/exam/:path*',
    '/admin/:path*',
    '/pricing/:path*',
    '/login/:path*',
    '/register/:path*',
  ],
};
