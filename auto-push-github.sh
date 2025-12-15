#!/bin/bash

# Auto push to GitHub script
GITHUB_REPO="https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test.git"

echo "╔═══════════════════════════════════════════════════╗"
echo "║   🚀 Tự Động Push Code Lên GitHub                ║"
echo "╚═══════════════════════════════════════════════════╝"
echo ""
echo "📍 Repository: $GITHUB_REPO"
echo ""

# Check Git
if ! command -v git &> /dev/null; then
    echo "❌ Git chưa được cài đặt!"
    echo "💡 Chạy: xcode-select --install"
    exit 1
fi

# Init git
if [ ! -d ".git" ]; then
    echo "📦 Khởi tạo Git repository..."
    git init
fi

# Configure remote
echo "🔗 Cấu hình remote..."
git remote remove origin 2>/dev/null
git remote add origin "$GITHUB_REPO" 2>/dev/null || git remote set-url origin "$GITHUB_REPO"

# Configure git user (if not set)
if ! git config user.name &> /dev/null; then
    git config user.name "Ryan Nguyen Ba"
fi

if ! git config user.email &> /dev/null; then
    git config user.email "ryan.nguyen.ba@example.com"
fi

# Add all files
echo "📝 Thêm files..."
git add .

# Check if there are changes
if git diff --staged --quiet 2>/dev/null; then
    echo "⚠️  Không có thay đổi để commit"
    echo "💡 Có thể đã commit rồi, đang push..."
else
    # Commit
    echo "💾 Commit..."
    git commit -m "Initial commit: AI Content Management Application with Content Plan feature" || {
        echo "❌ Lỗi khi commit. Kiểm tra cấu hình Git."
        exit 1
    }
fi

# Create main branch and push
echo "🚀 Push lên GitHub..."
git branch -M main 2>/dev/null

# Try to push
echo ""
echo "💡 Bạn sẽ được yêu cầu nhập thông tin xác thực:"
echo "   Username: Tên GitHub của bạn"
echo "   Password: Personal Access Token"
echo ""
echo "📖 Tạo token tại: https://github.com/settings/tokens"
echo ""

git push -u origin main

if [ $? -eq 0 ]; then
    echo ""
    echo "╔═══════════════════════════════════════════════════╗"
    echo "║   ✅ Đã push code lên GitHub thành công!         ║"
    echo "╚═══════════════════════════════════════════════════╝"
    echo ""
    echo "📍 Xem tại: https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test"
else
    echo ""
    echo "❌ Push thất bại. Có thể do:"
    echo "   1. Chưa xác thực GitHub"
    echo "   2. Chưa có Personal Access Token"
    echo "   3. Không có quyền truy cập repository"
    echo ""
    echo "💡 Xem hướng dẫn trong PUSH_INSTRUCTIONS.md"
fi

echo ""





