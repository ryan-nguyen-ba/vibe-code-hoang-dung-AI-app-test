# 🚀 Hướng dẫn Chạy Ứng dụng Hoàn chỉnh

## 📋 Checklist Trước khi bắt đầu

Đảm bảo bạn đã cài đặt:
- [ ] Node.js (>= 16.x)
- [ ] MongoDB (Local hoặc MongoDB Atlas account)
- [ ] Terminal/Command Prompt

Kiểm tra:
```bash
node --version   # Should show v16.x.x or higher
npm --version    # Should show 8.x.x or higher
```

---

## 🎯 3 Bước Setup Nhanh

### BƯỚC 1: Setup Database (MongoDB)

#### Option A: MongoDB Atlas (Cloud - Khuyên dùng) ⭐

1. **Truy cập:** https://www.mongodb.com/cloud/atlas
2. **Đăng ký** account miễn phí
3. **Tạo Cluster:**
   - Click "Create Cluster"
   - Chọn FREE tier (M0)
   - Chọn region gần (Singapore/Tokyo)
   - Click "Create"
   - Đợi 3-5 phút

4. **Setup Database User:**
   - Vào "Database Access"
   - Click "Add New Database User"
   - Username: `ideauser`
   - Password: Tạo password (LƯU LẠI!)
   - Role: "Read and write to any database"
   - Click "Add User"

5. **Setup Network Access:**
   - Vào "Network Access"
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (cho dev)
   - Click "Confirm"

6. **Lấy Connection String:**
   - Vào "Database" → Click "Connect"
   - Chọn "Connect your application"
   - Copy connection string:
   ```
   mongodb+srv://ideauser:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
   - **Thay `<password>` bằng password thật!**

#### Option B: MongoDB Local (macOS)

```bash
# Cài đặt MongoDB
brew tap mongodb/brew
brew install mongodb-community

# Khởi động MongoDB
brew services start mongodb-community

# Kiểm tra
brew services list | grep mongodb
# Should show "started"
```

---

### BƯỚC 2: Setup Backend

```bash
# 1. Vào thư mục backend
cd backend

# 2. Cài đặt dependencies
npm install

# 3. Tạo file .env
cat > .env << 'EOF'
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/idea-management
JWT_SECRET=super_secret_jwt_key_change_in_production_2024
JWT_EXPIRE=30d
EOF

# 4. Nếu dùng MongoDB Atlas, sửa MONGODB_URI trong .env:
# MONGODB_URI=mongodb+srv://ideauser:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/idea-management?retryWrites=true&w=majority

# 5. Generate JWT Secret tốt hơn
echo "JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")" >> .env.temp
cat .env.temp

# 6. Copy JWT_SECRET từ output và update trong .env
```

---

### BƯỚC 3: Setup Frontend

Mở terminal MỚI:

```bash
# 1. Vào thư mục frontend
cd frontend

# 2. Cài đặt dependencies
npm install

# 3. Tạo file .env
echo "VITE_API_URL=http://localhost:5000/api" > .env
```

---

## 🎬 Chạy Ứng dụng

### Cách 1: Manual (3 Terminals)

#### Terminal 1 - Database (nếu dùng local)
```bash
# MongoDB local
brew services start mongodb-community

# Hoặc nếu dùng MongoDB Atlas, bỏ qua bước này
```

#### Terminal 2 - Backend
```bash
cd backend
npm run dev

# ✅ Nên thấy:
# 🚀 Server đang chạy trên port 5000
# ✅ MongoDB Connected: ...
```

#### Terminal 3 - Frontend
```bash
cd frontend
npm run dev

# ✅ Nên thấy:
# ➜  Local:   http://localhost:3000/
```

### Cách 2: Tự động với scripts (Khuyên dùng) ⭐

```bash
# Ở thư mục root
chmod +x start-all.sh
./start-all.sh
```

---

## ✅ Verify Everything Works

### 1. Kiểm tra Backend (http://localhost:5000)

Mở trình duyệt hoặc:
```bash
curl http://localhost:5000
# Should show welcome message with API info
```

### 2. Test Auth API

```bash
# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "123456"
  }'

# Should return success with token
```

### 3. Kiểm tra Frontend (http://localhost:3000)

- Mở trình duyệt: http://localhost:3000
- Should see: "Quản lý Ý tưởng Nội dung"
- Dashboard hiển thị (ban đầu 0 ideas)

⚠️ **Lưu ý:** Frontend v1.0 chưa có authentication UI. Bạn sẽ thấy lỗi khi gọi API vì cần token.

---

## 🧪 Test Flow Hoàn chỉnh

### Step 1: Test Backend API với cURL/Postman

```bash
# 1. Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "123456"
  }'

# 2. Copy TOKEN từ response

# 3. Create Idea
TOKEN="your_token_here"

curl -X POST http://localhost:5000/api/ideas \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "First Idea",
    "description": "Test description",
    "content": "Detailed content here",
    "status": "draft",
    "priority": "high",
    "tags": ["test", "demo"]
  }'

# 4. Get Ideas
curl http://localhost:5000/api/ideas \
  -H "Authorization: Bearer $TOKEN"

# 5. Get Stats
curl http://localhost:5000/api/ideas/stats \
  -H "Authorization: Bearer $TOKEN"
```

---

## 🐛 Troubleshooting

### ❌ Backend: "Cannot connect to MongoDB"

**Local MongoDB:**
```bash
# Kiểm tra MongoDB có chạy không
brew services list | grep mongodb

# Nếu không chạy
brew services start mongodb-community

# Kiểm tra port
lsof -i :27017
```

**MongoDB Atlas:**
- Kiểm tra connection string đúng format
- Đã thay `<password>` bằng password thật
- Network Access đã allow IP

### ❌ Backend: "Port 5000 already in use"

```bash
# Tìm process đang dùng port 5000
lsof -ti:5000

# Kill process
kill -9 $(lsof -ti:5000)

# Hoặc đổi PORT trong backend/.env
PORT=8000
```

### ❌ Frontend: "Network Error" hoặc "CORS Error"

1. **Kiểm tra backend đang chạy:**
   ```bash
   curl http://localhost:5000
   ```

2. **Kiểm tra VITE_API_URL trong frontend/.env:**
   ```
   VITE_API_URL=http://localhost:5000/api
   ```

3. **Restart frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

### ❌ Frontend: "401 Unauthorized"

- Frontend v1.0 chưa có login UI
- API giờ yêu cầu authentication
- Cần update frontend hoặc test bằng cURL/Postman

### ❌ "npm install failed"

```bash
# Xóa và cài lại
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

---

## 📊 Ports Summary

| Service | Port | URL |
|---------|------|-----|
| MongoDB Local | 27017 | mongodb://localhost:27017 |
| Backend API | 5000 | http://localhost:5000 |
| Frontend | 3000 | http://localhost:3000 |

---

## 🎯 Quick Commands Cheat Sheet

```bash
# Backend
cd backend
npm run dev              # Chạy dev server
npm start                # Chạy production

# Frontend
cd frontend
npm run dev              # Chạy dev server
npm run build            # Build cho production

# MongoDB (local)
brew services start mongodb-community
brew services stop mongodb-community
brew services restart mongodb-community
```

---

## 📝 Current Status

✅ **Backend v2.0:** Hoàn tất, có JWT authentication  
⚠️ **Frontend v1.0:** Chạy được nhưng chưa có auth UI  
✅ **Database:** MongoDB (local hoặc Atlas)  

### Frontend Limitations (v1.0)

Frontend hiện tại sẽ bị lỗi vì:
1. API yêu cầu authentication (token)
2. Chưa có Login/Register page
3. Chưa có token storage

**Solutions:**
- **Tạm thời:** Test API bằng cURL/Postman
- **Lâu dài:** Update frontend với authentication (Option 2)

---

## 🚀 Next Steps

### Option 1: Test Backend (Hiện tại)
- Dùng cURL/Postman để test API
- Xem [backend/TESTING.md](./backend/TESTING.md)

### Option 2: Update Frontend
- Add Login/Register pages
- Integrate authentication
- Update Context với token management

### Option 3: Deploy
- Deploy backend lên Railway/Render
- Deploy frontend lên Netlify/Vercel
- Use MongoDB Atlas

---

## 💡 Tips

1. **Dùng 3 terminal tabs** - 1 cho MongoDB (nếu local), 1 cho backend, 1 cho frontend
2. **Check logs thường xuyên** - Để catch errors sớm
3. **Restart khi cần** - Nếu có issues, restart services
4. **MongoDB Atlas recommended** - Dễ hơn local cho beginners
5. **Test backend trước** - Đảm bảo API work trước khi test frontend

---

## 📞 Need Help?

1. Check logs trong terminal
2. Read [backend/TESTING.md](./backend/TESTING.md)
3. Check [backend/API_DOCUMENTATION.md](./backend/API_DOCUMENTATION.md)
4. Review troubleshooting section trên

---

**Good luck! 🎉**

Nếu mọi thứ chạy smooth:
- Backend: ✅ http://localhost:5000
- Frontend: ✅ http://localhost:3000
- Database: ✅ Connected

Giờ bạn có thể test API và develop features mới! 🚀










