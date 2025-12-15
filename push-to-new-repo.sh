#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

GITHUB_REPO="https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test.git"

echo -e "${BLUE}╔═══════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   🚀 Đẩy Code Lên GitHub Repository Mới         ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}📍 Repository:${NC}"
echo -e "   ${GREEN}$GITHUB_REPO${NC}"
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
else
    echo -e "${GREEN}✅ Git repository đã tồn tại${NC}"
fi

# Remove old origin if exists and add new one
echo -e "${YELLOW}🔗 Cấu hình remote repository...${NC}"
git remote remove origin 2>/dev/null
git remote add origin "$GITHUB_REPO"
echo -e "${GREEN}✅ Đã thêm remote: origin → $GITHUB_REPO${NC}"

# Check if there are changes
echo ""
echo -e "${YELLOW}📝 Đang kiểm tra các file thay đổi...${NC}"
git add .

# Check if there are staged changes
if git diff --staged --quiet; then
    echo -e "${YELLOW}⚠️  Không có thay đổi nào để commit${NC}"
    echo -e "${BLUE}💡 Kiểm tra trạng thái: git status${NC}"
    
    # Still try to push if branch exists
    if git rev-parse --verify main &>/dev/null || git rev-parse --verify master &>/dev/null; then
        echo -e "${YELLOW}🔄 Đang push branch hiện tại...${NC}"
        BRANCH=$(git branch --show-current 2>/dev/null || echo "main")
        git push -u origin "$BRANCH" || git push -u origin "$BRANCH":main
    fi
else
    # Commit changes
    echo -e "${YELLOW}💾 Đang commit...${NC}"
    COMMIT_MSG="Initial commit: AI Content Management Application with Content Plan feature"
    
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
        BRANCH=$(git branch --show-current 2>/dev/null || echo "main")
        if [ "$BRANCH" = "" ]; then
            git branch -M main
            BRANCH="main"
        fi
        
        git push -u origin "$BRANCH"
        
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
            echo -e "   ${GREEN}https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test${NC}"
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
            echo "   git push -u origin $BRANCH"
        fi
    else
        echo -e "${RED}❌ Lỗi khi commit!${NC}"
    fi
fi

echo ""





