#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔═══════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   🚀 Tự Động Cấu Hình MongoDB Atlas             ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════════╝${NC}"
echo ""

ENV_FILE="backend/.env"

# Check if .env exists
if [ ! -f "$ENV_FILE" ]; then
    echo -e "${RED}❌ File backend/.env không tồn tại!${NC}"
    exit 1
fi

# Backup .env
cp "$ENV_FILE" "$ENV_FILE.backup.$(date +%Y%m%d_%H%M%S)"
echo -e "${GREEN}✅ Đã backup file .env${NC}"

# Open MongoDB Atlas
echo -e "${YELLOW}📖 Đang mở MongoDB Atlas...${NC}"
open "https://cloud.mongodb.com" 2>/dev/null || echo "Vui lòng mở: https://cloud.mongodb.com"

echo ""
echo -e "${YELLOW}═══════════════════════════════════════════════════${NC}"
echo -e "${YELLOW}📋 Hướng dẫn lấy Connection String:${NC}"
echo -e "${YELLOW}═══════════════════════════════════════════════════${NC}"
echo ""
echo "1. Đăng nhập MongoDB Atlas (đã mở trong browser)"
echo "2. Vào 'Database' → Click 'Connect' trên cluster của bạn"
echo "3. Chọn 'Connect your application'"
echo "4. Copy connection string (dạng: mongodb+srv://username:password@cluster...)"
echo ""
echo -e "${BLUE}💡 TIP: Thay <password> bằng password thật của bạn!${NC}"
echo ""

# Prompt for connection string
echo -e "${YELLOW}Nhập MongoDB Atlas Connection String:${NC}"
echo -e "${YELLOW}(Hoặc nhấn Enter để bỏ qua và tự cập nhật sau)${NC}"
echo ""
read -p "Connection String: " MONGO_URI

if [ ! -z "$MONGO_URI" ]; then
    # Validate connection string format
    if [[ "$MONGO_URI" == mongodb+srv://* ]] || [[ "$MONGO_URI" == mongodb://* ]]; then
        # Update MONGODB_URI in .env
        if grep -q "^MONGODB_URI=" "$ENV_FILE"; then
            # Replace existing
            if [[ "$OSTYPE" == "darwin"* ]]; then
                sed -i '' "s|^MONGODB_URI=.*|MONGODB_URI=$MONGO_URI|" "$ENV_FILE"
            else
                sed -i "s|^MONGODB_URI=.*|MONGODB_URI=$MONGO_URI|" "$ENV_FILE"
            fi
        else
            # Add new
            echo "" >> "$ENV_FILE"
            echo "MONGODB_URI=$MONGO_URI" >> "$ENV_FILE"
        fi
        
        echo ""
        echo -e "${GREEN}✅ Đã cập nhật MongoDB Atlas connection string!${NC}"
        echo ""
        
        # Restart backend
        echo -e "${YELLOW}🔄 Đang khởi động lại backend...${NC}"
        pkill -f "nodemon.*server.js" 2>/dev/null
        sleep 2
        
        cd backend
        npm run dev > ../backend.log 2>&1 &
        BACKEND_PID=$!
        cd ..
        
        echo -e "${GREEN}✅ Backend đang khởi động (PID: $BACKEND_PID)${NC}"
        echo -e "${YELLOW}⏳ Đợi backend kết nối MongoDB...${NC}"
        
        # Wait and check connection
        sleep 5
        if curl -s http://localhost:5001 >/dev/null 2>&1; then
            echo -e "${GREEN}✅ Backend đã sẵn sàng!${NC}"
            echo ""
            echo -e "${BLUE}📊 Kiểm tra logs:${NC}"
            tail -10 backend.log | grep -E "(MongoDB|Connected|Mock)" || echo "Checking connection..."
        else
            echo -e "${YELLOW}⏳ Backend đang khởi động, kiểm tra logs sau 5 giây...${NC}"
        fi
        
        echo ""
        echo -e "${GREEN}╔═══════════════════════════════════════════════════╗${NC}"
        echo -e "${GREEN}║   ✅ Hoàn tất!                                  ║${NC}"
        echo -e "${GREEN}╚═══════════════════════════════════════════════════╝${NC}"
        echo ""
        echo -e "${BLUE}📍 URLs:${NC}"
        echo -e "   Backend:  http://localhost:5001"
        echo -e "   Frontend: http://localhost:3000"
        echo ""
        echo -e "${BLUE}📝 Logs:${NC}"
        echo -e "   tail -f backend.log"
        
    else
        echo -e "${RED}❌ Connection string không đúng format!${NC}"
        echo -e "${YELLOW}   Phải bắt đầu bằng: mongodb:// hoặc mongodb+srv://${NC}"
    fi
else
    echo ""
    echo -e "${YELLOW}⚠️  Bạn có thể tự cập nhật connection string sau:${NC}"
    echo ""
    echo "1. Mở file: backend/.env"
    echo "2. Tìm dòng: MONGODB_URI=..."
    echo "3. Thay bằng connection string từ MongoDB Atlas"
    echo ""
    echo -e "${BLUE}💡 Hoặc chạy lại script này: ./setup-mongodb-atlas.sh${NC}"
fi

echo ""





