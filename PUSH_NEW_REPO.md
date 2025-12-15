# 🚀 Hướng Dẫn Push Code Lên Repository Mới

## Repository GitHub

**URL:** https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test

---

## ⚡ Cách Nhanh Nhất

Chạy script tự động:

```bash
./push-to-new-repo.sh
```

Script sẽ tự động:
1. ✅ Kiểm tra Git đã được cài đặt
2. ✅ Cấu hình Git (nếu chưa có)
3. ✅ Khởi tạo Git repository (nếu chưa có)
4. ✅ Thêm remote GitHub mới
5. ✅ Add và commit tất cả files
6. ✅ Push lên GitHub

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
# Khởi tạo git repo (nếu chưa có)
git init

# Thêm remote GitHub mới
git remote add origin https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test.git

# Hoặc thay đổi remote hiện tại
git remote set-url origin https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test.git
```

### Bước 4: Add và Commit Files

```bash
# Thêm tất cả files (đã được .gitignore loại trừ các file không cần)
git add .

# Commit
git commit -m "Initial commit: AI Content Management Application with Content Plan"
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

### Cách 1: Personal Access Token (Khuyên dùng) ⭐

1. **Tạo Personal Access Token:**
   - Vào: https://github.com/settings/tokens
   - Click "Generate new token (classic)"
   - Đặt tên token (ví dụ: "AI App Test")
   - Chọn quyền: ✅ **repo** (full control)
   - Click "Generate token"
   - **LƯU LẠI TOKEN** (chỉ hiện 1 lần!)

2. **Sử dụng token khi push:**
   - Username: Tên GitHub của bạn
   - Password: Dán Personal Access Token (KHÔNG phải password GitHub!)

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
git remote set-url origin git@github.com:ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test.git
```

---

## 📝 Files Đã Được Loại Trừ

Các file sau sẽ **KHÔNG** được đẩy lên GitHub (theo `.gitignore`):
- ❌ `node_modules/` - Dependencies
- ❌ `.env` files - Environment variables (quan trọng!)
- ❌ `*.log` files - Log files
- ❌ `.DS_Store` - macOS system files
- ❌ `dist/` - Build outputs

---

## ⚠️ Lưu Ý Quan Trọng

### Files Cần Giữ Bí Mật

**KHÔNG BAO GIỜ** commit các file:
- `.env` files (chứa API keys, passwords)
- Private keys
- Database credentials

### Tạo .env.example

Tạo file `.env.example` để hướng dẫn setup:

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
- Thử dùng Personal Access Token

### Lỗi: "Repository not found"
- Kiểm tra repository URL
- Kiểm tra bạn đã đăng nhập GitHub
- Kiểm tra repository có tồn tại không

### Lỗi: "Failed to push"
- Kiểm tra kết nối internet
- Thử lại sau vài phút
- Kiểm tra Personal Access Token có đúng không

### Lỗi: "Git chưa được cài đặt"
- Cài đặt Xcode Command Line Tools: `xcode-select --install`
- Hoặc cài Git từ: https://git-scm.com/downloads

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

## 🎯 Sau Khi Push Thành Công

Code sẽ có sẵn tại:
🌐 **https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test**

Bạn có thể:
- ✅ Xem code trên GitHub
- ✅ Clone về máy khác
- ✅ Chia sẻ với team
- ✅ Setup CI/CD

---

**Chúc bạn thành công! 🚀**





