# 🤖 AI Generate Content Plan - Hướng Dẫn

## Tổng Quan

Tính năng này cho phép AI tự động tạo một bản kế hoạch nội dung chi tiết từ một ý tưởng đã có trong database. AI sẽ phân tích ý tưởng và tạo ra:
- Nội dung kế hoạch chi tiết
- Đối tượng người đọc phù hợp
- Các điểm chính cần triển khai

## 📁 Các Files Liên Quan

### Backend
- **Service**: `backend/src/services/contentPlanService.js`
- **Controller**: `backend/src/controllers/contentPlanController.js` (method `generateContentPlanFromIdea`)
- **Route**: `backend/src/routes/contentPlanRoutes.js` (route `/generate`)

### Frontend
- **API Service**: `frontend/src/services/api.js` (method `contentPlanAPI.generateFromIdea`)

## 🔗 API Endpoint

### POST `/api/content-plans/generate`

Tạo kế hoạch nội dung từ ý tưởng bằng AI.

#### Request Body

```json
{
  "ideaId": "string (required)",
  "provider": "string (optional, default: 'gemini')",
  "targetAudience": "string (optional)"
}
```

**Parameters:**
- `ideaId` (required): ID của ý tưởng cần tạo kế hoạch
- `provider` (optional): AI provider (`gemini`, `openai`, `deepseek`, `anthropic`). Mặc định: `gemini`
- `targetAudience` (optional): Đối tượng người đọc cụ thể. Nếu không cung cấp, AI sẽ tự đề xuất

#### Response

```json
{
  "success": true,
  "message": "Tạo kế hoạch nội dung thành công bằng AI",
  "data": {
    "_id": "plan_id",
    "idea": {
      "_id": "idea_id",
      "title": "Tiêu đề ý tưởng",
      "description": "Mô tả ý tưởng"
    },
    "user": {
      "_id": "user_id",
      "name": "Tên người dùng",
      "email": "email@example.com"
    },
    "content": "Nội dung kế hoạch chi tiết...",
    "targetAudience": "Đối tượng người đọc...",
    "keyPoints": [
      "Điểm chính 1",
      "Điểm chính 2",
      "Điểm chính 3"
    ],
    "status": "draft",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "metadata": {
    "provider": "gemini",
    "model": "gemini-2.0-flash-exp",
    "generatedAt": "2024-01-01T00:00:00.000Z",
    "duration": 1234,
    "usage": {
      "promptTokens": 500,
      "completionTokens": 1000,
      "totalTokens": 1500
    }
  }
}
```

## 💻 Cách Sử Dụng

### 1. Sử Dụng Backend (Node.js)

```javascript
const axios = require('axios');

async function generateContentPlan(ideaId) {
  try {
    const response = await axios.post(
      'http://localhost:5001/api/content-plans/generate',
      {
        ideaId: ideaId,
        provider: 'gemini',
        targetAudience: 'Người dùng từ 25-45 tuổi, quan tâm công nghệ'
      }
    );

    console.log('Kế hoạch đã tạo:', response.data.data);
    return response.data.data;
  } catch (error) {
    console.error('Lỗi:', error.response?.data || error.message);
  }
}

// Sử dụng
generateContentPlan('your_idea_id_here');
```

### 2. Sử Dụng Frontend (React)

```javascript
import { contentPlanAPI } from '../services/api';

async function handleGeneratePlan(ideaId) {
  try {
    setLoading(true);
    
    const response = await contentPlanAPI.generateFromIdea(ideaId, {
      provider: 'gemini',
      targetAudience: 'Marketers từ 25-45 tuổi'
    });

    if (response.success) {
      console.log('Kế hoạch đã tạo:', response.data);
      // Redirect hoặc refresh danh sách
      window.location.href = `/content-plans/${response.data._id}`;
    }
  } catch (error) {
    console.error('Lỗi:', error.message);
    alert('Không thể tạo kế hoạch: ' + error.message);
  } finally {
    setLoading(false);
  }
}
```

### 3. Ví Dụ Hoàn Chỉnh

Xem file `examples/generate-content-plan-example.js` để biết thêm các ví dụ chi tiết.

## 🔧 Các AI Providers Hỗ Trợ

### Gemini (Mặc định)
- Provider: `gemini`
- Model: `gemini-2.0-flash-exp`
- Ưu điểm: Nhanh, chất lượng tốt, miễn phí với giới hạn

### OpenAI
- Provider: `openai`
- Model: `gpt-3.5-turbo` (mặc định)
- Cần API key: `OPENAI_API_KEY`

### Deepseek
- Provider: `deepseek`
- Model: `deepseek-chat`
- Cần API key: `DEEPSEEK_API_KEY`

### Anthropic (Claude)
- Provider: `anthropic` hoặc `claude`
- Model: `claude-3-5-sonnet-20241022`
- Cần API key: `ANTHROPIC_API_KEY`

## 📝 Quy Trình Hoạt Động

1. **Nhận Request**: API nhận `ideaId` và các options
2. **Lấy Idea**: Tìm kiếm idea trong database
3. **Kiểm Tra Quyền**: Xác minh user có quyền tạo kế hoạch cho idea này
4. **Gọi AI Service**: Gửi prompt đến AI để generate kế hoạch
5. **Parse Response**: Phân tích và validate response từ AI
6. **Lưu Database**: Lưu kế hoạch đã tạo vào database
7. **Trả Về Kết Quả**: Trả về kế hoạch đã tạo cùng metadata

## 🎯 Prompt Template

AI sẽ nhận được prompt với cấu trúc:

```
Bạn là một chuyên gia lập kế hoạch nội dung chuyên nghiệp. 
Hãy tạo một bản kế hoạch nội dung chi tiết dựa trên ý tưởng được cung cấp.

Ý TƯỞNG:
- Tiêu đề: [idea.title]
- Mô tả: [idea.description]
- Nội dung: [idea.content]

YÊU CẦU:
1. Tạo một kế hoạch nội dung chi tiết, có cấu trúc rõ ràng
2. Xác định đối tượng người đọc phù hợp
3. Liệt kê các điểm chính cần triển khai
4. Viết bằng tiếng Việt, chuyên nghiệp
5. Kế hoạch phải thực tế và có thể triển khai được

OUTPUT FORMAT - JSON:
{
  "content": "...",
  "targetAudience": "...",
  "keyPoints": [...]
}
```

## ⚙️ Environment Variables

Đảm bảo bạn đã cấu hình các API keys trong `.env`:

```env
# Gemini (Mặc định, khuyến nghị)
GEMINI_API_KEY=your_gemini_api_key

# OpenAI (Tùy chọn)
OPENAI_API_KEY=your_openai_api_key

# Deepseek (Tùy chọn)
DEEPSEEK_API_KEY=your_deepseek_api_key

# Anthropic (Tùy chọn)
ANTHROPIC_API_KEY=your_anthropic_api_key
```

## 🐛 Xử Lý Lỗi

### Lỗi Thường Gặp

1. **Idea không tồn tại**
   ```json
   {
     "success": false,
     "message": "Không tìm thấy ý tưởng"
   }
   ```

2. **Không có quyền**
   ```json
   {
     "success": false,
     "message": "Bạn không có quyền tạo kế hoạch cho ý tưởng này"
   }
   ```

3. **AI Service lỗi**
   - Kiểm tra API key đã cấu hình đúng chưa
   - Kiểm tra internet connection
   - Thử lại với provider khác

4. **Parse JSON lỗi**
   - Service sẽ tự động fallback về format đơn giản
   - Kế hoạch vẫn được tạo nhưng có thể thiếu một số thông tin

## 📊 Metadata Trả Về

Mỗi response sẽ bao gồm metadata về quá trình generation:

```javascript
metadata: {
  provider: "gemini",           // Provider đã sử dụng
  model: "gemini-2.0-flash-exp", // Model cụ thể
  generatedAt: Date,            // Thời gian tạo
  duration: 1234,               // Thời gian xử lý (ms)
  usage: {                      // Token usage
    promptTokens: 500,
    completionTokens: 1000,
    totalTokens: 1500
  }
}
```

## ✅ Best Practices

1. **Chọn Provider Phù Hợp**
   - Gemini: Nhanh, miễn phí, chất lượng tốt
   - OpenAI: Chất lượng cao, nhưng tốn phí
   - Deepseek: Giá rẻ, chất lượng ổn

2. **Cung Cấp Target Audience**
   - Giúp AI tạo kế hoạch phù hợp hơn
   - Kết quả sẽ chính xác và chi tiết hơn

3. **Xử Lý Loading State**
   - AI generation có thể mất 5-15 giây
   - Hiển thị loading indicator cho user

4. **Error Handling**
   - Luôn catch errors và hiển thị thông báo rõ ràng
   - Cho phép user thử lại nếu thất bại

## 🔄 Workflow Đề Xuất

1. User chọn một idea từ danh sách
2. Click button "Tạo Kế Hoạch bằng AI"
3. Hiển thị loading spinner
4. Gọi API `/api/content-plans/generate`
5. Khi thành công:
   - Redirect đến trang xem kế hoạch
   - Hoặc refresh danh sách kế hoạch
6. Khi lỗi:
   - Hiển thị error message
   - Cho phép thử lại

## 📚 Tài Liệu Tham Khảo

- Xem `examples/generate-content-plan-example.js` để biết thêm ví dụ
- Xem `CONTENT_PLAN_MODEL.md` để hiểu cấu trúc model
- Xem `backend/src/services/contentPlanService.js` để hiểu logic chi tiết




