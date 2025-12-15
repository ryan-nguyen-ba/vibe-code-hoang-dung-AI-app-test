#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

GITHUB_REPO="https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app.git"

echo -e "${BLUE}╔═══════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   🚀 Đẩy Code Lên GitHub Repository              ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════════╝${NC}"
echo ""

# Check if git is installed
if ! command -v git &> /dev/null; then
    echo -e "${RED}❌ Git chưa được cài đặt!${NC}"
    echo -e "${YELLOW}💡 Cài đặt Git:${NC}"
    echo "   - macOS: xcode-select --install"
    echo "   - Hoặc tải từ: https://git-scm.com/downloads"
    exit 1
fi

# Check if git is properly configured
if ! git config --global user.name &> /dev/null || ! git config --global user.email &> /dev/null; then
    echo -e "${YELLOW}⚠️  Git chưa được cấu hình!${NC}"
    echo -e "${YELLOW}💡 Cấu hình Git:${NC}"
    read -p "Nhập tên của bạn: " GIT_NAME
    read -p "Nhập email của bạn: " GIT_EMAIL
    
    git config --global user.name "$GIT_NAME"
    git config --global user.email "$GIT_EMAIL"
    
    echo -e "${GREEN}✅ Đã cấu hình Git${NC}"
fi

# Initialize git repo if not exists
if [ ! -d ".git" ]; then
    echo -e "${YELLOW}📦 Khởi tạo Git repository...${NC}"
    git init
    echo -e "${GREEN}✅ Đã khởi tạo Git repository${NC}"
fi

# Check if remote exists
REMOTE_EXISTS=$(git remote get-url origin 2>/dev/null)

if [ -z "$REMOTE_EXISTS" ]; then
    echo -e "${YELLOW}🔗 Thêm remote GitHub repository...${NC}"
    git remote add origin "$GITHUB_REPO"
    echo -e "${GREEN}✅ Đã thêm remote origin${NC}"
else
    echo -e "${GREEN}✅ Remote đã tồn tại: $REMOTE_EXISTS${NC}"
    
    # Update remote URL if different
    if [ "$REMOTE_EXISTS" != "$GITHUB_REPO" ]; then
        echo -e "${YELLOW}🔄 Cập nhật remote URL...${NC}"
        git remote set-url origin "$GITHUB_REPO"
        echo -e "${GREEN}✅ Đã cập nhật remote URL${NC}"
    fi
fi

# Add all files
echo -e "${YELLOW}📝 Đang thêm files...${NC}"
git add .

# Check if there are changes
if git diff --staged --quiet; then
    echo -e "${YELLOW}⚠️  Không có thay đổi nào để commit${NC}"
    echo -e "${BLUE}💡 Kiểm tra trạng thái: git status${NC}"
else
    # Commit
    echo -e "${YELLOW}💾 Đang commit...${NC}"
    COMMIT_MSG="Initial commit: AI Content Management Application"
    
    read -p "Nhập commit message (Enter để dùng mặc định): " CUSTOM_MSG
    if [ ! -z "$CUSTOM_MSG" ]; then
        COMMIT_MSG="$CUSTOM_MSG"
    fi
    
    git commit -m "$COMMIT_MSG"
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Đã commit thành công!${NC}"
        
        # Push to GitHub
        echo ""
        echo -e "${YELLOW}🚀 Đang push lên GitHub...${NC}"
        echo -e "${YELLOW}💡 Nếu được hỏi, chọn authentication method:${NC}"
        echo -e "${YELLOW}   - Personal Access Token (khuyên dùng)${NC}"
        echo -e "${YELLOW}   - Hoặc SSH key${NC}"
        echo ""
        
        # Try to push
        git branch -M main 2>/dev/null
        git push -u origin main
        
        if [ $? -eq 0 ]; then
            echo ""
            echo -e "${GREEN}╔═══════════════════════════════════════════════════╗${NC}"
            echo -e "${GREEN}║   ✅ Đã push code lên GitHub thành công!         ║${NC}"
            echo -e "${GREEN}╚═══════════════════════════════════════════════════╝${NC}"
            echo ""
            echo -e "${BLUE}📍 Repository:${NC}"
            echo -e "   ${GREEN}$GITHUB_REPO${NC}"
            echo ""
            echo -e "${BLUE}💡 Xem code tại:${NC}"
            echo -e "   ${GREEN}https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app${NC}"
            echo ""
        else
            echo ""
            echo -e "${RED}❌ Lỗi khi push lên GitHub!${NC}"
            echo -e "${YELLOW}💡 Có thể do:${NC}"
            echo "   1. Chưa đăng nhập GitHub"
            echo "   2. Chưa có quyền truy cập repository"
            echo "   3. Cần xác thực (Personal Access Token)"
            echo ""
            echo -e "${BLUE}📖 Hướng dẫn:${NC}"
            echo "   1. Tạo Personal Access Token:"
            echo "      https://github.com/settings/tokens"
            echo "   2. Chọn quyền: repo (full control)"
            echo "   3. Chạy lại script này"
            echo ""
            echo -e "${YELLOW}Hoặc push thủ công:${NC}"
            echo "   git push -u origin main"
        fi
    else
        echo -e "${RED}❌ Lỗi khi commit!${NC}"
    fi
fi

echo ""





