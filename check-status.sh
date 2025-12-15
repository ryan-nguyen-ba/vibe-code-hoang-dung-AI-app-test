#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔═══════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   📊 Application Status Check                    ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════════╝${NC}"
echo ""

# Check MongoDB
echo -e "${YELLOW}🗄️  MongoDB Status:${NC}"
if command -v mongod >/dev/null 2>&1; then
    if brew services list | grep mongodb-community | grep started >/dev/null 2>&1; then
        echo -e "   ${GREEN}✅ Running (Local)${NC}"
    else
        echo -e "   ${RED}❌ Not running (Local)${NC}"
    fi
else
    echo -e "   ${YELLOW}⚠️  Not installed locally (may use Atlas)${NC}"
fi
echo ""

# Check Backend
echo -e "${YELLOW}🔧 Backend Status (Port 5000):${NC}"
if lsof -Pi :5000 -sTCP:LISTEN -t >/dev/null 2>&1; then
    PID=$(lsof -ti:5000)
    echo -e "   ${GREEN}✅ Running (PID: $PID)${NC}"
    
    # Test API
    if curl -s http://localhost:5000 >/dev/null 2>&1; then
        echo -e "   ${GREEN}✅ API responding${NC}"
        echo -e "   ${BLUE}URL: http://localhost:5000${NC}"
    else
        echo -e "   ${RED}❌ Not responding${NC}"
    fi
else
    echo -e "   ${RED}❌ Not running${NC}"
fi
echo ""

# Check Frontend
echo -e "${YELLOW}🎨 Frontend Status (Port 3000):${NC}"
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1; then
    PID=$(lsof -ti:3000)
    echo -e "   ${GREEN}✅ Running (PID: $PID)${NC}"
    
    # Test URL
    if curl -s http://localhost:3000 >/dev/null 2>&1; then
        echo -e "   ${GREEN}✅ Server responding${NC}"
        echo -e "   ${BLUE}URL: http://localhost:3000${NC}"
    else
        echo -e "   ${RED}❌ Not responding${NC}"
    fi
else
    echo -e "   ${RED}❌ Not running${NC}"
fi
echo ""

# Summary
echo -e "${BLUE}╔═══════════════════════════════════════════════════╗${NC}"
if lsof -Pi :5000 -sTCP:LISTEN -t >/dev/null 2>&1 && lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo -e "${GREEN}║   ✅ All services are running!                   ║${NC}"
    echo -e "${BLUE}╚═══════════════════════════════════════════════════╝${NC}"
    echo ""
    echo -e "${GREEN}🎉 Application is ready to use!${NC}"
    echo -e "${BLUE}   Backend:  http://localhost:5000${NC}"
    echo -e "${BLUE}   Frontend: http://localhost:3000${NC}"
else
    echo -e "${YELLOW}║   ⚠️  Some services are not running             ║${NC}"
    echo -e "${BLUE}╚═══════════════════════════════════════════════════╝${NC}"
    echo ""
    echo -e "${YELLOW}💡 To start all services:${NC}"
    echo -e "   ${BLUE}./start-all.sh${NC}"
fi
echo ""










