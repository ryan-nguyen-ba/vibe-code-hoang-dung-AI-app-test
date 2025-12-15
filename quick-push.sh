#!/bin/bash

# Quick push script - chạy các lệnh cơ bản
GITHUB_REPO="https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test.git"

echo "🚀 Push Code Lên GitHub"
echo "Repository: $GITHUB_REPO"
echo ""

# Init git if needed
if [ ! -d ".git" ]; then
    echo "📦 Khởi tạo Git..."
    git init
fi

# Add remote
echo "🔗 Thêm remote..."
git remote remove origin 2>/dev/null
git remote add origin "$GITHUB_REPO"

# Add files
echo "📝 Thêm files..."
git add .

# Commit
echo "💾 Commit..."
git commit -m "Initial commit: AI Content Management Application with Content Plan feature" || {
    echo "⚠️  Có thể cần cấu hình Git:"
    echo "   git config --global user.name 'Your Name'"
    echo "   git config --global user.email 'your.email@example.com'"
    exit 1
}

# Push
echo "🚀 Push lên GitHub..."
git branch -M main
git push -u origin main

echo ""
echo "✅ Hoàn tất!"
echo "📍 Xem tại: https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test"





