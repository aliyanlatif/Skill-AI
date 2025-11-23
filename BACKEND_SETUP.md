# Backend Setup and Connection Guide

## Step 1: Setup Backend Environment

1. **Navigate to backend directory:**

   ```bash
   cd hackathon-final
   ```

2. **Install dependencies:**

   ```bash
   bash ./scripts/install_deps.sh
   ```

3. **Initialize database:**

   ```bash
   bash ./scripts/init_local_db.sh
   ```

4. **Run database migrations:**

   ```bash
   alembic upgrade head
   ```

5. **Create `.env` file** (copy from `.env.example` if exists, or create new):

   ```bash
   # In hackathon-final directory
   cp .env.example .env
   # Or create manually with the values from .env.example
   ```

6. **Start the backend server:**

   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

   The backend will run on: `http://localhost:8000`

## Step 2: Update Frontend Environment

1. **Update `.env.local` in SkillAI directory:**

   ```env
   # NextAuth
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=your-secret-key-here-generate-with-openssl-rand-base64-32

   # Backend API URL
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```

## Step 3: Verify Backend is Running

Visit `http://localhost:8000/docs` to see the Swagger API documentation.

## Backend API Endpoints

- `POST /user/signup` - User registration
- `POST /user/signin` - User login
- `GET /user/job-roles` - Get available job roles
- `GET /user/profile/{user_id}` - Get user profile
- `POST /user/profile` - Update user profile
- `GET /tech-stacks` - Get tech stacks

## Notes

- Backend uses JWT tokens for authentication
- Default backend port: 8000
- Default frontend port: 3000
- Make sure PostgreSQL is running before starting the backend
