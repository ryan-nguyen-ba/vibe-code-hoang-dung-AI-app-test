# 🚀 Hướng Dẫn Push Code Lên GitHub (Đơn Giản)

## Repository
**https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test**

---

## ⚡ Các Lệnh Cần Chạy

Copy và chạy từng lệnh sau trong terminal:

### Bước 1: Vào thư mục project
```bash
cd /Users/baquangnguyen/Cursor/AI_new_test
```

### Bước 2: Khởi tạo Git (nếu chưa có)
```bash
git init
```

### Bước 3: Thêm remote GitHub
```bash
git remote add origin https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test.git
```

Hoặc nếu đã có remote, cập nhật:
```bash
git remote set-url origin https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test.git
```

### Bước 4: Cấu hình Git (nếu chưa có)
```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

### Bước 5: Add tất cả files
```bash
git add .
```

### Bước 6: Commit
```bash
git commit -m "Initial commit: AI Content Management Application with Content Plan feature"
```

### Bước 7: Tạo branch main và push
```bash
git branch -M main
git push -u origin main
```

---

## 🔐 Khi Push, Bạn Sẽ Được Hỏi:

**Username:** Tên GitHub của bạn

**Password:** Personal Access Token (KHÔNG phải password GitHub!)

### Tạo Personal Access Token:

1. Vào: https://github.com/settings/tokens
2. Click **"Generate new token (classic)"**
3. Đặt tên: `AI App Test`
4. Chọn quyền: ✅ **repo** (full control)
5. Click **"Generate token"**
6. **COPY TOKEN** (chỉ hiện 1 lần!)
7. Dán token khi được hỏi password

---

## ✅ Sau Khi Push Thành Công

Code sẽ có tại:
🌐 **https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test**

---

## 🐛 Nếu Gặp Lỗi

### Lỗi: "Git chưa được cài đặt"
```bash
xcode-select --install
```

### Lỗi: "Permission denied"
- Kiểm tra Personal Access Token có đúng không
- Kiểm tra quyền truy cập repository

### Lỗi: "Repository not found"
- Kiểm tra URL repository
- Kiểm tra bạn đã đăng nhập GitHub

---

**Chúc bạn thành công! 🚀**





