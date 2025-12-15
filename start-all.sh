#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔═══════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   🚀 Starting Idea Management Application        ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════════╝${NC}"
echo ""

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check Node.js
echo -e "${YELLOW}📦 Checking prerequisites...${NC}"
if ! command_exists node; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js >= 16.x${NC}"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    echo -e "${RED}❌ Node.js version must be >= 16.x (current: $(node -v))${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Node.js $(node -v)${NC}"
echo -e "${GREEN}✅ npm $(npm -v)${NC}"
echo ""

# Check MongoDB (for local setup)
echo -e "${YELLOW}🗄️  Checking MongoDB...${NC}"
if command_exists mongod; then
    if brew services list | grep mongodb-community | grep started >/dev/null 2>&1; then
        echo -e "${GREEN}✅ MongoDB is running locally${NC}"
    else
        echo -e "${YELLOW}⚠️  MongoDB installed but not running${NC}"
        echo -e "${YELLOW}   Starting MongoDB...${NC}"
        brew services start mongodb-community
        sleep 2
        echo -e "${GREEN}✅ MongoDB started${NC}"
    fi
else
    echo -e "${YELLOW}⚠️  MongoDB not found locally. Make sure you have:${NC}"
    echo -e "${YELLOW}   1. MongoDB Atlas configured, OR${NC}"
    echo -e "${YELLOW}   2. MongoDB installed locally${NC}"
fi
echo ""

# Check backend dependencies
echo -e "${YELLOW}📦 Checking backend dependencies...${NC}"
if [ ! -d "backend/node_modules" ]; then
    echo -e "${YELLOW}⚠️  Backend dependencies not installed${NC}"
    echo -e "${YELLOW}   Installing...${NC}"
    cd backend && npm install && cd ..
    echo -e "${GREEN}✅ Backend dependencies installed${NC}"
else
    echo -e "${GREEN}✅ Backend dependencies exist${NC}"
fi
echo ""

# Check frontend dependencies
echo -e "${YELLOW}📦 Checking frontend dependencies...${NC}"
if [ ! -d "frontend/node_modules" ]; then
    echo -e "${YELLOW}⚠️  Frontend dependencies not installed${NC}"
    echo -e "${YELLOW}   Installing...${NC}"
    cd frontend && npm install && cd ..
    echo -e "${GREEN}✅ Frontend dependencies installed${NC}"
else
    echo -e "${GREEN}✅ Frontend dependencies exist${NC}"
fi
echo ""

# Check backend .env
echo -e "${YELLOW}⚙️  Checking configuration...${NC}"
if [ ! -f "backend/.env" ]; then
    echo -e "${RED}❌ backend/.env not found!${NC}"
    echo -e "${YELLOW}   Creating default .env file...${NC}"
    cat > backend/.env << 'EOF'
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/idea-management
JWT_SECRET=change_this_secret_key_in_production_$(date +%s)
JWT_EXPIRE=30d
EOF
    echo -e "${GREEN}✅ Created backend/.env${NC}"
    echo -e "${YELLOW}   ⚠️  Please update JWT_SECRET and MONGODB_URI if needed!${NC}"
else
    echo -e "${GREEN}✅ backend/.env exists${NC}"
fi

# Check frontend .env
if [ ! -f "frontend/.env" ]; then
    echo -e "${YELLOW}   Creating frontend/.env...${NC}"
    echo "VITE_API_URL=http://localhost:5000/api" > frontend/.env
    echo -e "${GREEN}✅ Created frontend/.env${NC}"
else
    echo -e "${GREEN}✅ frontend/.env exists${NC}"
fi
echo ""

# Check if ports are available
echo -e "${YELLOW}🔌 Checking ports...${NC}"
if lsof -Pi :5000 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo -e "${YELLOW}⚠️  Port 5000 is already in use${NC}"
    echo -e "${YELLOW}   Killing process...${NC}"
    kill -9 $(lsof -ti:5000) 2>/dev/null
    sleep 1
fi

if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo -e "${YELLOW}⚠️  Port 3000 is already in use${NC}"
    echo -e "${YELLOW}   Killing process...${NC}"
    kill -9 $(lsof -ti:3000) 2>/dev/null
    sleep 1
fi
echo -e "${GREEN}✅ Ports 5000 and 3000 are available${NC}"
echo ""

# Start backend
echo -e "${BLUE}╔═══════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   🔧 Starting Backend Server                     ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════════╝${NC}"
echo ""

cd backend
npm run dev > ../backend.log 2>&1 &
BACKEND_PID=$!
cd ..

echo -e "${GREEN}✅ Backend starting... (PID: $BACKEND_PID)${NC}"
echo -e "${YELLOW}   Waiting for backend to be ready...${NC}"

# Wait for backend to start (max 30 seconds)
for i in {1..30}; do
    if curl -s http://localhost:5000 >/dev/null 2>&1; then
        echo -e "${GREEN}✅ Backend is ready!${NC}"
        break
    fi
    sleep 1
    echo -n "."
done
echo ""
echo ""

# Check if backend started successfully
if ! curl -s http://localhost:5000 >/dev/null 2>&1; then
    echo -e "${RED}❌ Backend failed to start. Check backend.log for errors:${NC}"
    echo -e "${YELLOW}   tail -f backend.log${NC}"
    exit 1
fi

# Start frontend
echo -e "${BLUE}╔═══════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   🎨 Starting Frontend Server                    ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════════╝${NC}"
echo ""

cd frontend
npm run dev > ../frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

echo -e "${GREEN}✅ Frontend starting... (PID: $FRONTEND_PID)${NC}"
echo -e "${YELLOW}   Waiting for frontend to be ready...${NC}"

# Wait for frontend to start (max 30 seconds)
for i in {1..30}; do
    if curl -s http://localhost:3000 >/dev/null 2>&1; then
        echo -e "${GREEN}✅ Frontend is ready!${NC}"
        break
    fi
    sleep 1
    echo -n "."
done
echo ""
echo ""

# Success message
echo -e "${GREEN}╔═══════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║   🎉 Application Started Successfully!           ║${NC}"
echo -e "${GREEN}╚═══════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}📍 URLs:${NC}"
echo -e "   Backend:  ${GREEN}http://localhost:5000${NC}"
echo -e "   Frontend: ${GREEN}http://localhost:3000${NC}"
echo ""
echo -e "${BLUE}📊 Process IDs:${NC}"
echo -e "   Backend:  ${YELLOW}$BACKEND_PID${NC}"
echo -e "   Frontend: ${YELLOW}$FRONTEND_PID${NC}"
echo ""
echo -e "${BLUE}📝 Logs:${NC}"
echo -e "   Backend:  ${YELLOW}tail -f backend.log${NC}"
echo -e "   Frontend: ${YELLOW}tail -f frontend.log${NC}"
echo ""
echo -e "${BLUE}🛑 To stop:${NC}"
echo -e "   ${YELLOW}kill $BACKEND_PID $FRONTEND_PID${NC}"
echo -e "   ${YELLOW}Or use: ./stop-all.sh${NC}"
echo ""
echo -e "${BLUE}🧪 Quick Test:${NC}"
echo -e "   ${YELLOW}curl http://localhost:5000${NC}"
echo -e "   ${YELLOW}Open browser: http://localhost:3000${NC}"
echo ""
echo -e "${GREEN}✨ Happy coding! ✨${NC}"
echo ""

# Save PIDs for stop script
echo "$BACKEND_PID" > .backend.pid
echo "$FRONTEND_PID" > .frontend.pid

# Keep script running (optional - comment out if you want it to exit)
# echo -e "${YELLOW}Press Ctrl+C to stop all services...${NC}"
# wait










