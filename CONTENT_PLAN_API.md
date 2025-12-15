# 📋 API Kế Hoạch Nội Dung (Content Plan)

## ✅ Đã Hoàn Tất

Bảng **ContentPlan** đã được tạo đầy đủ với:
- ✅ Model (database schema)
- ✅ Controller (business logic)
- ✅ Routes (API endpoints)
- ✅ Validators (input validation)
- ✅ Mock Database support
- ✅ Đã đăng ký vào server

---

## 📊 Cấu Trúc Bảng

```
ContentPlan {
  _id: ObjectId (tự động - id)
  idea: ObjectId (liên kết với Idea - idea_id)
  user: ObjectId (người tạo)
  content: String (nội dung kế hoạch)
  targetAudience: String (đối tượng người đọc)
  keyPoints: [String] (các điểm chính - array)
  status: String (draft/review/approved/rejected)
  createdAt: Date (ngày tạo - tự động)
  updatedAt: Date (ngày cập nhật - tự động)
}
```

---

## 🚀 API Endpoints

### 1. Lấy tất cả kế hoạch
```http
GET /api/content-plans
Query params:
  - ideaId: Lọc theo idea (optional)
  - status: Lọc theo trạng thái (optional)
  - search: Tìm kiếm (optional)
  - page: Số trang (default: 1)
  - limit: Số lượng mỗi trang (default: 10)
```

**Response:**
```json
{
  "success": true,
  "count": 10,
  "total": 50,
  "page": 1,
  "pages": 5,
  "data": [...]
}
```

---

### 2. Lấy một kế hoạch theo ID
```http
GET /api/content-plans/:id
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "idea": {
      "_id": "...",
      "title": "...",
      "description": "..."
    },
    "content": "...",
    "targetAudience": "...",
    "keyPoints": ["...", "..."],
    "status": "draft",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

---

### 3. Lấy kế hoạch theo idea_id
```http
GET /api/content-plans/idea/:ideaId
```

**Response:**
```json
{
  "success": true,
  "count": 3,
  "data": [...]
}
```

---

### 4. Tạo kế hoạch mới
```http
POST /api/content-plans
Content-Type: application/json

{
  "idea": "idea_id_here",
  "content": "Nội dung kế hoạch chi tiết...",
  "targetAudience": "Người dùng từ 18-35 tuổi, quan tâm công nghệ",
  "keyPoints": [
    "Giới thiệu vấn đề",
    "Giải pháp",
    "Lợi ích",
    "Kêu gọi hành động"
  ],
  "status": "draft"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Tạo kế hoạch nội dung thành công",
  "data": {...}
}
```

---

### 5. Cập nhật kế hoạch
```http
PUT /api/content-plans/:id
Content-Type: application/json

{
  "content": "Nội dung đã cập nhật...",
  "targetAudience": "Đối tượng mới",
  "keyPoints": ["Điểm mới"],
  "status": "approved"
}
```

---

### 6. Xóa kế hoạch
```http
DELETE /api/content-plans/:id
```

---

### 7. Thống kê
```http
GET /api/content-plans/stats
```

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 50,
    "draft": 20,
    "review": 10,
    "approved": 15,
    "rejected": 5
  }
}
```

---

## 🧪 Test API

### Tạo kế hoạch mới
```bash
curl -X POST http://localhost:5001/api/content-plans \
  -H "Content-Type: application/json" \
  -d '{
    "idea": "idea_id_here",
    "content": "Kế hoạch nội dung chi tiết cho bài viết về công nghệ AI...",
    "targetAudience": "Người dùng từ 18-35 tuổi, quan tâm đến công nghệ và AI",
    "keyPoints": [
      "Giới thiệu vấn đề hiện tại",
      "Giải pháp AI mang lại",
      "Lợi ích cụ thể",
      "Kêu gọi hành động"
    ],
    "status": "draft"
  }'
```

### Lấy tất cả kế hoạch
```bash
curl http://localhost:5001/api/content-plans
```

### Lấy kế hoạch theo idea
```bash
curl http://localhost:5001/api/content-plans/idea/idea_id_here
```

### Cập nhật kế hoạch
```bash
curl -X PUT http://localhost:5001/api/content-plans/plan_id_here \
  -H "Content-Type: application/json" \
  -d '{
    "status": "approved",
    "content": "Nội dung đã được cập nhật và duyệt..."
  }'
```

---

## 📁 File Locations

- **Model:** `backend/src/models/ContentPlan.js`
- **Controller:** `backend/src/controllers/contentPlanController.js`
- **Routes:** `backend/src/routes/contentPlanRoutes.js`
- **Validators:** `backend/src/middleware/validators.js` (createContentPlanValidation, updateContentPlanValidation)
- **Server:** `backend/src/server.js` (đã đăng ký routes)

---

## ✅ Đã Sẵn Sàng Sử Dụng!

Tất cả code đã được tạo và tích hợp. Bạn có thể:
1. ✅ Khởi động backend
2. ✅ Test các API endpoints
3. ✅ Sử dụng trong frontend

---

**Tạo bởi:** AI Assistant  
**Ngày:** 2025-12-01





