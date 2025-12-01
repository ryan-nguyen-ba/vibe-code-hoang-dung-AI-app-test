# 🔐 Idea Management Backend - v2.0 with JWT Authentication

REST API backend để quản lý ý tưởng nội dung với JWT Authentication, được xây dựng với Node.js, Express và MongoDB.

## ✨ Features v2.0

### 🔑 Authentication
- ✅ JWT-based authentication
- ✅ User registration và login
- ✅ Password hashing với bcrypt
- ✅ Protected routes với middleware
- ✅ Token expiration (30 days default)

### 💡 Ideas Management
- ✅ CRUD operations đầy đủ
- ✅ User-specific ideas (authorization)
- ✅ Rich fields: title, description, content, status, priority, tags
- ✅ Advanced filtering và search
- ✅ Pagination support
- ✅ Statistics endpoint

### 🛡️ Security & Validation
- ✅ Input validation với express-validator
- ✅ Error handling middleware
- ✅ Password không trả về trong response
- ✅ User authorization checks

## 🛠️ Tech Stack

- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - JSON Web Tokens
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **CORS** - Cross-Origin Resource Sharing

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── models/
│   │   ├── User.js              # User model
│   │   └── Idea.js              # Idea model (updated)
│   ├── controllers/
│   │   ├── authController.js    # Auth logic (NEW)
│   │   └── ideaController.js    # Idea logic (updated)
│   ├── routes/
│   │   ├── authRoutes.js        # Auth endpoints (NEW)
│   │   └── ideaRoutes.js        # Idea endpoints (protected)
│   ├── middleware/
│   │   ├── auth.js              # JWT middleware (NEW)
│   │   ├── validators.js        # Validation rules
│   │   └── errorHandler.js      # Error handling
│   └── server.js                # Entry point
├── .env.example
├── package.json
├── API_DOCUMENTATION.md         # Full API docs
├── TESTING.md                   # Testing guide
└── README.md
```

## 🚀 Installation & Setup

### 1. Cài đặt dependencies

```bash
cd backend
npm install
```

Dependencies mới:
- `jsonwebtoken` - JWT generation/verification
- `bcryptjs` - Password hashing

### 2. Cấu hình Environment Variables

Tạo file `.env`:

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/idea-management

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=30d
```

⚠️ **Important:** Đổi `JWT_SECRET` thành một string random phức tạp trong production!

**Generate JWT Secret:**
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 3. Chạy server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

Server chạy tại: `http://localhost:5000`

## 📚 API Endpoints

### 🔓 Public Endpoints (No Auth Required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Đăng ký user mới |
| POST | `/api/auth/login` | Đăng nhập |

### 🔒 Protected Endpoints (Require JWT Token)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/auth/me` | Lấy thông tin user hiện tại |
| POST | `/api/auth/logout` | Đăng xuất |
| GET | `/api/ideas` | Lấy ideas của user (filter, search, pagination) |
| POST | `/api/ideas` | Tạo idea mới |
| GET | `/api/ideas/:id` | Lấy một idea |
| PUT | `/api/ideas/:id` | Cập nhật idea |
| DELETE | `/api/ideas/:id` | Xóa idea |
| GET | `/api/ideas/stats` | Lấy thống kê |

**📖 Xem [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) để biết chi tiết**

## 🧪 Testing

### Quick Test

```bash
# 1. Đăng ký
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","password":"123456"}'

# 2. Login (copy token từ response)
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"123456"}'

# 3. Tạo idea (thay TOKEN)
curl -X POST http://localhost:5000/api/ideas \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "title":"Test Idea",
    "content":"Test content",
    "status":"draft",
    "priority":"high",
    "tags":["test"]
  }'
```

**📖 Xem [TESTING.md](./TESTING.md) để biết chi tiết**

## 🔐 Authentication Flow

### 1. Register/Login
```
Client -> POST /api/auth/register
       <- { user, token }
```

### 2. Store Token
```javascript
localStorage.setItem('token', token);
```

### 3. Make Authenticated Requests
```javascript
headers: {
  'Authorization': `Bearer ${token}`
}
```

### 4. Logout
```
Client -> POST /api/auth/logout
Client -> Remove token from storage
```

## 📊 Data Models

### User Model
```javascript
{
  name: String,        // required, max 50
  email: String,       // required, unique, valid email
  password: String,    // required, min 6, hashed
  createdAt: Date,
  updatedAt: Date
}
```

### Idea Model (Updated)
```javascript
{
  user: ObjectId,           // ref to User (required)
  title: String,            // required, max 200
  description: String,      // optional, max 500
  content: String,          // required, max 10000
  status: String,           // enum: draft, in-progress, published
  priority: String,         // enum: low, medium, high
  tags: [String],          // array of strings
  createdAt: Date,
  updatedAt: Date
}
```

## 🔒 Security Features

### Password Security
- Hashed với bcrypt (10 salt rounds)
- Không bao giờ trả về trong response
- Min length: 6 characters

### JWT Token
- Expires after 30 days (configurable)
- Contains user ID only
- Verified trên mỗi protected request

### Authorization
- Users chỉ có thể CRUD ideas của chính họ
- Protected routes check token validity
- Owner check trước khi update/delete

## 🆕 Changes từ v1.0

### Added
- ✅ User authentication (register, login)
- ✅ JWT middleware
- ✅ User model
- ✅ Auth routes và controller
- ✅ User reference trong Idea model
- ✅ Authorization checks (owner-only access)

### Updated
- ✅ Idea model: thêm `user`, `description`, `priority`
- ✅ Idea status: thêm `in-progress`
- ✅ Idea controller: filter by user, authorization
- ✅ All idea routes: require authentication
- ✅ Validators: auth validators + updated idea validators
- ✅ Stats: thêm priority stats, in-progress count

## 🐛 Troubleshooting

### Token errors
```
Error: "Token không hợp lệ"
```
- Kiểm tra JWT_SECRET trong .env
- Kiểm tra token format: "Bearer <token>"
- Token có thể đã expired (30 days)

### Authentication errors
```
Error: "Vui lòng đăng nhập"
```
- Đảm bảo gửi Authorization header
- Format: `Authorization: Bearer <token>`

### Authorization errors
```
Error: "Bạn không có quyền..."
```
- Bạn đang cố truy cập idea của user khác
- Chỉ owner mới có quyền xem/sửa/xóa

## 📝 Migration từ v1.0

Nếu bạn đã có data từ v1.0 (ideas không có user):

**Option 1:** Xóa data cũ và bắt đầu lại
```javascript
// Trong MongoDB shell
db.ideas.deleteMany({})
```

**Option 2:** Assign ideas cũ cho một user
```javascript
// Tạo user test
// Sau đó update tất cả ideas
db.ideas.updateMany(
  { user: { $exists: false } },
  { $set: { user: ObjectId("user_id_here") } }
)
```

## 💡 Future Improvements

- [ ] Refresh tokens
- [ ] Email verification
- [ ] Password reset
- [ ] Rate limiting
- [ ] Admin role
- [ ] Idea sharing/collaboration
- [ ] File attachments
- [ ] Rich text editor support
- [ ] Notifications

## 📄 License

MIT

---

**Happy Coding! 🚀**

For detailed API documentation, see [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)

For testing guide, see [TESTING.md](./TESTING.md)
