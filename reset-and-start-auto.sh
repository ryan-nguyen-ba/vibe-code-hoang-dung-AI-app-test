#!/bin/bash

# Auto reset and start script (no user interaction)
# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}╔═══════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   🔄 Auto Reset and Restart Application         ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════════╝${NC}"
echo ""

# Step 1: Stop all services
echo -e "${YELLOW}📋 Step 1: Stopping all services...${NC}"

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

# Remove PID files
rm -f .backend.pid .frontend.pid
echo -e "${GREEN}✅ All services stopped${NC}"
echo ""

# Step 2: Clean logs
echo -e "${YELLOW}📋 Step 2: Cleaning log files...${NC}"
> backend.log 2>/dev/null
> frontend.log 2>/dev/null
echo -e "${GREEN}✅ Logs cleaned${NC}"
echo ""

# Step 3: Reset MongoDB if available (skip if not)
echo -e "${YELLOW}📋 Step 3: Checking database...${NC}"
if command -v mongosh >/dev/null 2>&1; then
    echo -e "${YELLOW}Resetting MongoDB database...${NC}"
    mongosh idea-management --eval "db.dropDatabase()" 2>/dev/null && \
        echo -e "${GREEN}✅ MongoDB database reset${NC}" || \
        echo -e "${YELLOW}⚠️  MongoDB reset skipped (using Mock DB)${NC}"
elif command -v mongo >/dev/null 2>&1; then
    echo -e "${YELLOW}Resetting MongoDB database...${NC}"
    mongo idea-management --eval "db.dropDatabase()" 2>/dev/null && \
        echo -e "${GREEN}✅ MongoDB database reset${NC}" || \
        echo -e "${YELLOW}⚠️  MongoDB reset skipped (using Mock DB)${NC}"
else
    echo -e "${YELLOW}ℹ️  MongoDB not found - will use Mock DB${NC}"
fi
echo ""

# Step 4: Start services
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
    if [ $i -eq 30 ]; then
        echo ""
        echo -e "${RED}❌ Backend failed to start${NC}"
        echo -e "${YELLOW}   Check logs: tail -f backend.log${NC}"
        exit 1
    fi
    echo -n "."
done
echo ""
echo ""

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
    if [ $i -eq 30 ]; then
        echo ""
        echo -e "${YELLOW}⚠️  Frontend may still be starting...${NC}"
    fi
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




