# 🚀 Hướng dẫn Setup nhanh

## Bước 1: Cài đặt dependencies

```bash
npm install
```

## Bước 2: Tạo file .env

Tạo file `.env` trong thư mục root với nội dung sau:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/idea-management
```

**Lưu ý:** Nếu bạn sử dụng MongoDB Atlas (cloud), thay `MONGODB_URI` bằng connection string của bạn:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/idea-management?retryWrites=true&w=majority
```

## Bước 3: Cài đặt MongoDB

### Option 1: MongoDB Local (macOS)

```bash
# Cài đặt MongoDB bằng Homebrew
brew tap mongodb/brew
brew install mongodb-community

# Khởi động MongoDB
brew services start mongodb-community
```

### Option 2: MongoDB Atlas (Cloud - Miễn phí)

1. Truy cập https://www.mongodb.com/cloud/atlas
2. Tạo tài khoản miễn phí
3. Tạo một cluster miễn phí (M0)
4. Lấy connection string
5. Thay vào file `.env`

## Bước 4: Chạy server

```bash
# Development mode (tự động restart khi có thay đổi)
npm run dev

# hoặc Production mode
npm start
```

Server sẽ chạy tại: `http://localhost:5000`

## Bước 5: Test API

Mở trình duyệt hoặc Postman và truy cập:
```
http://localhost:5000
```

Bạn sẽ thấy welcome message. Giờ bạn có thể test các endpoints:
- GET `http://localhost:5000/api/ideas` - Lấy danh sách ý tưởng
- GET `http://localhost:5000/api/ideas/stats` - Xem thống kê

---

## ⚡ Quick Test Commands

```bash
# Test tạo ý tưởng mới
curl -X POST http://localhost:5000/api/ideas \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Ý tưởng đầu tiên",
    "content": "Đây là nội dung của ý tưởng đầu tiên",
    "status": "draft",
    "tags": ["test", "demo"]
  }'

# Lấy tất cả ý tưởng
curl http://localhost:5000/api/ideas
```

## 🐛 Troubleshooting

**Lỗi: Cannot find module**
```bash
# Xóa node_modules và cài lại
rm -rf node_modules
npm install
```

**Lỗi: MongoDB connection failed**
- Kiểm tra MongoDB có đang chạy không
- Kiểm tra MONGODB_URI trong file .env

**Lỗi: Port 5000 already in use**
- Thay đổi PORT trong file .env thành số khác (ví dụ: 3000, 8000)










