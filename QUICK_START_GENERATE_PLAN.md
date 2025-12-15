# 🚀 Quick Start: Tạo Kế Hoạch Nội Dung Từ Ý Tưởng Bằng AI

## Mục Đích

Tự động tạo một bản kế hoạch nội dung chi tiết từ một ý tưởng đã có trong database bằng AI.

## Cách Sử Dụng Nhanh

### 1. Backend (Node.js/Express)

```javascript
const axios = require('axios');

// Tạo kế hoạch từ idea ID
async function createPlanFromIdea(ideaId) {
  const response = await axios.post(
    'http://localhost:5001/api/content-plans/generate',
    {
      ideaId: ideaId,                    // ID của ý tưởng
      provider: 'gemini',                // AI provider (optional)
      targetAudience: 'Marketers từ 25-45 tuổi'  // (optional)
    }
  );
  
  return response.data.data; // Kế hoạch đã tạo
}
```

### 2. Frontend (React)

```javascript
import { contentPlanAPI } from '../services/api';

async function generatePlan(ideaId) {
  try {
    const response = await contentPlanAPI.generateFromIdea(ideaId, {
      provider: 'gemini',
      targetAudience: 'Người dùng quan tâm công nghệ'
    });
    
    if (response.success) {
      console.log('Kế hoạch đã tạo:', response.data);
      // Redirect hoặc refresh
    }
  } catch (error) {
    console.error('Lỗi:', error.message);
  }
}
```

## API Endpoint

```
POST /api/content-plans/generate
```

**Request Body:**
```json
{
  "ideaId": "idea_id_here",
  "provider": "gemini",
  "targetAudience": "Đối tượng cụ thể (optional)"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Tạo kế hoạch nội dung thành công bằng AI",
  "data": {
    "_id": "plan_id",
    "idea": { ... },
    "content": "Nội dung kế hoạch chi tiết...",
    "targetAudience": "Đối tượng người đọc...",
    "keyPoints": ["Điểm 1", "Điểm 2", ...],
    "status": "draft"
  }
}
```

## Quy Trình Hoạt Động

1. ✅ Lấy ý tưởng từ database theo `ideaId`
2. ✅ Kiểm tra quyền của user
3. ✅ Gửi prompt đến AI để generate kế hoạch
4. ✅ Parse và validate response từ AI
5. ✅ Lưu kế hoạch vào database
6. ✅ Trả về kế hoạch đã tạo

## Ví Dụ Hoàn Chỉnh

Xem file `examples/generate-content-plan-example.js` để biết thêm các ví dụ chi tiết.

## Tài Liệu Chi Tiết

Xem file `AI_GENERATE_CONTENT_PLAN.md` để biết thêm thông tin chi tiết.




