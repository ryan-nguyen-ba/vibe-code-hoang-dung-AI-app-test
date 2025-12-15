# 📋 ContentPlan Model - Tài Liệu

## Giới Thiệu

Model `ContentPlan` đã được tạo để lưu trữ các bản kế hoạch nội dung. Mỗi kế hoạch sẽ liên kết với một ý tưởng (Idea) đã có trong hệ thống.

## 📁 Vị Trí File

```
backend/src/models/ContentPlan.js
```

## 🗄️ Cấu Trúc Bảng (Schema)

### Các Trường Dữ Liệu

| Trường | Kiểu Dữ Liệu | Mô Tả | Bắt Buộc |
|--------|--------------|-------|----------|
| **`_id`** | ObjectId | ID tự động tạo (MongoDB) | ✅ Tự động |
| **`idea`** | ObjectId (Ref: Idea) | ID của ý tưởng liên kết | ✅ Bắt buộc |
| **`user`** | ObjectId (Ref: User) | ID người dùng tạo kế hoạch | ✅ Bắt buộc |
| **`content`** | String | Nội dung kế hoạch chi tiết | ✅ Bắt buộc (max 5000 ký tự) |
| **`targetAudience`** | String | Đối tượng người đọc | ✅ Bắt buộc (max 500 ký tự) |
| **`keyPoints`** | Array[String] | Các điểm chính của kế hoạch | ❌ Tùy chọn (mặc định: []) |
| **`status`** | String | Trạng thái kế hoạch | ❌ Tùy chọn (mặc định: 'draft') |
| **`createdAt`** | Date | Ngày tạo (tự động) | ✅ Tự động |
| **`updatedAt`** | Date | Ngày cập nhật (tự động) | ✅ Tự động |

### Giá Trị Status Hợp Lệ

- `draft`: Nháp
- `review`: Đang xem xét
- `approved`: Đã duyệt
- `rejected`: Từ chối

## 💻 Code Mẫu

### 1. Tạo Kế Hoạch Mới

```javascript
const ContentPlan = require('./models/ContentPlan');

// Tạo kế hoạch mới
const newPlan = await ContentPlan.create({
  idea: 'idea_id_here',           // ID của ý tưởng
  user: 'user_id_here',           // ID người dùng
  content: 'Nội dung kế hoạch chi tiết...',
  targetAudience: 'Người dùng từ 18-35 tuổi, quan tâm công nghệ',
  keyPoints: [
    'Điểm chính 1',
    'Điểm chính 2',
    'Điểm chính 3'
  ],
  status: 'draft'  // Mặc định là 'draft'
});

console.log('Kế hoạch đã tạo:', newPlan);
```

### 2. Lấy Tất Cả Kế Hoạch

```javascript
// Lấy tất cả kế hoạch với thông tin idea và user
const plans = await ContentPlan.find()
  .populate('idea', 'title description')  // Lấy thông tin idea
  .populate('user', 'name email')         // Lấy thông tin user
  .sort({ createdAt: -1 });              // Sắp xếp mới nhất trước

console.log('Danh sách kế hoạch:', plans);
```

### 3. Tìm Kế Hoạch Theo Idea ID

```javascript
// Tìm tất cả kế hoạch của một ý tưởng
const plans = await ContentPlan.find({ idea: 'idea_id_here' })
  .populate('idea')
  .populate('user');

console.log('Kế hoạch của ý tưởng:', plans);
```

### 4. Cập Nhật Kế Hoạch

```javascript
const plan = await ContentPlan.findByIdAndUpdate(
  'plan_id_here',
  {
    content: 'Nội dung đã cập nhật...',
    status: 'approved',
    keyPoints: ['Điểm 1', 'Điểm 2', 'Điểm 3 mới']
  },
  { new: true, runValidators: true }  // Trả về bản mới và chạy validation
);

console.log('Kế hoạch đã cập nhật:', plan);
```

### 5. Xóa Kế Hoạch

```javascript
await ContentPlan.findByIdAndDelete('plan_id_here');
console.log('Kế hoạch đã xóa thành công');
```

### 6. Tìm Kiếm Kế Hoạch

```javascript
// Tìm kiếm theo trạng thái
const draftPlans = await ContentPlan.find({ status: 'draft' });

// Tìm kiếm theo user
const userPlans = await ContentPlan.find({ user: 'user_id_here' });

// Tìm kiếm theo nhiều điều kiện
const plans = await ContentPlan.find({
  status: 'approved',
  user: 'user_id_here'
}).populate('idea');
```

## 🔗 Quan Hệ với Các Model Khác

### Quan Hệ với Idea Model

```javascript
// Lấy kế hoạch cùng với thông tin idea đầy đủ
const plan = await ContentPlan.findById('plan_id')
  .populate({
    path: 'idea',
    select: 'title description content status'
  });
```

### Quan Hệ với User Model

```javascript
// Lấy kế hoạch cùng với thông tin người tạo
const plan = await ContentPlan.findById('plan_id')
  .populate({
    path: 'user',
    select: 'name email'
  });
```

## 📊 Indexes (Chỉ Mục)

Model đã được tối ưu với các indexes sau:

- `{ idea: 1, user: 1 }`: Tìm kiếm nhanh theo idea và user
- `{ status: 1 }`: Tìm kiếm nhanh theo trạng thái
- `{ createdAt: -1 }`: Sắp xếp nhanh theo ngày tạo
- `{ content: 'text', targetAudience: 'text' }`: Tìm kiếm full-text

## 🎯 Validation Rules

- **idea**: Phải là ObjectId hợp lệ và tồn tại trong bảng Ideas
- **content**: 
  - Bắt buộc
  - Tối đa 5000 ký tự
- **targetAudience**: 
  - Bắt buộc
  - Tối đa 500 ký tự
- **keyPoints**: 
  - Mảng các chuỗi
  - Mỗi điểm không được để trống
- **status**: 
  - Phải là một trong: 'draft', 'review', 'approved', 'rejected'

## 🚀 API Endpoints

Model này được sử dụng qua các API endpoints sau:

- `GET /api/content-plans` - Lấy tất cả kế hoạch
- `GET /api/content-plans/:id` - Lấy một kế hoạch
- `POST /api/content-plans` - Tạo kế hoạch mới
- `PUT /api/content-plans/:id` - Cập nhật kế hoạch
- `DELETE /api/content-plans/:id` - Xóa kế hoạch
- `GET /api/content-plans/idea/:ideaId` - Lấy kế hoạch theo idea ID

## 📝 Ví Dụ Hoàn Chỉnh

```javascript
const ContentPlan = require('./models/ContentPlan');
const Idea = require('./models/Idea');

// 1. Kiểm tra idea tồn tại
const idea = await Idea.findById('idea_id_here');
if (!idea) {
  throw new Error('Ý tưởng không tồn tại');
}

// 2. Tạo kế hoạch mới
const contentPlan = await ContentPlan.create({
  idea: idea._id,
  user: 'user_id_here',
  content: `
    Kế hoạch nội dung cho bài viết về AI trong Marketing:
    
    1. Phần mở đầu: Giới thiệu về AI và vai trò trong marketing hiện đại
    2. Phần thân bài: Các công cụ AI phổ biến và cách sử dụng
    3. Phần kết luận: Tương lai của AI trong marketing
  `,
  targetAudience: 'Marketers từ 25-45 tuổi, quan tâm công nghệ và marketing số',
  keyPoints: [
    'AI đang thay đổi cách làm marketing',
    'Các công cụ AI giúp tự động hóa quy trình',
    'Cần hiểu và áp dụng AI để cạnh tranh'
  ],
  status: 'draft'
});

// 3. Lấy kế hoạch với đầy đủ thông tin
const fullPlan = await ContentPlan.findById(contentPlan._id)
  .populate('idea', 'title description')
  .populate('user', 'name email');

console.log('Kế hoạch đã tạo:', fullPlan);
```

## ✅ Kết Luận

Model `ContentPlan` đã hoàn chỉnh và sẵn sàng sử dụng với:
- ✅ Đầy đủ các trường theo yêu cầu
- ✅ Validation chặt chẽ
- ✅ Indexes để tối ưu hiệu suất
- ✅ Hỗ trợ Mock DB cho development
- ✅ API endpoints đầy đủ
- ✅ Frontend page để quản lý kế hoạch

Bạn có thể bắt đầu sử dụng ngay!




