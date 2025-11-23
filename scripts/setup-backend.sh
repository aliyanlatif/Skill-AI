#!/bin/bash

# Script to help setup and run the backend

echo "🚀 Setting up Backend Connection..."
echo ""

# Check if backend directory exists
if [ ! -d "../hackathon-final" ]; then
  echo "❌ Error: hackathon-final directory not found!"
  echo "Please make sure the backend is in the hackathon-final directory."
  exit 1
fi

echo "✅ Backend directory found"
echo ""

# Check if .env.local exists
if [ ! -f ".env.local" ]; then
  echo "📝 Creating .env.local file..."
  cat > .env.local << EOF
# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=$(openssl rand -base64 32)

# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:8000
EOF
  echo "✅ Created .env.local file"
else
  echo "✅ .env.local already exists"
fi

echo ""
echo "📋 Next Steps:"
echo ""
echo "1. Start the backend server:"
echo "   cd ../hackathon-final"
echo "   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"
echo ""
echo "2. In another terminal, start the frontend:"
echo "   npm run dev"
echo ""
echo "3. The frontend will connect to the backend at http://localhost:8000"
echo ""

