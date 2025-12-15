# 📋 Tài Liệu: Bảng Kế Hoạch Nội Dung (Content Plan)

## ✅ Đã Hoàn Thành

### 1. **Model (ContentPlan.js)**
Đã tạo model với các trường:
- ✅ `_id` - ID tự động (MongoDB ObjectId)
- ✅ `idea` - Liên kết với Idea (ObjectId, ref: 'Idea')
- ✅ `user` - Người tạo (ObjectId, ref: 'User')
- ✅ `content` - Nội dung kế hoạch (String, max 5000 ký tự)
- ✅ `targetAudience` - Đối tượng người đọc (String, max 500 ký tự)
- ✅ `keyPoints` - Các điểm chính (Array of Strings)
- ✅ `status` - Trạng thái (draft, review, approved, rejected)
- ✅ `createdAt` - Ngày tạo (tự động với timestamps)
- ✅ `updatedAt` - Ngày cập nhật (tự động với timestamps)

**Location:** `backend/src/models/ContentPlan.js`

### 2. **Controller (contentPlanController.js)**
Đã tạo controller với các chức năng:
- ✅ `getAllContentPlans` - Lấy tất cả kế hoạch (có filter, pagination)
- ✅ `getContentPlanById` - Lấy một kế hoạch theo ID
- ✅ `getContentPlansByIdeaId` - Lấy tất cả kế hoạch theo idea_id
- ✅ `createContentPlan` - Tạo kế hoạch mới
- ✅ `updateContentPlan` - Cập nhật kế hoạch
- ✅ `deleteContentPlan` - Xóa kế hoạch
- ✅ `getStats` - Thống kê kế hoạch

**Location:** `backend/src/controllers/contentPlanController.js`

### 3. **Routes (contentPlanRoutes.js)**
Đã tạo routes với các endpoints:
- ✅ `GET /api/content-plans` - Lấy tất cả kế hoạch
- ✅ `GET /api/content-plans/:id` - Lấy một kế hoạch
- ✅ `GET /api/content-plans/idea/:ideaId` - Lấy kế hoạch theo idea
- ✅ `POST /api/content-plans` - Tạo kế hoạch mới
- ✅ `PUT /api/content-plans/:id` - Cập nhật kế hoạch
- ✅ `DELETE /api/content-plans/:id` - Xóa kế hoạch
- ✅ `GET /api/content-plans/stats` - Thống kê

**Location:** `backend/src/routes/contentPlanRoutes.js`

### 4. **Validation**
Đã thêm validation rules:
- ✅ `createContentPlanValidation` - Validation cho tạo mới
- ✅ `updateContentPlanValidation` - Validation cho cập nhật

**Location:** `backend/src/middleware/validators.js`

### 5. **Mock Database Support**
Đã thêm hỗ trợ mock database:
- ✅ Thêm ContentPlan vào mock-db.js
- ✅ Hỗ trợ các operations: find, findById, create, update, delete, countDocuments

**Location:** `backend/src/config/mock-db.js`

### 6. **Server Integration**
Đã đăng ký routes vào server:
- ✅ Import routes vào server.js
- ✅ Đăng ký `/api/content-plans`
- ✅ Cập nhật API documentation

**Location:** `backend/src/server.js`

---

## 📡 API Endpoints

### Lấy tất cả kế hoạch
```http
GET /api/content-plans
Query params:
  - ideaId: Lọc theo idea
  - status: Lọc theo trạng thái (draft, review, approved, rejected)
  - search: Tìm kiếm trong nội dung và đối tượng người đọc
  - page: Số trang (mặc định: 1)
  - limit: Số lượng mỗi trang (mặc định: 10)
```

### Lấy một kế hoạch
```http
GET /api/content-plans/:id
```

### Lấy kế hoạch theo idea
```http
GET /api/content-plans/idea/:ideaId
```

### Tạo kế hoạch mới
```http
POST /api/content-plans
Body:
{
  "idea": "idea_id_here",
  "content": "Nội dung kế hoạch chi tiết...",
  "targetAudience": "Đối tượng người đọc",
  "keyPoints": ["Điểm 1", "Điểm 2", "Điểm 3"],
  "status": "draft" // optional: draft, review, approved, rejected
}
```

### Cập nhật kế hoạch
```http
PUT /api/content-plans/:id
Body:
{
  "content": "Nội dung đã cập nhật...",
  "targetAudience": "Đối tượng mới",
  "keyPoints": ["Điểm mới"],
  "status": "approved"
}
```

### Xóa kế hoạch
```http
DELETE /api/content-plans/:id
```

### Thống kê
```http
GET /api/content-plans/stats
Response:
{
  "success": true,
  "data": {
    "total": 10,
    "draft": 3,
    "review": 2,
    "approved": 4,
    "rejected": 1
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
    "content": "Kế hoạch nội dung chi tiết cho bài viết...",
    "targetAudience": "Người dùng từ 18-35 tuổi, quan tâm đến công nghệ",
    "keyPoints": [
      "Giới thiệu vấn đề",
      "Giải pháp",
      "Lợi ích",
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
    "content": "Nội dung đã được cập nhật..."
  }'
```

---

## 📊 Database Schema

```javascript
{
  _id: ObjectId,
  idea: ObjectId (ref: 'Idea'),
  user: ObjectId (ref: 'User'),
  content: String (required, max 5000),
  targetAudience: String (required, max 500),
  keyPoints: [String],
  status: String (enum: 'draft', 'review', 'approved', 'rejected'),
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🔗 Quan Hệ

- **ContentPlan** → **Idea** (Many-to-One)
  - Một kế hoạch thuộc về một ý tưởng
  - Một ý tưởng có thể có nhiều kế hoạch

- **ContentPlan** → **User** (Many-to-One)
  - Một kế hoạch thuộc về một người dùng
  - Một người dùng có thể có nhiều kế hoạch

---

## ✅ Đã Sẵn Sàng

Tất cả code đã được tạo và tích hợp. Bạn có thể:
1. ✅ Khởi động lại backend
2. ✅ Test các API endpoints
3. ✅ Sử dụng trong frontend

---

**Tạo bởi:** AI Assistant  
**Ngày:** 2025-12-01





