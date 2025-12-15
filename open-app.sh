#!/bin/bash

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}╔═══════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   🌐 Mở Ứng Dụng Trong Browser                   ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════════╝${NC}"
echo ""

# Check if servers are running
echo -e "${YELLOW}🔍 Đang kiểm tra trạng thái servers...${NC}"
echo ""

FRONTEND_OK=false
BACKEND_OK=false

# Check frontend
if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 | grep -q "200"; then
    echo -e "${GREEN}✅ Frontend đang chạy trên http://localhost:3000${NC}"
    FRONTEND_OK=true
else
    echo -e "${RED}❌ Frontend không phản hồi trên port 3000${NC}"
fi

# Check backend
if curl -s -o /dev/null -w "%{http_code}" http://localhost:5001 | grep -q "200"; then
    echo -e "${GREEN}✅ Backend đang chạy trên http://localhost:5001${NC}"
    BACKEND_OK=true
else
    echo -e "${RED}❌ Backend không phản hồi trên port 5001${NC}"
fi

echo ""

if [ "$FRONTEND_OK" = true ] && [ "$BACKEND_OK" = true ]; then
    echo -e "${GREEN}✅ Tất cả servers đã sẵn sàng!${NC}"
    echo ""
    echo -e "${YELLOW}🌐 Đang mở browser...${NC}"
    echo ""
    
    # Open in default browser
    open http://localhost:3000 2>/dev/null
    
    echo -e "${GREEN}╔═══════════════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║   ✅ Đã mở ứng dụng trong browser!               ║${NC}"
    echo -e "${GREEN}╚═══════════════════════════════════════════════════╝${NC}"
    echo ""
    echo -e "${BLUE}📍 URLs:${NC}"
    echo -e "   Frontend: ${GREEN}http://localhost:3000${NC}"
    echo -e "   Backend:  ${GREEN}http://localhost:5001${NC}"
    echo ""
    echo -e "${YELLOW}💡 Nếu không thấy ứng dụng:${NC}"
    echo -e "   1. Kiểm tra browser console (F12)"
    echo -e "   2. Xem logs: tail -f frontend.log"
    echo -e "   3. Xem logs: tail -f backend.log"
    echo ""
else
    echo -e "${RED}❌ Một số servers chưa sẵn sàng!${NC}"
    echo ""
    echo -e "${YELLOW}🔧 Đang khởi động lại...${NC}"
    
    # Start backend if not running
    if [ "$BACKEND_OK" = false ]; then
        echo -e "${YELLOW}   Khởi động backend...${NC}"
        cd backend
        npm run dev > ../backend.log 2>&1 &
        cd ..
        sleep 3
    fi
    
    # Start frontend if not running
    if [ "$FRONTEND_OK" = false ]; then
        echo -e "${YELLOW}   Khởi động frontend...${NC}"
        cd frontend
        npm run dev > ../frontend.log 2>&1 &
        cd ..
        sleep 5
    fi
    
    echo ""
    echo -e "${GREEN}✅ Đã khởi động lại servers!${NC}"
    echo -e "${YELLOW}⏳ Đợi 5 giây và mở lại browser...${NC}"
    sleep 5
    open http://localhost:3000 2>/dev/null
fi

echo ""





