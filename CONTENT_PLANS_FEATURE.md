# Content Plans Feature - Tài liệu

## Tổng quan

Feature **Content Plans** (Kế hoạch Nội dung) cho phép người dùng tạo và quản lý kế hoạch nội dung cho từng ý tưởng.

## Cấu trúc Database

### Model: ContentPlan

```javascript
{
  _id: ObjectId,
  idea: ObjectId (ref: Idea) - Bắt buộc,
  user: ObjectId (ref: User) - Bắt buộc,
  content: String - Nội dung kế hoạch (max 5000 ký tự),
  targetAudience: String - Đối tượng người đọc (max 500 ký tự),
  keyPoints: [String] - Các điểm chính,
  status: String - Trạng thái (draft, review, approved, rejected),
  createdAt: Date - Tự động,
  updatedAt: Date - Tự động
}
```

## API Endpoints

### 1. GET /api/content-plans/stats
Lấy thống kê kế hoạch nội dung của user.

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 10,
    "draft": 5,
    "review": 2,
    "approved": 3,
    "rejected": 0
  }
}
```

### 2. GET /api/content-plans
Lấy danh sách tất cả kế hoạch nội dung.

**Query Parameters:**
- `ideaId`: Filter theo idea
- `status`: Filter theo trạng thái (draft, review, approved, rejected)
- `search`: Tìm kiếm trong content và targetAudience
- `page`: Số trang (default: 1)
- `limit`: Số item mỗi trang (default: 10)

**Response:**
```json
{
  "success": true,
  "count": 5,
  "total": 10,
  "page": 1,
  "pages": 2,
  "data": [...]
}
```

### 3. GET /api/content-plans/:id
Lấy một kế hoạch nội dung theo ID.

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "idea": { "_id": "...", "title": "...", "description": "..." },
    "user": { "_id": "...", "name": "...", "email": "..." },
    "content": "...",
    "targetAudience": "...",
    "keyPoints": ["..."],
    "status": "draft",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

### 4. GET /api/content-plans/idea/:ideaId
Lấy tất cả kế hoạch nội dung của một ý tưởng.

**Response:**
```json
{
  "success": true,
  "count": 3,
  "data": [...]
}
```

### 5. POST /api/content-plans
Tạo kế hoạch nội dung mới.

**Request Body:**
```json
{
  "idea": "idea_id",
  "content": "Nội dung kế hoạch...",
  "targetAudience": "Đối tượng người đọc...",
  "keyPoints": ["Điểm 1", "Điểm 2"],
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

### 6. PUT /api/content-plans/:id
Cập nhật kế hoạch nội dung.

**Request Body:** (tất cả đều optional)
```json
{
  "content": "...",
  "targetAudience": "...",
  "keyPoints": ["..."],
  "status": "...",
  "idea": "..." (nếu muốn đổi idea)
}
```

### 7. DELETE /api/content-plans/:id
Xóa kế hoạch nội dung.

**Response:**
```json
{
  "success": true,
  "message": "Xóa kế hoạch nội dung thành công",
  "data": {}
}
```

## Frontend Component

### Page: ContentPlans.jsx

**Location:** `frontend/src/pages/ContentPlans.jsx`

**Features:**
- Hiển thị danh sách kế hoạch nội dung dạng card
- Stats cards: Tổng cộng, Nháp, Đang xem xét, Đã duyệt, Từ chối
- Filter theo trạng thái
- Search kế hoạch
- Create/Edit/Delete kế hoạch qua modal form
- Quản lý key points (thêm/xóa)

**Navigation:**
- Đã thêm vào sidebar với icon FileText
- Page ID: `content-plans`

**API Service:**
- Location: `frontend/src/services/api.js`
- Export: `contentPlanAPI`

## Cách sử dụng

### 1. Tạo kế hoạch mới

1. Click "Tạo Kế Hoạch" button
2. Chọn ý tưởng từ dropdown
3. Nhập đối tượng người đọc
4. Nhập nội dung kế hoạch
5. Thêm các điểm chính (optional)
6. Chọn trạng thái
7. Click "Tạo mới"

### 2. Chỉnh sửa kế hoạch

1. Click icon Edit trên card kế hoạch
2. Sửa thông tin cần thiết
3. Click "Cập nhật"

### 3. Xóa kế hoạch

1. Click icon Delete trên card kế hoạch
2. Xác nhận xóa

### 4. Filter và Search

- Sử dụng dropdown filter để lọc theo trạng thái
- Sử dụng search box để tìm kiếm trong nội dung và đối tượng

## Testing

### Test API với curl:

```bash
# Stats
curl http://localhost:5001/api/content-plans/stats

# List
curl http://localhost:5001/api/content-plans

# Create (cần có idea_id hợp lệ)
curl -X POST http://localhost:5001/api/content-plans \
  -H "Content-Type: application/json" \
  -d '{
    "idea": "idea_id_here",
    "content": "Test content",
    "targetAudience": "Test audience",
    "keyPoints": ["Point 1"],
    "status": "draft"
  }'
```

### Test Frontend:

1. Khởi động backend: `cd backend && npm start`
2. Khởi động frontend: `cd frontend && npm run dev`
3. Mở browser: http://localhost:5173
4. Click "Content Plans" trong sidebar
5. Test các chức năng CRUD

## Files đã tạo/sửa

### Backend:
- ✅ `backend/src/models/ContentPlan.js`
- ✅ `backend/src/controllers/contentPlanController.js`
- ✅ `backend/src/routes/contentPlanRoutes.js`
- ✅ `backend/src/middleware/validators.js` (thêm validation)
- ✅ `backend/src/config/mock-db.js` (thêm ContentPlan support)
- ✅ `backend/src/server.js` (đăng ký routes)

### Frontend:
- ✅ `frontend/src/pages/ContentPlans.jsx`
- ✅ `frontend/src/services/api.js` (thêm contentPlanAPI)
- ✅ `frontend/src/components/ContentGeniusSidebar.jsx` (thêm nav item)
- ✅ `frontend/src/App.jsx` (thêm route)

## Notes

- Tất cả endpoints đều yêu cầu authentication (sử dụng mockAuth hiện tại)
- Chỉ user sở hữu mới có thể xem/sửa/xóa kế hoạch của mình
- Kế hoạch tự động liên kết với user hiện tại khi tạo
- Idea phải tồn tại và thuộc về user để tạo kế hoạch

## Next Steps

- [ ] Thêm export/import kế hoạch
- [ ] Thêm template kế hoạch
- [ ] Thêm collaboration (chia sẻ kế hoạch)
- [ ] Thêm version history
- [ ] Thêm comments/review system





