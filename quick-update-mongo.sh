#!/bin/bash

# Quick script to update MongoDB Atlas connection string

ENV_FILE="backend/.env"

echo "🔗 Nhập MongoDB Atlas Connection String:"
read MONGO_URI

if [ ! -z "$MONGO_URI" ]; then
    # Fix connection string if needed
    MONGO_URI=$(echo "$MONGO_URI" | sed 's/<password>//g')
    
    # Ensure database name is included
    if [[ ! "$MONGO_URI" == */idea-ai-dev* ]]; then
        MONGO_URI="${MONGO_URI%/}"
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
    
    echo "✅ Đã cập nhật!"
    echo "🔄 Khởi động lại backend..."
    
    pkill -f "nodemon.*server.js" 2>/dev/null
    sleep 2
    
    cd backend && npm run dev > ../backend.log 2>&1 &
    echo "✅ Backend đang khởi động..."
    echo "📝 Xem logs: tail -f backend.log"
else
    echo "❌ Connection string không được để trống!"
fi





