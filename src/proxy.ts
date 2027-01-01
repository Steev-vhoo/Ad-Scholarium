import { NextResponse, type NextRequest } from 'next/server'

/** The two-step login screens need to know which admin page is open. */
export function proxy(request: NextRequest) {
  const response = NextResponse.next()
  response.headers.append('x-pathname', request.nextUrl.pathname)
  return response
}
export const config = { matcher: '/admin/:path*' }
