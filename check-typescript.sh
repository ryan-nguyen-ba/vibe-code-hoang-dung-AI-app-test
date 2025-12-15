#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔═══════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   🔍 TypeScript Type Check Script                ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════════╝${NC}"
echo ""

# Function to check TypeScript in a directory
check_typescript() {
    local dir=$1
    local name=$2
    
    echo -e "${YELLOW}📁 Checking ${name}...${NC}"
    
    if [ ! -d "$dir" ]; then
        echo -e "${RED}❌ Directory ${dir} not found${NC}"
        return 1
    fi
    
    if [ ! -f "$dir/tsconfig.json" ]; then
        echo -e "${YELLOW}⚠️  No tsconfig.json found in ${dir}${NC}"
        return 1
    fi
    
    cd "$dir" || return 1
    
    # Check if TypeScript is installed
    if ! npm list typescript >/dev/null 2>&1; then
        echo -e "${YELLOW}⚠️  TypeScript not installed, installing...${NC}"
        npm install --save-dev typescript 2>&1 | grep -v "npm WARN" || true
    fi
    
    # Check if node_modules exists
    if [ ! -d "node_modules" ]; then
        echo -e "${YELLOW}⚠️  node_modules not found, installing dependencies...${NC}"
        npm install 2>&1 | grep -v "npm WARN" || true
    fi
    
    # Run type check
    echo -e "${BLUE}🔍 Running TypeScript type check...${NC}"
    if npm run type-check 2>&1; then
        echo -e "${GREEN}✅ ${name}: No TypeScript errors found!${NC}"
        echo ""
        cd - >/dev/null || return 1
        return 0
    else
        echo -e "${RED}❌ ${name}: TypeScript errors found!${NC}"
        echo ""
        cd - >/dev/null || return 1
        return 1
    fi
}

# Track errors
ERRORS=0

# Check frontend
if ! check_typescript "frontend" "Frontend"; then
    ERRORS=$((ERRORS + 1))
fi

# Check contentgenius-suite
if ! check_typescript "contentgenius-suite" "ContentGenius Suite"; then
    ERRORS=$((ERRORS + 1))
fi

# Summary
echo -e "${BLUE}╔═══════════════════════════════════════════════════╗${NC}"
if [ $ERRORS -eq 0 ]; then
    echo -e "${GREEN}║   ✅ All TypeScript checks passed!            ║${NC}"
else
    echo -e "${RED}║   ❌ Found TypeScript errors in ${ERRORS} project(s) ║${NC}"
fi
echo -e "${BLUE}╚═══════════════════════════════════════════════════╝${NC}"
echo ""

exit $ERRORS
