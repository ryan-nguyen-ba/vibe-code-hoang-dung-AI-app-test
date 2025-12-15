# 🚀 Hướng Dẫn Đẩy Code Lên GitHub

## Repository GitHub

**URL:** https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app

---

## ⚡ Cách Nhanh Nhất

Chạy script tự động:

```bash
./push-to-github.sh
```

Script sẽ tự động:
1. ✅ Kiểm tra Git đã được cài đặt
2. ✅ Khởi tạo Git repository (nếu chưa có)
3. ✅ Thêm remote GitHub
4. ✅ Add và commit tất cả files
5. ✅ Push lên GitHub

---

## 📋 Hướng Dẫn Thủ Công

### Bước 1: Cài Đặt Git (nếu chưa có)

**macOS:**
```bash
xcode-select --install
```

**Hoặc tải từ:** https://git-scm.com/downloads

### Bước 2: Cấu Hình Git (lần đầu)

```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

### Bước 3: Khởi Tạo Repository

```bash
# Khởi tạo git repo
git init

# Thêm remote GitHub
git remote add origin https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app.git

# Kiểm tra remote
git remote -v
```

### Bước 4: Add và Commit Files

```bash
# Thêm tất cả files (đã được .gitignore loại trừ các file không cần)
git add .

# Commit
git commit -m "Initial commit: AI Content Management Application"
```

### Bước 5: Push Lên GitHub

```bash
# Đặt branch chính là main
git branch -M main

# Push lên GitHub
git push -u origin main
```

---

## 🔐 Xác Thực GitHub

Khi push lên GitHub, bạn cần xác thực. Có 2 cách:

### Cách 1: Personal Access Token (Khuyên dùng)

1. **Tạo Personal Access Token:**
   - Vào: https://github.com/settings/tokens
   - Click "Generate new token (classic)"
   - Đặt tên token (ví dụ: "AI App")
   - Chọn quyền: ✅ **repo** (full control)
   - Click "Generate token"
   - **LƯU LẠI TOKEN** (chỉ hiện 1 lần!)

2. **Sử dụng token khi push:**
   - Username: Tên GitHub của bạn
   - Password: Dán Personal Access Token

### Cách 2: SSH Key

1. **Tạo SSH key:**
```bash
ssh-keygen -t ed25519 -C "your.email@example.com"
```

2. **Copy public key:**
```bash
cat ~/.ssh/id_ed25519.pub
```

3. **Thêm vào GitHub:**
   - Vào: https://github.com/settings/keys
   - Click "New SSH key"
   - Paste public key
   - Click "Add SSH key"

4. **Sử dụng SSH URL:**
```bash
git remote set-url origin git@github.com:ryan-nguyen-ba/vibe-code-hoang-dung-AI-app.git
```

---

## 📝 Các Lệnh Git Hữu Ích

### Kiểm tra trạng thái
```bash
git status
```

### Xem các files đã thay đổi
```bash
git diff
```

### Xem lịch sử commit
```bash
git log
```

### Cập nhật từ GitHub
```bash
git pull origin main
```

### Xem remote
```bash
git remote -v
```

---

## ⚠️ Lưu Ý

### Files Đã Được Loại Trừ (.gitignore)

Các file sau sẽ **KHÔNG** được đẩy lên GitHub:
- ❌ `node_modules/` - Dependencies
- ❌ `.env` - Environment variables (quan trọng!)
- ❌ `*.log` - Log files
- ❌ `.DS_Store` - macOS system files
- ❌ `dist/` - Build outputs

### Files Quan Trọng Cần Giữ Bí Mật

**KHÔNG BAO GIỜ** commit các file:
- `.env` files (chứa API keys, passwords)
- Private keys
- Database credentials

### Tạo .env.example

Tạo file `.env.example` để hướng dẫn người khác setup:

```bash
# backend/.env.example
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/idea-ai-dev
JWT_SECRET=change_this_secret_key
GEMINI_API_KEY=your_gemini_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
```

---

## 🐛 Troubleshooting

### Lỗi: "Permission denied"
- Kiểm tra bạn có quyền truy cập repository
- Kiểm tra xác thực GitHub

### Lỗi: "Repository not found"
- Kiểm tra repository URL
- Kiểm tra bạn đã đăng nhập GitHub

### Lỗi: "Failed to push"
- Kiểm tra kết nối internet
- Thử lại sau vài phút

---

## 📚 Tài Liệu Tham Khảo

- [Git Documentation](https://git-scm.com/doc)
- [GitHub Guides](https://guides.github.com/)
- [Personal Access Tokens](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token)

---

## ✅ Checklist

Trước khi push:
- [ ] Đã tạo `.gitignore`
- [ ] Đã loại trừ `.env` files
- [ ] Đã commit tất cả changes
- [ ] Đã xác thực GitHub
- [ ] Đã test ứng dụng hoạt động

---

**Sau khi push thành công, code sẽ có sẵn tại:**
🌐 https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app





