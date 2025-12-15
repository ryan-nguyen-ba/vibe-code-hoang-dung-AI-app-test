# 🔧 Hướng Dẫn Cài Git & Push Code

## 📋 Tình Trạng Hiện Tại

Tôi đã kích hoạt cài đặt **Xcode Command Line Tools** (bao gồm Git). 

Một cửa sổ popup sẽ xuất hiện trên màn hình của bạn!

---

## ⚡ Các Bước Tiếp Theo

### Bước 1: Cài Đặt Xcode Command Line Tools

1. **Cửa sổ popup sẽ xuất hiện** với tiêu đề "The xcode-select command requires the command line developer tools"

2. **Click "Install"** trong cửa sổ popup

3. **Đợi cài đặt hoàn tất** (khoảng 5-10 phút)
   - Quá trình tải khoảng 1-2 GB
   - Đợi đến khi thấy thông báo "The software was installed"

4. **Click "Done"** sau khi cài đặt xong

### Bước 2: Chạy Script Tự Động

Sau khi cài đặt xong, mở Terminal và chạy:

```bash
cd /Users/baquangnguyen/Cursor/AI_new_test
./INSTALL_AND_PUSH.sh
```

Script sẽ tự động:
- ✅ Kiểm tra Git đã cài chưa
- ✅ Cấu hình Git
- ✅ Khởi tạo repository
- ✅ Add và commit files
- ✅ Push lên GitHub

---

## 🔐 Khi Push, Bạn Cần

### Personal Access Token

1. **Tạo token:**
   - Vào: https://github.com/settings/tokens
   - Click **"Generate new token (classic)"**
   - Đặt tên: `AI App Test`
   - Chọn quyền: ✅ **repo** (full control)
   - Click **"Generate token"**
   - **COPY TOKEN** ngay (chỉ hiện 1 lần!)

2. **Khi được hỏi:**
   - **Username:** Tên GitHub của bạn
   - **Password:** Dán Personal Access Token (KHÔNG phải password GitHub!)

---

## 🎯 Sau Khi Push Thành Công

Code sẽ có tại:
🌐 **https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test**

---

## 🐛 Nếu Cửa Sổ Popup Không Xuất Hiện

Chạy lại lệnh này:
```bash
xcode-select --install
```

Hoặc kiểm tra xem đã cài chưa:
```bash
xcode-select -p
```

---

## ✅ Checklist

- [ ] Cửa sổ popup xuất hiện
- [ ] Click "Install" và đợi cài đặt
- [ ] Cài đặt hoàn tất (thấy "The software was installed")
- [ ] Chạy script: `./INSTALL_AND_PUSH.sh`
- [ ] Tạo Personal Access Token
- [ ] Push thành công!

---

## 📞 Cần Giúp Đỡ?

- Xem file: `README_GITHUB.md`
- Xem file: `PUSH_INSTRUCTIONS.md`
- Chạy script: `./INSTALL_AND_PUSH.sh`

---

**Chúc bạn thành công! 🚀**





