
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';


export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Note: Middleware cannot access localStorage, so we rely on client-side
    // authentication checks in the protected layout component.
    // This middleware only handles basic route structure.
    
    // Protected routes will be handled by client-side auth checks
    // in the protected layout component

    return NextResponse.next();
}

export const config = {
    matcher: ['/customiser/:path*', '/login', '/signup'],
};