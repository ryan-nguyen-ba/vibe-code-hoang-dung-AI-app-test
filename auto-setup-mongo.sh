#!/bin/bash

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

ENV_FILE="backend/.env"

echo -e "${BLUE}╔═══════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   🚀 Tự Động Cấu Hình & Chạy MongoDB Atlas      ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════════╝${NC}"
echo ""

# Check current MongoDB config
CURRENT_URI=$(grep "^MONGODB_URI=" "$ENV_FILE" 2>/dev/null | cut -d'=' -f2- | tr -d '"' | tr -d "'")

if [[ "$CURRENT_URI" == mongodb+srv://* ]]; then
    echo -e "${GREEN}✅ Đã có MongoDB Atlas connection string${NC}"
    echo -e "${YELLOW}📝 Connection: ${CURRENT_URI:0:50}...${NC}"
    echo ""
    echo -e "${YELLOW}🔄 Đang khởi động lại backend với MongoDB Atlas...${NC}"
else
    echo -e "${YELLOW}⚠️  Chưa có MongoDB Atlas connection string${NC}"
    echo -e "${YELLOW}📖 Đang mở MongoDB Atlas để lấy connection string...${NC}"
    open "https://cloud.mongodb.com" 2>/dev/null
    
    echo ""
    echo -e "${BLUE}📋 Hướng dẫn nhanh:${NC}"
    echo "1. Vào Database → Connect → Connect your application"
    echo "2. Copy connection string"
    echo "3. Chạy: ./quick-update-mongo.sh"
    echo ""
    echo -e "${YELLOW}Hoặc nhập connection string ngay bây giờ:${NC}"
    read -p "Connection String: " MONGO_URI
    
    if [ ! -z "$MONGO_URI" ]; then
        # Clean up connection string
        MONGO_URI=$(echo "$MONGO_URI" | xargs)
        
        # Ensure database name
        if [[ ! "$MONGO_URI" == */idea-ai-dev* ]] && [[ ! "$MONGO_URI" == */idea-management* ]]; then
            if [[ "$MONGO_URI" == *"?"* ]]; then
                MONGO_URI="${MONGO_URI/\/?/\/idea-ai-dev?}"
            else
                MONGO_URI="${MONGO_URI}/idea-ai-dev"
            fi
        fi
        
        # Update .env
        if [[ "$OSTYPE" == "darwin"* ]]; then
            sed -i '' "s|^MONGODB_URI=.*|MONGODB_URI=$MONGO_URI|" "$ENV_FILE"
        else
            sed -i "s|^MONGODB_URI=.*|MONGODB_URI=$MONGO_URI|" "$ENV_FILE"
        fi
        
        CURRENT_URI="$MONGO_URI"
        echo -e "${GREEN}✅ Đã cập nhật connection string!${NC}"
    else
        echo -e "${YELLOW}⚠️  Bỏ qua, sẽ dùng Mock Database${NC}"
    fi
fi

# Stop existing backend
echo ""
echo -e "${YELLOW}🛑 Dừng backend cũ...${NC}"
pkill -f "nodemon.*server.js" 2>/dev/null
sleep 2

# Start backend
echo -e "${YELLOW}🚀 Khởi động backend...${NC}"
cd backend
npm run dev > ../backend.log 2>&1 &
BACKEND_PID=$!
cd ..

echo -e "${GREEN}✅ Backend đang khởi động (PID: $BACKEND_PID)${NC}"

# Wait for backend
echo -e "${YELLOW}⏳ Đợi backend khởi động...${NC}"
for i in {1..15}; do
    if curl -s http://localhost:5001 >/dev/null 2>&1; then
        echo -e "${GREEN}✅ Backend đã sẵn sàng!${NC}"
        break
    fi
    sleep 1
    echo -n "."
done
echo ""

# Check MongoDB connection status
echo ""
echo -e "${BLUE}📊 Trạng thái kết nối MongoDB:${NC}"
sleep 2
tail -20 backend.log | grep -E "(MongoDB|Connected|Mock|Atlas)" | tail -3 || echo "Checking..."

echo ""
echo -e "${GREEN}╔═══════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║   ✅ Hoàn tất!                                  ║${NC}"
echo -e "${GREEN}╚═══════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}📍 URLs:${NC}"
echo -e "   Backend:  ${GREEN}http://localhost:5001${NC}"
echo -e "   Frontend: ${GREEN}http://localhost:3000${NC}"
echo ""
echo -e "${BLUE}📝 Xem logs:${NC}"
echo -e "   ${YELLOW}tail -f backend.log${NC}"
echo ""





