# Hướng Dẫn Commit và Push Lên GitHub

## Repository
https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test

## Các Bước Thực Hiện

### 1. Kiểm tra Git
```bash
git --version
```

Nếu chưa có Git hoặc gặp lỗi xcode-select, cài đặt Command Line Tools:
```bash
xcode-select --install
```

### 2. Cấu hình Remote (nếu chưa có)
```bash
cd /Users/baquangnguyen/Cursor/AI_new_test
git remote remove origin 2>/dev/null || true
git remote add origin https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test.git
```

Hoặc cập nhật remote hiện tại:
```bash
git remote set-url origin https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test.git
```

### 3. Cấu hình Git User (nếu chưa có)
```bash
git config user.name "Ryan Nguyen Ba"
git config user.email "your-email@example.com"
```

### 4. Thêm Files và Commit
```bash
# Thêm tất cả files
git add .

# Commit
git commit -m "Initial commit: AI Content Management Application"
```

### 5. Push Lên GitHub
```bash
# Đảm bảo đang ở branch main
git branch -M main

# Push
git push -u origin main
```

**Lưu ý:** Khi push, bạn sẽ được yêu cầu:
- **Username**: Tên GitHub của bạn
- **Password**: Personal Access Token (KHÔNG phải mật khẩu GitHub)

### 6. Tạo Personal Access Token

1. Truy cập: https://github.com/settings/tokens
2. Click "Generate new token" → "Generate new token (classic)"
3. Đặt tên token (ví dụ: "AI App Push")
4. Chọn quyền: **repo** (full control)
5. Click "Generate token"
6. Copy token và sử dụng làm password khi push

## Hoặc Chạy Script Tự Động

```bash
cd /Users/baquangnguyen/Cursor/AI_new_test
chmod +x commit-and-push.sh
./commit-and-push.sh
```

## Kiểm Tra Sau Khi Push

Xem code tại: https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test

## Xử Lý Lỗi

### Lỗi xcode-select
```bash
xcode-select --install
```

### Lỗi authentication
- Đảm bảo sử dụng Personal Access Token, không phải mật khẩu
- Kiểm tra token có quyền `repo` chưa

### Lỗi permission
- Đảm bảo bạn có quyền truy cập repository
- Kiểm tra repository là public hoặc bạn đã được thêm vào với quyền write





