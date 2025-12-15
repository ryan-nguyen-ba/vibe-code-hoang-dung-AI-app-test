#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🔍 Quick TypeScript Type Check${NC}"
echo ""

# Track errors
ERRORS=0

# Check frontend
echo -e "${YELLOW}📁 Checking Frontend...${NC}"
if [ -f "frontend/package.json" ]; then
    cd frontend
    if [ -d "node_modules" ] && npm list typescript >/dev/null 2>&1; then
        if npm run type-check >/dev/null 2>&1; then
            echo -e "${GREEN}✅ Frontend: No errors${NC}"
        else
            echo -e "${RED}❌ Frontend: Has TypeScript errors${NC}"
            npm run type-check
            ERRORS=$((ERRORS + 1))
        fi
    else
        echo -e "${YELLOW}⚠️  Frontend: Dependencies not installed. Run: cd frontend && npm install${NC}"
    fi
    cd ..
else
    echo -e "${RED}❌ frontend/package.json not found${NC}"
    ERRORS=$((ERRORS + 1))
fi
echo ""

# Check contentgenius-suite
echo -e "${YELLOW}📁 Checking ContentGenius Suite...${NC}"
if [ -f "contentgenius-suite/package.json" ]; then
    cd contentgenius-suite
    if [ -d "node_modules" ] && npm list typescript >/dev/null 2>&1; then
        if npm run type-check >/dev/null 2>&1; then
            echo -e "${GREEN}✅ ContentGenius Suite: No errors${NC}"
        else
            echo -e "${RED}❌ ContentGenius Suite: Has TypeScript errors${NC}"
            npm run type-check
            ERRORS=$((ERRORS + 1))
        fi
    else
        echo -e "${YELLOW}⚠️  ContentGenius Suite: Dependencies not installed. Run: cd contentgenius-suite && npm install${NC}"
    fi
    cd ..
else
    echo -e "${YELLOW}⚠️  contentgenius-suite/package.json not found (optional)${NC}"
fi
echo ""

# Summary
if [ $ERRORS -eq 0 ]; then
    echo -e "${GREEN}✅ All TypeScript checks passed!${NC}"
    exit 0
else
    echo -e "${RED}❌ Found TypeScript errors in ${ERRORS} project(s)${NC}"
    exit 1
fi
