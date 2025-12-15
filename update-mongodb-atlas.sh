#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔═══════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   🔧 Cập nhật MongoDB Atlas Connection String    ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════════╝${NC}"
echo ""

echo -e "${YELLOW}Nhập MongoDB Atlas Connection String:${NC}"
echo -e "${YELLOW}(Format: mongodb+srv://username:password@cluster.xxxxx.mongodb.net/database?retryWrites=true&w=majority)${NC}"
echo ""
read -p "Connection String: " MONGO_URI

if [ -z "$MONGO_URI" ]; then
    echo -e "${RED}❌ Connection string không được để trống!${NC}"
    exit 1
fi

# Update .env file
ENV_FILE="backend/.env"

if [ ! -f "$ENV_FILE" ]; then
    echo -e "${RED}❌ File backend/.env không tồn tại!${NC}"
    exit 1
fi

# Backup original
cp "$ENV_FILE" "$ENV_FILE.backup"
echo -e "${GREEN}✅ Đã backup file .env gốc${NC}"

# Update MONGODB_URI
if grep -q "^MONGODB_URI=" "$ENV_FILE"; then
    # Replace existing MONGODB_URI
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        sed -i '' "s|^MONGODB_URI=.*|MONGODB_URI=$MONGO_URI|" "$ENV_FILE"
    else
        # Linux
        sed -i "s|^MONGODB_URI=.*|MONGODB_URI=$MONGO_URI|" "$ENV_FILE"
    fi
else
    # Add new MONGODB_URI
    echo "MONGODB_URI=$MONGO_URI" >> "$ENV_FILE"
fi

echo -e "${GREEN}✅ Đã cập nhật MongoDB Atlas connection string!${NC}"
echo ""
echo -e "${BLUE}📝 File đã được cập nhật: backend/.env${NC}"
echo -e "${YELLOW}💡 Bạn có thể restart backend để áp dụng thay đổi${NC}"
echo ""





