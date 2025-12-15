#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔═══════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   🛑 Stopping Idea Management Application        ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════════╝${NC}"
echo ""

# Stop processes from PID files
if [ -f ".backend.pid" ]; then
    BACKEND_PID=$(cat .backend.pid)
    if ps -p $BACKEND_PID > /dev/null 2>&1; then
        echo -e "${YELLOW}Stopping backend (PID: $BACKEND_PID)...${NC}"
        kill $BACKEND_PID 2>/dev/null
        echo -e "${GREEN}✅ Backend stopped${NC}"
    else
        echo -e "${YELLOW}⚠️  Backend process not found${NC}"
    fi
    rm .backend.pid
fi

if [ -f ".frontend.pid" ]; then
    FRONTEND_PID=$(cat .frontend.pid)
    if ps -p $FRONTEND_PID > /dev/null 2>&1; then
        echo -e "${YELLOW}Stopping frontend (PID: $FRONTEND_PID)...${NC}"
        kill $FRONTEND_PID 2>/dev/null
        echo -e "${GREEN}✅ Frontend stopped${NC}"
    else
        echo -e "${YELLOW}⚠️  Frontend process not found${NC}"
    fi
    rm .frontend.pid
fi

# Fallback: Kill by port
echo ""
echo -e "${YELLOW}Checking for remaining processes...${NC}"

if lsof -ti:5000 >/dev/null 2>&1; then
    echo -e "${YELLOW}Found process on port 5000, killing...${NC}"
    kill -9 $(lsof -ti:5000) 2>/dev/null
    echo -e "${GREEN}✅ Port 5000 cleared${NC}"
fi

if lsof -ti:3000 >/dev/null 2>&1; then
    echo -e "${YELLOW}Found process on port 3000, killing...${NC}"
    kill -9 $(lsof -ti:3000) 2>/dev/null
    echo -e "${GREEN}✅ Port 3000 cleared${NC}"
fi

echo ""
echo -e "${GREEN}╔═══════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║   ✅ All services stopped successfully!          ║${NC}"
echo -e "${GREEN}╚═══════════════════════════════════════════════════╝${NC}"
echo ""










