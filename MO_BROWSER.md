# 🌐 Hướng Dẫn Mở Ứng Dụng Trong Browser

## ✅ Trạng Thái Hiện Tại

- ✅ **Frontend:** Đang chạy trên http://localhost:3000
- ✅ **Backend:** Đang chạy trên http://localhost:5001
- ✅ **Servers:** Đã sẵn sàng

---

## 🚀 Cách Mở Ứng Dụng

### Cách 1: Dùng Script Tự Động (Nhanh nhất)

```bash
./open-app.sh
```

### Cách 2: Mở Thủ Công

1. **Mở trình duyệt** (Chrome, Safari, Firefox...)
2. **Nhập URL:**
   ```
   http://localhost:3000
   ```
3. **Nhấn Enter**

---

## 🔍 Nếu Không Thấy Ứng Dụng

### Bước 1: Kiểm Tra Browser Console

1. Mở browser (http://localhost:3000)
2. Nhấn **F12** hoặc **Cmd+Option+I** (Mac) / **Ctrl+Shift+I** (Windows)
3. Vào tab **Console**
4. Xem có lỗi màu đỏ không

### Bước 2: Kiểm Tra Network Tab

1. Trong Developer Tools, vào tab **Network**
2. Refresh trang (F5 hoặc Cmd+R)
3. Xem các requests có thành công không (status 200)

### Bước 3: Kiểm Tra Logs

Mở terminal và chạy:

```bash
# Xem logs frontend
tail -f frontend.log

# Xem logs backend (terminal khác)
tail -f backend.log
```

---

## 🛠️ Khắc Phục Lỗi Thường Gặp

### Lỗi: "Cannot GET /"
- **Nguyên nhân:** Frontend chưa được build hoặc lỗi routing
- **Giải pháp:** Kiểm tra logs frontend

### Lỗi: "Connection refused"
- **Nguyên nhân:** Backend không chạy
- **Giải pháp:** Khởi động lại backend:
  ```bash
  cd backend
  npm run dev
  ```

### Lỗi: "CORS policy"
- **Nguyên nhân:** Backend chưa enable CORS
- **Giải pháp:** Backend đã có CORS, kiểm tra lại

### Lỗi: "Failed to fetch"
- **Nguyên nhân:** Backend không phản hồi
- **Giải pháp:** Kiểm tra backend đang chạy:
  ```bash
  curl http://localhost:5001
  ```

---

## 📋 Checklist

- [ ] Backend đang chạy (http://localhost:5001)
- [ ] Frontend đang chạy (http://localhost:3000)
- [ ] Browser đã mở đúng URL
- [ ] Console không có lỗi JavaScript
- [ ] Network requests thành công

---

## 🆘 Nếu Vẫn Không Hoạt Động

1. **Dừng tất cả servers:**
   ```bash
   pkill -f "nodemon\|vite"
   ```

2. **Khởi động lại:**
   ```bash
   # Terminal 1 - Backend
   cd backend
   npm run dev

   # Terminal 2 - Frontend
   cd frontend
   npm run dev
   ```

3. **Mở browser và refresh:**
   - Mở http://localhost:3000
   - Nhấn Cmd+Shift+R (Mac) hoặc Ctrl+Shift+R (Windows) để hard refresh

---

## 📞 Trạng Thái Nhanh

Chạy lệnh này để kiểm tra:

```bash
echo "Frontend:" && curl -s -o /dev/null -w "HTTP %{http_code}\n" http://localhost:3000
echo "Backend:" && curl -s -o /dev/null -w "HTTP %{http_code}\n" http://localhost:5001
```

Nếu cả hai đều trả về **HTTP 200**, servers đang hoạt động tốt!





