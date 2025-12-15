#!/bin/bash

# Helper script để push code lên GitHub
# Sử dụng: ./push-now-helper.sh

cd "$(dirname "$0")"

echo "🚀 Đang push code lên GitHub..."
echo ""

# Kiểm tra xem có commit nào chưa push không
LOCAL=$(git rev-parse @)
REMOTE=$(git rev-parse @{u} 2>/dev/null || echo "")

if [ -z "$REMOTE" ]; then
    echo "⚠️  Chưa có remote tracking branch. Đang set upstream..."
    git push -u origin master
else
    if [ "$LOCAL" = "$REMOTE" ]; then
        echo "✅ Code đã được push lên GitHub rồi!"
    else
        echo "📤 Đang push commit mới..."
        git push origin master
    fi
fi

echo ""
echo "✅ Hoàn thành!"


