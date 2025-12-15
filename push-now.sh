#!/bin/bash

# Simple script to commit and push to GitHub
GITHUB_REPO="https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test.git"

cd /Users/baquangnguyen/Cursor/AI_new_test

echo "🚀 Đang chuẩn bị commit và push lên GitHub..."
echo "📍 Repository: $GITHUB_REPO"
echo ""

# Set remote
echo "🔗 Cấu hình remote..."
git remote remove origin 2>/dev/null
git remote add origin "$GITHUB_REPO" 2>/dev/null || git remote set-url origin "$GITHUB_REPO"

# Add all files
echo "📝 Đang thêm files..."
git add .

# Commit
echo "💾 Đang commit..."
git commit -m "Initial commit: AI Content Management Application" || echo "⚠️  Có thể đã commit rồi hoặc không có thay đổi"

# Ensure we're on main branch
git branch -M main 2>/dev/null

# Push
echo "🚀 Đang push lên GitHub..."
echo "💡 Bạn có thể cần nhập GitHub username và Personal Access Token"
echo ""
git push -u origin main

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Đã push thành công!"
    echo "📍 Xem tại: https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test"
else
    echo ""
    echo "❌ Push thất bại. Vui lòng thử lại hoặc kiểm tra xác thực GitHub."
fi





