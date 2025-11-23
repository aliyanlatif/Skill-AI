import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl
    const token = req.nextauth.token

    // Public routes
    const publicRoutes = ["/login", "/signup", "/", "/forgot-password", "/reset-password"]
    const isPublicRoute = publicRoutes.includes(pathname)

    // Redirect to dashboard if logged in and trying to access auth pages
    if (token && (pathname === "/login" || pathname === "/signup" || pathname === "/forgot-password" || pathname === "/reset-password")) {
      return NextResponse.redirect(new URL("/dashboard", req.url))
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl
        const publicRoutes = ["/login", "/signup", "/", "/forgot-password", "/reset-password"]

        // Allow access to public routes
        if (publicRoutes.includes(pathname)) {
          return true
        }

        // Require token for protected routes
        return !!token
      },
    },
  }
)

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
