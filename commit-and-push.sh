#!/bin/bash

# Script để commit và push code lên GitHub
# Repository: https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test

set -e  # Exit on error

GITHUB_REPO="https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test.git"
REPO_DIR="/Users/baquangnguyen/Cursor/AI_new_test"

cd "$REPO_DIR"

echo "╔═══════════════════════════════════════════════════╗"
echo "║   🚀 Commit và Push Code Lên GitHub              ║"
echo "╚═══════════════════════════════════════════════════╝"
echo ""
echo "📍 Repository: $GITHUB_REPO"
echo "📂 Thư mục: $REPO_DIR"
echo ""

# Kiểm tra git
if ! command -v git &> /dev/null; then
    echo "❌ Git chưa được cài đặt!"
    echo "💡 Cài đặt Git:"
    echo "   xcode-select --install"
    exit 1
fi

# Cấu hình remote
echo "🔗 Cấu hình remote repository..."
if git remote get-url origin &> /dev/null; then
    git remote set-url origin "$GITHUB_REPO"
    echo "✅ Đã cập nhật remote URL"
else
    git remote add origin "$GITHUB_REPO"
    echo "✅ Đã thêm remote origin"
fi

# Cấu hình git user nếu chưa có
if ! git config user.name &> /dev/null; then
    echo "⚙️  Cấu hình Git user..."
    git config user.name "Ryan Nguyen Ba"
    git config user.email "ryan.nguyen.ba@example.com"
fi

# Thêm tất cả files
echo ""
echo "📝 Đang thêm files vào staging area..."
git add .

# Kiểm tra có thay đổi không
if git diff --staged --quiet 2>/dev/null; then
    echo "ℹ️  Không có thay đổi mới để commit"
    echo "💡 Đang kiểm tra commits hiện có..."
else
    # Commit
    echo ""
    echo "💾 Đang tạo commit..."
    COMMIT_MSG="Initial commit: AI Content Management Application
    
- Backend với Express.js và MongoDB
- Frontend với React và Vite
- AI services (OpenAI, Gemini)
- Content planning và scheduling features
- Idea generation và content brief management"
    
    git commit -m "$COMMIT_MSG" || {
        echo "⚠️  Có thể đã commit rồi hoặc không có thay đổi"
    }
    echo "✅ Đã commit thành công!"
fi

# Đảm bảo đang ở branch main
echo ""
echo "🌿 Đang chuyển sang branch main..."
git branch -M main 2>/dev/null || true

# Push lên GitHub
echo ""
echo "🚀 Đang push lên GitHub..."
echo ""
echo "💡 LƯU Ý: Bạn sẽ cần xác thực với GitHub:"
echo "   - Username: Tên GitHub của bạn"
echo "   - Password: Personal Access Token (không phải mật khẩu GitHub)"
echo ""
echo "📖 Tạo Personal Access Token tại:"
echo "   https://github.com/settings/tokens"
echo "   (Chọn quyền: repo - full control)"
echo ""

# Push
if git push -u origin main; then
    echo ""
    echo "╔═══════════════════════════════════════════════════╗"
    echo "║   ✅ ĐÃ PUSH CODE LÊN GITHUB THÀNH CÔNG!        ║"
    echo "╚═══════════════════════════════════════════════════╝"
    echo ""
    echo "📍 Xem code tại:"
    echo "   https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test"
    echo ""
else
    echo ""
    echo "❌ Push thất bại!"
    echo ""
    echo "💡 Các bước khắc phục:"
    echo "   1. Kiểm tra xem bạn đã đăng nhập GitHub chưa"
    echo "   2. Tạo Personal Access Token tại:"
    echo "      https://github.com/settings/tokens"
    echo "   3. Sử dụng token làm password khi push"
    echo "   4. Hoặc cấu hình SSH key cho GitHub"
    echo ""
    echo "🔧 Push thủ công:"
    echo "   git push -u origin main"
    echo ""
    exit 1
fi





