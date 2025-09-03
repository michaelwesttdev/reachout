// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getProfile } from './actions/auth_actions';

const ProtectedPages = [
    "/dashboard",
    "/chat",
    "/help-centers",
    "/profile",
    "/quiz",
    "/resources",
    "stories"
]
const AdminRoles = [
  "Admin","SuperAdmin"
]

export async function middleware(request: NextRequest) {
  // Example: Redirect if a specific cookie is not present
  const hasAuthCookie = request.cookies.get(process.env.SESSION_COOKIE_KEY||"");

  //not authenticated
  if (!hasAuthCookie && ProtectedPages.some(page=>request.nextUrl.pathname.startsWith(page))) {
    return NextResponse.redirect(new URL('/auth', request.url));
  }

  if(hasAuthCookie && (request.nextUrl.pathname.startsWith("/auth") || request.nextUrl.pathname === "/")){
     return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  /* TODO: get user data and check user's role for admin priviledges */
  const user = await getProfile()
  const isAdmin = AdminRoles.some(r=>r===user?.user.role);
    if(!isAdmin && request.nextUrl.pathname.startsWith("/admin")){
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  

  // Example: Set a header on the response
  const response = NextResponse.next();
  response.headers.set('X-Custom-Header', 'Auth Passed!');

  return response;
}

// Optional: Define a matcher to run middleware only on specific paths
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - api (API routes)
     */
    '/((?!_next/static|_next/image|favicon.ico|api|/).*)',

  ],
};