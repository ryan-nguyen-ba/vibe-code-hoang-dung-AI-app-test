#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔═══════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   🔄 Reset and Restart Application               ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════════╝${NC}"
echo ""

# Step 1: Stop all services
echo -e "${YELLOW}📋 Step 1: Stopping all services...${NC}"
echo ""

# Stop processes from PID files
if [ -f ".backend.pid" ]; then
    BACKEND_PID=$(cat .backend.pid)
    if ps -p $BACKEND_PID > /dev/null 2>&1; then
        echo -e "${YELLOW}Stopping backend (PID: $BACKEND_PID)...${NC}"
        kill $BACKEND_PID 2>/dev/null
        sleep 1
    fi
    rm .backend.pid
fi

if [ -f ".frontend.pid" ]; then
    FRONTEND_PID=$(cat .frontend.pid)
    if ps -p $FRONTEND_PID > /dev/null 2>&1; then
        echo -e "${YELLOW}Stopping frontend (PID: $FRONTEND_PID)...${NC}"
        kill $FRONTEND_PID 2>/dev/null
        sleep 1
    fi
    rm .frontend.pid
fi

# Kill by port (force)
if lsof -ti:5000 >/dev/null 2>&1; then
    echo -e "${YELLOW}Killing process on port 5000...${NC}"
    kill -9 $(lsof -ti:5000) 2>/dev/null
    sleep 1
fi

if lsof -ti:3000 >/dev/null 2>&1; then
    echo -e "${YELLOW}Killing process on port 3000...${NC}"
    kill -9 $(lsof -ti:3000) 2>/dev/null
    sleep 1
fi

echo -e "${GREEN}✅ All services stopped${NC}"
echo ""

# Step 2: Clean logs
echo -e "${YELLOW}📋 Step 2: Cleaning log files...${NC}"
if [ -f "backend.log" ]; then
    > backend.log
    echo -e "${GREEN}✅ Cleaned backend.log${NC}"
fi
if [ -f "frontend.log" ]; then
    > frontend.log
    echo -e "${GREEN}✅ Cleaned frontend.log${NC}"
fi
echo ""

# Step 3: Reset database (Mock DB or MongoDB)
echo -e "${YELLOW}📋 Step 3: Database reset options...${NC}"
echo ""
echo -e "${BLUE}Choose database reset option:${NC}"
echo -e "  1) ${GREEN}Reset Mock DB (In-Memory)${NC} - Data will be cleared when backend restarts"
echo -e "  2) ${GREEN}Reset MongoDB Local${NC} - Drop all collections"
echo -e "  3) ${GREEN}Skip database reset${NC} - Keep existing data"
echo ""
read -p "Enter choice (1-3) [default: 1]: " db_choice
db_choice=${db_choice:-1}

case $db_choice in
    2)
        echo -e "${YELLOW}Resetting MongoDB...${NC}"
        if command -v mongosh >/dev/null 2>&1; then
            mongosh idea-management --eval "db.dropDatabase()" 2>/dev/null
            echo -e "${GREEN}✅ MongoDB database reset${NC}"
        elif command -v mongo >/dev/null 2>&1; then
            mongo idea-management --eval "db.dropDatabase()" 2>/dev/null
            echo -e "${GREEN}✅ MongoDB database reset${NC}"
        else
            echo -e "${YELLOW}⚠️  MongoDB client not found. Skipping...${NC}"
        fi
        ;;
    3)
        echo -e "${YELLOW}⏭️  Skipping database reset${NC}"
        ;;
    *)
        echo -e "${YELLOW}ℹ️  Mock DB will be reset automatically on backend restart${NC}"
        ;;
esac
echo ""

# Step 4: Clear node_modules cache (optional)
echo -e "${YELLOW}📋 Step 4: Checking dependencies...${NC}"
read -p "Reinstall dependencies? (y/N) [default: N]: " reinstall
reinstall=${reinstall:-N}

if [[ "$reinstall" =~ ^[Yy]$ ]]; then
    echo -e "${YELLOW}Removing node_modules...${NC}"
    rm -rf backend/node_modules frontend/node_modules
    echo -e "${GREEN}✅ Removed node_modules${NC}"
    
    echo -e "${YELLOW}Installing backend dependencies...${NC}"
    cd backend && npm install && cd ..
    echo -e "${GREEN}✅ Backend dependencies installed${NC}"
    
    echo -e "${YELLOW}Installing frontend dependencies...${NC}"
    cd frontend && npm install && cd ..
    echo -e "${GREEN}✅ Frontend dependencies installed${NC}"
else
    echo -e "${YELLOW}⏭️  Keeping existing dependencies${NC}"
fi
echo ""

# Step 5: Start services
echo -e "${BLUE}╔═══════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   🚀 Starting Services                           ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════════╝${NC}"
echo ""

# Start backend
echo -e "${YELLOW}Starting backend...${NC}"
cd backend
npm run dev > ../backend.log 2>&1 &
BACKEND_PID=$!
cd ..
echo "$BACKEND_PID" > .backend.pid

echo -e "${GREEN}✅ Backend starting (PID: $BACKEND_PID)${NC}"
echo -e "${YELLOW}   Waiting for backend...${NC}"

# Wait for backend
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

# Check backend status
if ! curl -s http://localhost:5000 >/dev/null 2>&1; then
    echo -e "${RED}❌ Backend failed to start${NC}"
    echo -e "${YELLOW}   Check logs: tail -f backend.log${NC}"
    exit 1
fi

# Start frontend
echo -e "${YELLOW}Starting frontend...${NC}"
cd frontend
npm run dev > ../frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..
echo "$FRONTEND_PID" > .frontend.pid

echo -e "${GREEN}✅ Frontend starting (PID: $FRONTEND_PID)${NC}"
echo -e "${YELLOW}   Waiting for frontend...${NC}"

# Wait for frontend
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
echo -e "${GREEN}║   🎉 Reset and Restart Complete!                 ║${NC}"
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
echo -e "   ${YELLOW}./stop-all.sh${NC}"
echo ""
echo -e "${GREEN}✨ Ready to go! ✨${NC}"
echo ""




