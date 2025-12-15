# 🔐 API Documentation - Idea Management Backend v2.0

REST API với JWT Authentication để quản lý ý tưởng nội dung.

## 📋 Base URL

```
http://localhost:5000/api
```

## 🔑 Authentication

API sử dụng JWT (JSON Web Tokens) để authentication. 

**Cách sử dụng:**
1. Đăng ký account mới hoặc login
2. Nhận JWT token từ response
3. Thêm token vào header của các request tiếp theo:

```
Authorization: Bearer <your_token_here>
```

---

## 🔓 Public Endpoints (Không cần authentication)

### 1. Đăng ký User mới

**Endpoint:** `POST /api/auth/register`

**Request Body:**
```json
{
  "name": "Nguyen Van A",
  "email": "user@example.com",
  "password": "123456"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Đăng ký thành công",
  "data": {
    "user": {
      "id": "6123abc...",
      "name": "Nguyen Van A",
      "email": "user@example.com"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Validation Rules:**
- `name`: Required, max 50 ký tự
- `email`: Required, phải là email hợp lệ, unique
- `password`: Required, min 6 ký tự

---

### 2. Đăng nhập

**Endpoint:** `POST /api/auth/login`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "123456"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Đăng nhập thành công",
  "data": {
    "user": {
      "id": "6123abc...",
      "name": "Nguyen Van A",
      "email": "user@example.com"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response (401 Unauthorized):**
```json
{
  "success": false,
  "message": "Email hoặc mật khẩu không đúng"
}
```

---

## 🔒 Protected Endpoints (Cần authentication)

**Lưu ý:** Tất cả endpoints dưới đây cần JWT token trong header!

### 3. Lấy thông tin User hiện tại

**Endpoint:** `GET /api/auth/me`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "6123abc...",
    "name": "Nguyen Van A",
    "email": "user@example.com",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### 4. Đăng xuất

**Endpoint:** `POST /api/auth/logout`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Đăng xuất thành công"
}
```

**Lưu ý:** Client cần xóa token khỏi localStorage/cookies

---

## 💡 IDEA ENDPOINTS (Protected)

### 5. Lấy tất cả Ideas của User

**Endpoint:** `GET /api/ideas`

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `status` - Filter theo status (draft/in-progress/published)
- `priority` - Filter theo priority (low/medium/high)
- `tags` - Filter theo tags (cách nhau bởi dấu phẩy)
- `search` - Tìm kiếm trong title, description, content
- `page` - Số trang (default: 1)
- `limit` - Số items mỗi trang (default: 10)

**Examples:**
```
GET /api/ideas
GET /api/ideas?status=published&priority=high
GET /api/ideas?tags=marketing,seo&page=2&limit=5
GET /api/ideas?search=content strategy
```

**Response (200 OK):**
```json
{
  "success": true,
  "count": 10,
  "total": 45,
  "page": 1,
  "pages": 5,
  "data": [
    {
      "_id": "6123abc...",
      "user": {
        "_id": "6123def...",
        "name": "Nguyen Van A",
        "email": "user@example.com"
      },
      "title": "Chiến lược Content Marketing 2024",
      "description": "Mô tả ngắn về ý tưởng",
      "content": "Nội dung chi tiết...",
      "status": "published",
      "priority": "high",
      "tags": ["marketing", "content", "strategy"],
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-02T00:00:00.000Z"
    }
  ]
}
```

---

### 6. Lấy một Idea theo ID

**Endpoint:** `GET /api/ideas/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "_id": "6123abc...",
    "user": {
      "_id": "6123def...",
      "name": "Nguyen Van A",
      "email": "user@example.com"
    },
    "title": "Chiến lược Content Marketing 2024",
    "description": "Mô tả ngắn",
    "content": "Nội dung chi tiết...",
    "status": "published",
    "priority": "high",
    "tags": ["marketing", "content"],
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-02T00:00:00.000Z"
  }
}
```

**Error Responses:**
- `404 Not Found`: Idea không tồn tại
- `403 Forbidden`: Không có quyền truy cập (không phải owner)

---

### 7. Tạo Idea mới

**Endpoint:** `POST /api/ideas`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Chiến lược Social Media Q1 2024",
  "description": "Kế hoạch triển khai social media cho quý 1",
  "content": "Nội dung chi tiết về chiến lược...",
  "status": "draft",
  "priority": "high",
  "tags": ["social-media", "marketing", "strategy"]
}
```

**Field Details:**
- `title` (required): String, max 200 ký tự
- `description` (optional): String, max 500 ký tự
- `content` (required): String, max 10000 ký tự (rich text)
- `status` (optional): enum ['draft', 'in-progress', 'published'], default: 'draft'
- `priority` (optional): enum ['low', 'medium', 'high'], default: 'medium'
- `tags` (optional): Array of strings

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Tạo ý tưởng thành công",
  "data": {
    "_id": "6123abc...",
    "user": {
      "_id": "6123def...",
      "name": "Nguyen Van A",
      "email": "user@example.com"
    },
    "title": "Chiến lược Social Media Q1 2024",
    "description": "Kế hoạch triển khai social media cho quý 1",
    "content": "Nội dung chi tiết...",
    "status": "draft",
    "priority": "high",
    "tags": ["social-media", "marketing", "strategy"],
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### 8. Cập nhật Idea

**Endpoint:** `PUT /api/ideas/:id`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:** (Tất cả fields đều optional)
```json
{
  "title": "Chiến lược Social Media Q1 2024 (Updated)",
  "status": "in-progress",
  "priority": "high"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Cập nhật ý tưởng thành công",
  "data": {
    "_id": "6123abc...",
    "title": "Chiến lược Social Media Q1 2024 (Updated)",
    "status": "in-progress",
    "priority": "high",
    ...
  }
}
```

**Error Responses:**
- `404 Not Found`: Idea không tồn tại
- `403 Forbidden`: Không có quyền sửa (không phải owner)

---

### 9. Xóa Idea

**Endpoint:** `DELETE /api/ideas/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Xóa ý tưởng thành công",
  "data": {}
}
```

**Error Responses:**
- `404 Not Found`: Idea không tồn tại
- `403 Forbidden`: Không có quyền xóa (không phải owner)

---

### 10. Lấy thống kê

**Endpoint:** `GET /api/ideas/stats`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "total": 50,
    "draft": 15,
    "inProgress": 10,
    "published": 25,
    "popularTags": [
      { "name": "marketing", "count": 20 },
      { "name": "seo", "count": 15 },
      { "name": "content", "count": 12 }
    ],
    "priorityStats": {
      "high": 10,
      "medium": 25,
      "low": 15
    }
  }
}
```

---

## 📝 Error Responses

### Validation Errors (400 Bad Request)
```json
{
  "success": false,
  "errors": [
    {
      "msg": "Tiêu đề không được để trống",
      "param": "title",
      "location": "body"
    },
    {
      "msg": "Email không hợp lệ",
      "param": "email",
      "location": "body"
    }
  ]
}
```

### Authentication Errors (401 Unauthorized)
```json
{
  "success": false,
  "message": "Token không hợp lệ hoặc đã hết hạn"
}
```

```json
{
  "success": false,
  "message": "Vui lòng đăng nhập để truy cập"
}
```

### Authorization Errors (403 Forbidden)
```json
{
  "success": false,
  "message": "Bạn không có quyền truy cập ý tưởng này"
}
```

### Not Found (404)
```json
{
  "success": false,
  "message": "Không tìm thấy ý tưởng"
}
```

### Server Errors (500 Internal Server Error)
```json
{
  "success": false,
  "error": "Server Error"
}
```

---

## 🧪 Testing với cURL

### 1. Đăng ký
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "123456"
  }'
```

### 2. Đăng nhập
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "123456"
  }'
```

**Copy token từ response!**

### 3. Tạo Idea (với token)
```bash
TOKEN="your_token_here"

curl -X POST http://localhost:5000/api/ideas \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Test Idea",
    "description": "Test description",
    "content": "Test content here",
    "status": "draft",
    "priority": "medium",
    "tags": ["test"]
  }'
```

### 4. Lấy tất cả Ideas
```bash
curl -X GET http://localhost:5000/api/ideas \
  -H "Authorization: Bearer $TOKEN"
```

### 5. Lấy thống kê
```bash
curl -X GET http://localhost:5000/api/ideas/stats \
  -H "Authorization: Bearer $TOKEN"
```

---

## 🔐 Security Notes

1. **JWT Token:** 
   - Token expires sau 30 ngày (configurable)
   - Store token securely (không lưu trong cookies httpOnly là không an toàn)
   - Refresh token khi cần

2. **Password:**
   - Được hash với bcrypt (10 rounds)
   - Không bao giờ trả về password trong response
   - Min length: 6 ký tự

3. **Authorization:**
   - Users chỉ có thể xem/sửa/xóa ideas của chính họ
   - Không có admin role (có thể thêm sau)

4. **Rate Limiting:**
   - Chưa implement (nên thêm để tránh abuse)

---

## 📚 Postman Collection

Import collection này vào Postman để test dễ dàng hơn:

[Download Postman Collection](./postman_collection.json) *(tạo file này nếu cần)*

---

**Version:** 2.0.0  
**Last Updated:** 2024










