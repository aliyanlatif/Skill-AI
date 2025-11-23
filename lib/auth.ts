import { NextAuthOptions } from "next-auth"
import NextAuth from "next-auth/next"
import CredentialsProvider from "next-auth/providers/credentials"
import { getServerSession } from "next-auth"

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET || "default-secret-key-for-development-only",
  providers: [
    CredentialsProvider({
      name: "Email",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        // Mock authentication for development (remove when backend is ready)
        // Accept any email/password combination for now
        // In production, this will call your backend API
        
        const apiUrl = process.env.NEXT_PUBLIC_API_URL

        if (apiUrl) {
          // Backend API is configured, use it
          try {
            const response = await fetch(`${apiUrl}/user/signin`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                email: credentials.email,
                password: credentials.password,
              }),
            })

            if (!response.ok) {
              return null
            }

            const authData = await response.json()
            
            // Decode JWT token to get user info (simple base64 decode for now)
            // In production, you might want to verify the token properly
            if (authData.token) {
              try {
                const tokenParts = authData.token.split('.')
                if (tokenParts.length === 3) {
                  const payload = JSON.parse(atob(tokenParts[1]))
                  const userId = payload.sub || payload.user_id || payload.id || "unknown"
                  
                  return {
                    id: String(userId),
                    email: credentials.email,
                    name: payload.name || credentials.email.split("@")[0],
                  }
                }
              } catch (e) {
                // If token decode fails, return basic user info
                return {
                  id: "user-id",
                  email: credentials.email,
                  name: credentials.email.split("@")[0],
                }
              }
            }

            return null
          } catch (error: any) {
            // Check if it's a connection error
            if (error?.code === 'ECONNREFUSED' || error?.message?.includes('ECONNREFUSED') || error?.message?.includes('fetch failed')) {
              console.error("Backend server is not running. Falling back to mock authentication.")
              // Fall back to mock auth if backend is unavailable
              return {
                id: "mock-user-id",
                email: credentials.email,
                name: credentials.email.split("@")[0],
              }
            }
            console.error("Auth error:", error)
            return null
          }
        } else {
          // No backend API configured, use mock authentication
          // Accept any email/password for development
          return {
            id: "mock-user-id",
            email: credentials.email,
            name: credentials.email.split("@")[0],
          }
        }
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
      }
      return session
    },
  },
}

export default NextAuth(authOptions)

// Helper function to get session in server components
export const getServerAuthSession = () => getServerSession(authOptions)
