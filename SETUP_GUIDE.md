# 🚀 Hướng dẫn Setup chi tiết

Hướng dẫn từng bước để chạy ứng dụng Quản lý Ý tưởng Nội dung.

## 📋 Checklist Trước khi bắt đầu

- [ ] Node.js >= 16.x đã được cài đặt
- [ ] npm hoặc yarn đã được cài đặt
- [ ] MongoDB đã được cài đặt (hoặc có account MongoDB Atlas)
- [ ] Terminal/Command Prompt
- [ ] Code Editor (VSCode khuyên dùng)

## 🔍 Kiểm tra Node.js

```bash
node --version
# Should show v16.x.x or higher

npm --version
# Should show 8.x.x or higher
```

Nếu chưa cài Node.js, tải tại: https://nodejs.org/

---

## 📦 PHẦN 1: Setup Backend

### Bước 1.1: Cài đặt Backend Dependencies

```bash
# Di chuyển vào thư mục backend
cd backend

# Cài đặt packages
npm install

# Đợi quá trình cài đặt hoàn tất (khoảng 1-2 phút)
```

### Bước 1.2: Setup MongoDB

#### **Option A: MongoDB Local (macOS)**

```bash
# Cài đặt MongoDB bằng Homebrew
brew tap mongodb/brew
brew install mongodb-community

# Khởi động MongoDB
brew services start mongodb-community

# Kiểm tra MongoDB đang chạy
brew services list | grep mongodb
# Should show "started"
```

#### **Option B: MongoDB Atlas (Cloud - Recommended)**

1. **Tạo account:**
   - Truy cập https://www.mongodb.com/cloud/atlas
   - Click "Try Free"
   - Đăng ký với email hoặc Google

2. **Tạo Cluster:**
   - Chọn "Create a Cluster"
   - Chọn "FREE" tier (M0)
   - Chọn region gần nhất (Singapore hoặc Tokyo)
   - Click "Create Cluster"
   - Đợi 3-5 phút để cluster được khởi tạo

3. **Setup Database Access:**
   - Vào "Database Access" (menu bên trái)
   - Click "Add New Database User"
   - Username: `ideauser`
   - Password: Tạo password mạnh (lưu lại)
   - Database User Privileges: "Read and write to any database"
   - Click "Add User"

4. **Setup Network Access:**
   - Vào "Network Access"
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (cho dev)
   - Click "Confirm"

5. **Lấy Connection String:**
   - Vào "Database" (menu bên trái)
   - Click "Connect" trên cluster của bạn
   - Chọn "Connect your application"
   - Copy connection string:
   ```
   mongodb+srv://ideauser:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
   - Thay `<password>` bằng password thực của bạn

### Bước 1.3: Tạo file .env

```bash
# Tạo file .env trong thư mục backend
touch .env

# Mở file và thêm nội dung:
```

**Với MongoDB Local:**
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/idea-management
```

**Với MongoDB Atlas:**
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://ideauser:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/idea-management?retryWrites=true&w=majority
```

⚠️ **Lưu ý:** Thay `YOUR_PASSWORD` và `cluster0.xxxxx` bằng thông tin thực của bạn!

### Bước 1.4: Chạy Backend

```bash
# Trong thư mục backend
npm run dev
```

✅ **Nếu thành công, bạn sẽ thấy:**
```
🚀 Server đang chạy trên port 5000
📍 Environment: development
✅ MongoDB Connected: localhost hoặc cluster0.xxxxx.mongodb.net
```

❌ **Nếu có lỗi:**
- Kiểm tra MongoDB có chạy không
- Kiểm tra MONGODB_URI trong .env
- Kiểm tra firewall/network

### Bước 1.5: Test Backend API

Mở terminal mới (giữ backend chạy):

```bash
# Test endpoint root
curl http://localhost:5000

# Nên thấy:
# {"message":"Welcome to Idea Management API",...}

# Test lấy danh sách ideas (sẽ rỗng lúc đầu)
curl http://localhost:5000/api/ideas

# Test thống kê
curl http://localhost:5000/api/ideas/stats
```

---

## 🎨 PHẦN 2: Setup Frontend

### Bước 2.1: Cài đặt Frontend Dependencies

Mở terminal mới:

```bash
# Di chuyển vào thư mục frontend
cd frontend

# Cài đặt packages
npm install

# Đợi quá trình cài đặt (khoảng 2-3 phút)
```

### Bước 2.2: Tạo file .env

```bash
# Tạo file .env trong thư mục frontend
touch .env

# Thêm nội dung:
```

```env
VITE_API_URL=http://localhost:5000/api
```

### Bước 2.3: Chạy Frontend

```bash
# Trong thư mục frontend
npm run dev
```

✅ **Nếu thành công, bạn sẽ thấy:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
  ➜  press h to show help
```

### Bước 2.4: Mở Application

1. Mở trình duyệt
2. Truy cập: http://localhost:3000
3. Bạn sẽ thấy giao diện ứng dụng!

---

## ✅ PHẦN 3: Verify Everything Works

### 3.1: Kiểm tra Dashboard

- Dashboard hiển thị thống kê (ban đầu sẽ là 0)
- Không có lỗi trong console

### 3.2: Test Tạo Ý tưởng

1. Click nút "Thêm ý tưởng"
2. Điền form:
   - Tiêu đề: "Ý tưởng đầu tiên"
   - Nội dung: "Đây là test"
   - Trạng thái: "Bản nháp"
   - Tags: Nhập "test" và Enter
3. Click "Tạo mới"
4. Thấy toast notification "Tạo ý tưởng mới thành công! 🚀"
5. Ý tưởng xuất hiện trong danh sách

### 3.3: Test Tìm kiếm & Filter

1. Tạo thêm vài ý tưởng
2. Thử search box
3. Thử filter theo trạng thái
4. Click "Xóa bộ lọc"

### 3.4: Test Chỉnh sửa & Xóa

1. Click icon ✏️ trên một card
2. Sửa thông tin
3. Click "Cập nhật"
4. Click icon 🗑️ để xóa
5. Xác nhận xóa

---

## 🎉 Hoàn tất!

Nếu tất cả các bước trên đều OK, bạn đã setup thành công!

## 📊 Tổng kết

Bạn giờ có:
- ✅ Backend API chạy trên port 5000
- ✅ Frontend React chạy trên port 3000
- ✅ MongoDB database (local hoặc cloud)
- ✅ Full CRUD functionality
- ✅ Search & Filter
- ✅ Beautiful UI

---

## 🐛 Common Issues

### Issue 1: Backend không kết nối được MongoDB

**Lỗi:**
```
❌ Error: connect ECONNREFUSED 127.0.0.1:27017
```

**Giải pháp:**
```bash
# Kiểm tra MongoDB
brew services list | grep mongodb

# Nếu không chạy:
brew services start mongodb-community

# Hoặc dùng MongoDB Atlas
```

### Issue 2: Frontend không gọi được API

**Lỗi:** Console hiển thị CORS error hoặc Network error

**Giải pháp:**
1. Kiểm tra backend có chạy không (http://localhost:5000)
2. Kiểm tra VITE_API_URL trong frontend/.env
3. Restart cả backend và frontend

### Issue 3: Port already in use

**Lỗi:**
```
Error: listen EADDRINUSE: address already in use :::5000
```

**Giải pháp:**
```bash
# Tìm và kill process
lsof -ti:5000 | xargs kill -9

# Hoặc đổi PORT trong backend/.env
PORT=8000
```

### Issue 4: npm install failed

**Giải pháp:**
```bash
# Xóa cache và cài lại
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

---

## 💡 Tips

1. **Dùng 2 terminal tabs:** 1 cho backend, 1 cho frontend
2. **Check console thường xuyên:** Để phát hiện lỗi sớm
3. **Restart khi cần:** Nếu có vấn đề, restart cả 2 servers
4. **Dùng MongoDB Atlas:** Dễ hơn local cho người mới
5. **VSCode extensions:** Install ES7+ React/Redux/React-Native snippets

---

## 📱 Development Workflow

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm run dev

# Terminal 3 - Git/Commands
git status
```

---

## 🎓 Next Steps

Sau khi setup xong, bạn có thể:

1. Tìm hiểu code structure
2. Thêm features mới
3. Customize UI
4. Deploy lên cloud
5. Thêm authentication

---

**Chúc bạn code vui vẻ! 🚀**

Nếu gặp vấn đề gì, check lại từng bước hoặc xem phần Troubleshooting!










