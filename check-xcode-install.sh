#!/bin/bash

echo "🔍 Kiểm tra trạng thái Xcode Command Line Tools..."
echo ""

# Check if already installed
if xcode-select -p &>/dev/null; then
    echo "✅ Xcode Command Line Tools đã được cài đặt!"
    echo "📍 Đường dẫn: $(xcode-select -p)"
    exit 0
fi

echo "❌ Xcode Command Line Tools chưa được cài đặt"
echo ""

# Check if installation is in progress
if pgrep -f "Install Command Line Developer Tools" > /dev/null; then
    echo "ℹ️  Quá trình cài đặt đang chạy trong background"
    echo "💡 Vui lòng kiểm tra hộp thoại cài đặt trên màn hình"
    exit 0
fi

# Try to trigger installation
echo "🚀 Đang khởi chạy cài đặt..."
xcode-select --install 2>&1

echo ""
echo "📋 Các bước tiếp theo:"
echo "   1. Tìm hộp thoại 'The xcode-select command requires the command line developer tools'"
echo "   2. Nhấn nút 'Install'"
echo "   3. Đợi quá trình cài đặt hoàn tất (5-15 phút)"
echo ""
echo "💡 Nếu không thấy hộp thoại:"
echo "   - Kiểm tra Dock để tìm biểu tượng Software Update"
echo "   - Hoặc tải về thủ công từ:"
echo "     https://developer.apple.com/download/all/"
echo ""




