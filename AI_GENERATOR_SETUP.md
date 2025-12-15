# 🤖 AI Twitter Generator - Setup Guide

## Tổng quan
Tính năng AI Twitter Generator cho phép bạn tự động tạo nội dung Twitter chuyên nghiệp từ các ý tưởng đã lưu, sử dụng Google Gemini AI.

## 📋 Tính năng

✅ **Chọn ý tưởng** - Chọn từ danh sách ý tưởng có sẵn
✅ **4 phong cách tone** - Formal, Casual, Funny, Professional
✅ **Tự động tạo tweet** - AI tạo tweet tối đa 280 ký tự
✅ **Preview Twitter-style** - Xem trước tweet với giao diện giống Twitter
✅ **Character counter** - Đếm ký tự realtime với cảnh báo nếu quá 280
✅ **Copy to clipboard** - Sao chép tweet một click
✅ **Lưu vào database** - Lưu lịch sử tweets đã tạo
✅ **Regenerate** - Tạo lại tweet nếu không hài lòng

## 🚀 Cách sử dụng

### Bước 1: Lấy Gemini API Key (MIỄN PHÍ)

1. Truy cập: https://makersuite.google.com/app/apikey
2. Đăng nhập bằng Google Account
3. Click "Create API Key"
4. Copy API key (dạng: `AIzaSy...`)

### Bước 2: Cấu hình Backend

Mở file `backend/.env` và thêm API key:

```bash
# Gemini AI Configuration
GEMINI_API_KEY=AIzaSyYOUR_ACTUAL_API_KEY_HERE
```

**Lưu ý:** Thay `AIzaSyYOUR_ACTUAL_API_KEY_HERE` bằng API key thật của bạn!

### Bước 3: Restart Backend

```bash
cd /Users/baquangnguyen/Cursor/AI_new_test
./stop-all.sh
./start-all.sh
```

### Bước 4: Sử dụng

1. Mở app: http://localhost:3000
2. Click nút **"AI Generator"** ở header
3. Chọn một ý tưởng từ dropdown
4. Chọn phong cách (tone)
5. Click **"Tạo Tweet"**
6. Đợi 2-5 giây
7. Tweet sẽ hiển thị, bạn có thể:
   - **Copy** - Sao chép tweet
   - **Lưu** - Lưu vào ý tưởng
   - **Tạo lại** - Generate tweet mới

## 📊 API Endpoints

### Generate Tweet
```bash
POST /api/ideas/:id/generate-tweet
Content-Type: application/json

{
  "tone": "casual"  # formal | casual | funny | professional
}

Response:
{
  "success": true,
  "data": {
    "tweet": "...",
    "tone": "casual",
    "characterCount": 156
  }
}
```

### Save Tweet
```bash
POST /api/ideas/:id/save-tweet
Content-Type: application/json

{
  "tweet": "...",
  "tone": "casual"
}

Response:
{
  "success": true,
  "message": "Đã lưu tweet thành công",
  "data": { /* updated idea */ }
}
```

## 🎨 Screenshots

### 1. Trang AI Generator
- Dropdown chọn ý tưởng
- Radio buttons chọn tone
- Preview nội dung ý tưởng

### 2. Generated Tweet
- Twitter-style preview card
- Character counter (X/280)
- 3 action buttons: Copy, Save, Regenerate

## ⚙️ Cấu hình nâng cao

### Thay đổi model AI

Mở `backend/src/services/geminiService.js`:

```javascript
// Thay đổi model
const model = genAI.getGenerativeModel({ 
  model: 'gemini-pro'  // hoặc 'gemini-pro-vision'
});
```

### Tùy chỉnh prompt

Chỉnh sửa prompt trong `geminiService.js` để thay đổi cách AI tạo tweet:

```javascript
const prompt = `Bạn là một chuyên gia viết nội dung Twitter...`;
```

## 🔍 Troubleshooting

### Lỗi: "Gemini API key không hợp lệ"
- Kiểm tra API key trong `.env` có đúng không
- Đảm bảo không có dấu cách thừa
- Restart backend sau khi thay đổi `.env`

### Lỗi: "Đã hết quota API"
- Gemini miễn phí có giới hạn 60 requests/phút
- Đợi 1 phút rồi thử lại
- Hoặc nâng cấp lên Gemini Pro

### Tweet bị cắt ở 280 ký tự
- Đây là tính năng chống quá ký tự
- AI được hướng dẫn tạo tweet < 280 chars
- Nếu vượt quá, tự động thêm "..."

### Không thấy nút AI Generator
- Clear cache browser (Ctrl+Shift+R)
- Kiểm tra console có lỗi không
- Đảm bảo frontend đã restart

## 📝 Giới hạn & Lưu ý

- **Rate limit:** 60 requests/phút (free tier)
- **Quota:** ~60 requests/ngày (có thể thay đổi)
- **Tweet length:** Tối đa 280 ký tự
- **Language:** Hỗ trợ tiếng Việt và tiếng Anh
- **Response time:** 2-5 giây/request

## 🆓 Chi phí

- **Gemini API (Free tier):** MIỄN PHÍ
  - 60 requests/phút
  - Đủ cho usage cá nhân
  
- **Nâng cấp Pro:**
  - Không giới hạn requests
  - Response nhanh hơn
  - Chi phí: ~$0.001/request

## 📚 Tài liệu thêm

- [Gemini API Docs](https://ai.google.dev/docs)
- [Get API Key](https://makersuite.google.com/app/apikey)
- [Pricing](https://ai.google.dev/pricing)

## 🎉 Kết luận

Tính năng AI Twitter Generator đã sẵn sàng sử dụng! Chỉ cần:
1. ✅ Lấy Gemini API key (miễn phí)
2. ✅ Thêm vào `.env`
3. ✅ Restart backend
4. ✅ Enjoy! 🚀

Happy tweeting! 🐦✨










