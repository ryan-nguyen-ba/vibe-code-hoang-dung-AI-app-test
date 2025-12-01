# 🚀 Hướng Dẫn Push Code Lên GitHub

## Repository Target
**URL:** https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test

---

## ⚡ Các Bước Đơn Giản

### Bước 1: Cài Đặt Git (nếu chưa có)

**macOS:**
```bash
xcode-select --install
```

Đợi cài đặt hoàn tất (5-10 phút).

---

### Bước 2: Mở Terminal và Vào Thư Mục

```bash
cd /Users/baquangnguyen/Cursor/AI_new_test
```

---

### Bước 3: Chạy Các Lệnh Git

Copy và chạy từng lệnh:

```bash
# Khởi tạo Git
git init

# Thêm remote GitHub
git remote add origin https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test.git

# Cấu hình Git (chỉ 1 lần)
git config --global user.name "Tên của bạn"
git config --global user.email "email@example.com"

# Thêm tất cả files
git add .

# Commit
git commit -m "Initial commit: AI Content Management Application"

# Push lên GitHub
git branch -M main
git push -u origin main
```

---

### Bước 4: Xác Thực Khi Push

Khi chạy `git push`, bạn sẽ được hỏi:

1. **Username:** Nhập tên GitHub của bạn
2. **Password:** Nhập Personal Access Token (KHÔNG phải password GitHub!)

#### Tạo Personal Access Token:

1. Vào: https://github.com/settings/tokens
2. Click **"Generate new token (classic)"**
3. Đặt tên: `AI App Test`
4. Chọn quyền: ✅ **repo** (full control)
5. Click **"Generate token"**
6. **COPY TOKEN** ngay (chỉ hiện 1 lần!)
7. Dán token khi được hỏi password

---

## ✅ Sau Khi Push Thành Công

Code sẽ có tại:
🌐 **https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test**

---

## 📝 File Hữu Ích

- `GIT_COMMANDS.txt` - Copy các lệnh từ file này
- `SIMPLE_PUSH.md` - Hướng dẫn chi tiết hơn
- `quick-push.sh` - Script tự động (cần Git đã cài)

---

## 🆘 Cần Giúp Đỡ?

Nếu gặp lỗi, xem file `PUSH_NEW_REPO.md` để biết cách khắc phục.

---

**Chúc bạn thành công! 🚀**
