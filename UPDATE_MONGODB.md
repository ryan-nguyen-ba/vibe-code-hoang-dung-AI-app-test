# 🔗 Cập Nhật MongoDB Atlas Connection String

## Cách 1: Script Tự Động (Nhanh nhất) ⚡

```bash
./quick-update-mongo.sh
```

Nhập connection string khi được hỏi.

---

## Cách 2: Cập Nhật Thủ Công

### Bước 1: Lấy Connection String từ MongoDB Atlas

1. Mở: https://cloud.mongodb.com
2. Đăng nhập
3. Vào **Database** → Click **Connect** trên cluster
4. Chọn **"Connect your application"**
5. Copy connection string (dạng):
   ```
   mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
6. **QUAN TRỌNG:** Thay `<password>` bằng password thật của bạn!

### Bước 2: Cập Nhật File .env

Mở file `backend/.env` và tìm dòng:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/idea-ai-dev
```

Thay bằng:

```env
MONGODB_URI=mongodb+srv://username:PASSWORD@cluster0.xxxxx.mongodb.net/idea-ai-dev?retryWrites=true&w=majority
```

**Lưu ý:**
- Thay `username` bằng username thật
- Thay `PASSWORD` bằng password thật  
- Thay `cluster0.xxxxx` bằng cluster của bạn
- Thêm `/idea-ai-dev` trước `?` để chỉ định database name

### Bước 3: Khởi Động Lại Backend

```bash
# Dừng backend
pkill -f "nodemon.*server.js"

# Khởi động lại
cd backend && npm run dev
```

---

## Kiểm Tra Kết Nối

Sau khi cập nhật, kiểm tra logs:

```bash
tail -f backend.log
```

Bạn sẽ thấy:
- ✅ `MongoDB Connected: cluster0.xxxxx.mongodb.net` (thành công)
- ⚠️ `Falling back to Mock Database` (thất bại - kiểm tra connection string)

---

## 🚀 Script Tự Động Hoàn Chỉnh

Chạy script này để tự động làm tất cả:

```bash
./auto-setup-mongo.sh
```

Script sẽ:
1. Kiểm tra connection string hiện tại
2. Nếu chưa có, mở MongoDB Atlas và hướng dẫn
3. Cập nhật và khởi động lại backend
4. Kiểm tra kết nối

---

## ❓ Vấn Đề Thường Gặp

**Lỗi: "MongoDB connection failed"**
- Kiểm tra password có đúng không
- Kiểm tra network access đã allow IP của bạn chưa
- Kiểm tra connection string format

**Vẫn dùng Mock Database:**
- Xóa connection string cũ và thử lại
- Kiểm tra logs: `tail -f backend.log`





