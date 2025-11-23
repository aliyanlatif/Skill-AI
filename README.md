# SkillAI - Next.js Authentication App

A Next.js application with email/password authentication using NextAuth.js, ready for backend integration.

## Features

- ✅ Email/Password authentication
- ✅ Protected routes with middleware
- ✅ User dashboard
- ✅ Ready for backend API integration

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

A `.env.local` file has been created automatically with default values. You can update it if needed:

```env
# NextAuth (required)
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here-generate-with-openssl-rand-base64-32

# Backend API URL (optional - only needed when you integrate your backend)
# NEXT_PUBLIC_API_URL=http://localhost:8000
```

**Note:** If `NEXT_PUBLIC_API_URL` is not set, the app will use mock authentication for development (accepts any email/password). This allows you to test the UI without a backend.

### 3. Backend Integration

The app is configured to call your backend API for authentication:

- **Signup**: `POST ${NEXT_PUBLIC_API_URL}/api/auth/signup`

  - Body: `{ name, email, password }`
  - Expected response: `{ id, email, name }` or error

- **Login**: `POST ${NEXT_PUBLIC_API_URL}/api/auth/login`
  - Body: `{ email, password }`
  - Expected response: `{ id, email, name }` or error

Update `NEXT_PUBLIC_API_URL` in `.env.local` to point to your backend when ready.

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
SkillAI/
├── app/
│   ├── api/auth/          # NextAuth API routes
│   ├── dashboard/         # Protected dashboard page
│   ├── login/             # Login page
│   ├── signup/            # Signup page
│   └── layout.tsx         # Root layout
├── components/
│   └── auth/              # Authentication components
├── lib/
│   └── auth.ts            # NextAuth configuration
└── middleware.ts           # Route protection
```

## Notes

- Authentication is handled by NextAuth.js with JWT sessions
- **Development Mode**: Without `NEXT_PUBLIC_API_URL`, the app uses mock authentication (accepts any email/password)
- **Production Mode**: Set `NEXT_PUBLIC_API_URL` to connect to your backend API
- Protected routes are handled by middleware
- The app automatically switches between mock and real authentication based on the `NEXT_PUBLIC_API_URL` environment variable
