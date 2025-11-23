# Quick Start Guide - Connect Frontend to Backend

## Prerequisites

- PostgreSQL installed and running
- Python 3.8+ installed
- Node.js 18+ installed

## Step 1: Setup Backend

1. **Navigate to backend directory:**

   ```bash
   cd ../hackathon-final
   ```

2. **Install Python dependencies:**

   ```bash
   bash ./scripts/install_deps.sh
   # Or manually: pip install -r requirements.txt
   ```

3. **Initialize database:**

   ```bash
   bash ./scripts/init_local_db.sh
   ```

4. **Run database migrations:**

   ```bash
   alembic upgrade head
   ```

5. **Create `.env` file** (if not exists):

   ```bash
   # In hackathon-final directory
   cat > .env << EOF
   DATABASE_URL=postgresql+asyncpg://hackathon_final_admin:admin123@localhost:5432/hackathon_final_db
   SYNC_DATABASE_URL=postgresql://hackathon_final_admin:admin123@localhost:5432/hackathon_final_db
   JWT_SECRET_KEY=$(openssl rand -base64 32)
   JWT_ALGORITHM=HS256
   JWT_EXPIRATION_MINUTES=60
   APP_NAME=SkillPilot AI Backend
   EOF
   ```

6. **Start backend server:**

   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

   ✅ Backend should be running at: `http://localhost:8000`
   ✅ API docs available at: `http://localhost:8000/docs`

## Step 2: Setup Frontend

1. **Navigate to frontend directory:**

   ```bash
   cd ../SkillAI
   ```

2. **Update `.env.local` file:**

   ```bash
   # Create or update .env.local
   cat > .env.local << EOF
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=$(openssl rand -base64 32)
   NEXT_PUBLIC_API_URL=http://localhost:8000
   EOF
   ```

3. **Install dependencies (if not already done):**

   ```bash
   npm install
   ```

4. **Start frontend:**

   ```bash
   npm run dev
   ```

   ✅ Frontend should be running at: `http://localhost:3000`

## Step 3: Test Connection

1. Open `http://localhost:3000` in your browser
2. Try signing up with a new account
3. Try logging in
4. Complete your profile

## Troubleshooting

### Backend won't start

- Check if PostgreSQL is running: `pg_isready`
- Check if database exists: `psql -U hackathon_final_admin -d hackathon_final_db -c "SELECT 1;"`
- Check if port 8000 is available: `lsof -i :8000`

### Frontend can't connect to backend

- Verify backend is running: `curl http://localhost:8000/system/ping`
- Check `NEXT_PUBLIC_API_URL` in `.env.local`
- Check browser console for CORS errors

### Database errors

- Make sure migrations are run: `alembic upgrade head`
- Check database connection string in `.env`

## API Endpoints

- `POST /user/signup` - Register new user
- `POST /user/signin` - Login user
- `GET /user/job-roles` - Get job roles
- `GET /tech-stacks` - Get tech stacks
- `GET /user/profile/{user_id}` - Get user profile
- `POST /user/profile` - Update user profile

## Notes

- Backend uses JWT tokens for authentication
- Tokens are stored in localStorage
- User ID is extracted from JWT token and stored
- Frontend automatically falls back to dummy data if backend is unavailable
