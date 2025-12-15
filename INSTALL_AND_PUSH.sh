#!/bin/bash

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

GITHUB_REPO="https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test.git"

echo -e "${BLUE}╔═══════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   🚀 Cài Git & Push Code Lên GitHub              ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════════╝${NC}"
echo ""

# Step 1: Check/Install Git
echo -e "${YELLOW}Bước 1: Kiểm tra Git...${NC}"
if command -v git &> /dev/null; then
    GIT_VERSION=$(git --version)
    echo -e "${GREEN}✅ $GIT_VERSION${NC}"
else
    echo -e "${RED}❌ Git chưa được cài đặt${NC}"
    echo -e "${YELLOW}📦 Đang cài đặt Xcode Command Line Tools...${NC}"
    echo -e "${BLUE}💡 Một cửa sổ sẽ xuất hiện để cài đặt. Vui lòng:${NC}"
    echo -e "   1. Click 'Install' trong cửa sổ popup"
    echo -e "   2. Đợi cài đặt hoàn tất (5-10 phút)"
    echo -e "   3. Chạy lại script này: ./INSTALL_AND_PUSH.sh"
    echo ""
    xcode-select --install
    exit 1
fi

echo ""

# Step 2: Configure Git
echo -e "${YELLOW}Bước 2: Cấu hình Git...${NC}"
if ! git config --global user.name &> /dev/null; then
    git config --global user.name "Ryan Nguyen Ba"
    echo -e "${GREEN}✅ Đã cấu hình user.name${NC}"
else
    echo -e "${GREEN}✅ user.name đã được cấu hình${NC}"
fi

if ! git config --global user.email &> /dev/null; then
    git config --global user.email "ryan.nguyen.ba@github.com"
    echo -e "${GREEN}✅ Đã cấu hình user.email${NC}"
else
    echo -e "${GREEN}✅ user.email đã được cấu hình${NC}"
fi

echo ""

# Step 3: Initialize Git repo
echo -e "${YELLOW}Bước 3: Khởi tạo Git repository...${NC}"
if [ ! -d ".git" ]; then
    git init
    echo -e "${GREEN}✅ Đã khởi tạo Git repository${NC}"
else
    echo -e "${GREEN}✅ Git repository đã tồn tại${NC}"
fi

echo ""

# Step 4: Add remote
echo -e "${YELLOW}Bước 4: Cấu hình remote GitHub...${NC}"
git remote remove origin 2>/dev/null
git remote add origin "$GITHUB_REPO" 2>/dev/null || git remote set-url origin "$GITHUB_REPO"
echo -e "${GREEN}✅ Đã thêm remote: $GITHUB_REPO${NC}"

echo ""

# Step 5: Add files
echo -e "${YELLOW}Bước 5: Thêm files...${NC}"
git add .
echo -e "${GREEN}✅ Đã thêm tất cả files${NC}"

echo ""

# Step 6: Commit
echo -e "${YELLOW}Bước 6: Commit...${NC}"
if git diff --staged --quiet; then
    echo -e "${YELLOW}⚠️  Không có thay đổi để commit${NC}"
    echo -e "${BLUE}💡 Đang push branch hiện tại...${NC}"
else
    git commit -m "Initial commit: AI Content Management Application with Content Plan feature"
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Đã commit thành công${NC}"
    else
        echo -e "${RED}❌ Lỗi khi commit${NC}"
        exit 1
    fi
fi

echo ""

# Step 7: Push
echo -e "${YELLOW}Bước 7: Push lên GitHub...${NC}"
git branch -M main 2>/dev/null

echo -e "${BLUE}💡 Bạn sẽ được hỏi thông tin xác thực:${NC}"
echo -e "${YELLOW}   Username: Tên GitHub của bạn${NC}"
echo -e "${YELLOW}   Password: Personal Access Token${NC}"
echo ""
echo -e "${BLUE}📖 Tạo token tại:${NC}"
echo -e "${GREEN}   https://github.com/settings/tokens${NC}"
echo -e "${BLUE}   Chọn quyền: repo (full control)${NC}"
echo ""

git push -u origin main

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}╔═══════════════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║   ✅ ĐÃ PUSH CODE LÊN GITHUB THÀNH CÔNG!        ║${NC}"
    echo -e "${GREEN}╚═══════════════════════════════════════════════════╝${NC}"
    echo ""
    echo -e "${BLUE}📍 Xem code tại:${NC}"
    echo -e "${GREEN}   https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test${NC}"
else
    echo ""
    echo -e "${RED}❌ Push thất bại${NC}"
    echo -e "${YELLOW}💡 Có thể do:${NC}"
    echo "   1. Chưa có Personal Access Token"
    echo "   2. Token không đúng"
    echo "   3. Không có quyền truy cập repository"
    echo ""
    echo -e "${BLUE}📖 Hướng dẫn tạo token:${NC}"
    echo "   1. Vào: https://github.com/settings/tokens"
    echo "   2. Generate new token (classic)"
    echo "   3. Chọn quyền: repo"
    echo "   4. Copy token và dán khi được hỏi password"
    echo ""
    echo -e "${YELLOW}Hoặc chạy lại: ./INSTALL_AND_PUSH.sh${NC}"
fi

echo ""





