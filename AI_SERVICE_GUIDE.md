# 🤖 AI Service - Hướng Dẫn Sử Dụng

## 📋 Tổng Quan

AI Service cho phép bạn gọi nhiều AI providers khác nhau từ một interface thống nhất:
- ✅ **OpenAI** (GPT-3.5, GPT-4)
- ✅ **Google Gemini** (Gemini Pro, Flash)
- ✅ **Anthropic Claude** (Claude 3.5 Sonnet, Opus)
- ✅ **Deepseek** (Deepseek Chat)

### ✨ Tính Năng

- 🔄 **Retry Logic**: Tự động thử lại 3 lần khi gặp lỗi
- 🌡️ **Temperature Control**: Điều chỉnh độ sáng tạo (0-1)
- 📊 **Token Usage Tracking**: Theo dõi số tokens đã dùng
- ⏱️ **Performance Monitoring**: Đo thời gian response
- 🏥 **Health Check**: Kiểm tra trạng thái tất cả providers

---

## 🔧 Setup

### 1. Cài đặt Dependencies

```bash
cd backend
npm install @anthropic-ai/sdk
```

### 2. Cấu hình API Keys

Thêm vào file `backend/.env`:

```bash
# OpenAI
OPENAI_API_KEY=sk-...

# Google Gemini
GEMINI_API_KEY=AIzaSy...

# Anthropic Claude
ANTHROPIC_API_KEY=sk-ant-...

# Deepseek
DEEPSEEK_API_KEY=sk-...
```

**Lưu ý**: Bạn chỉ cần configure provider nào bạn muốn dùng.

### 3. Lấy API Keys

| Provider | URL |
|----------|-----|
| **OpenAI** | https://platform.openai.com/api-keys |
| **Gemini** | https://aistudio.google.com/apikey |
| **Anthropic** | https://console.anthropic.com/settings/keys |
| **Deepseek** | https://platform.deepseek.com/api_keys |

---

## 🚀 Sử Dụng

### A. Test Script

Chạy test script để kiểm tra:

```bash
cd backend
node test-ai-service.js
```

Output mẫu:
```
🚀 Testing AI Service
============================================================

📋 Available Providers:
[ 'gemini' ]

🧪 Testing GEMINI...
------------------------------------------------------------
🤖 Generating with gemini...
📝 Prompt: Viết 1 tweet về AI và công nghệ...
🌡️  Temperature: 0.7
✅ Generated in 2341ms

✅ Success!
📝 Generated Content:
   AI đang thay đổi cách chúng ta làm việc...

📊 Metadata:
   - Model: gemini-2.0-flash-exp
   - Duration: 2341ms
   - Tokens: 145
   - Length: 275 characters
```

### B. Sử Dụng Trong Code

#### 1. Import Service

```javascript
const aiService = require('./src/services/aiService');
```

#### 2. Generate Content

```javascript
const result = await aiService.generate({
  prompt: 'Viết một bài thơ về mùa xuân',
  provider: 'gemini',  // hoặc 'openai', 'anthropic', 'deepseek'
  temperature: 0.7,    // 0 = deterministic, 1 = creative
});

console.log(result.content);
console.log(`Tokens used: ${result.usage.totalTokens}`);
```

#### 3. Generate Tweet

```javascript
const { generateTweet } = require('./src/services/geminiService');

const tweet = await generateTweet(
  'AI đang thay đổi thế giới với machine learning',
  'casual',    // tone: formal/casual/funny/professional
  'gemini'     // provider
);

console.log(tweet.tweet);
console.log(`Length: ${tweet.length}/280`);
```

#### 4. Generate Multiple Variations

```javascript
const { generateTweetVariations } = require('./src/services/geminiService');

const variations = await generateTweetVariations(
  'AI đang thay đổi thế giới',
  'casual',
  3,        // số lượng variations
  'gemini'
);

variations.forEach((v, i) => {
  console.log(`\n${i + 1}. ${v.tweet}`);
});
```

### C. API Endpoints

#### 1. Kiểm tra Providers Available

```bash
curl http://localhost:5001/api/ai/providers
```

Response:
```json
{
  "success": true,
  "count": 1,
  "data": ["gemini"]
}
```

#### 2. Generate Custom Content

```bash
curl -X POST http://localhost:5001/api/ai/generate \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Viết 1 câu chuyện ngắn về robot",
    "provider": "gemini",
    "temperature": 0.8
  }'
```

#### 3. Generate Tweet

```bash
curl -X POST http://localhost:5001/api/ai/generate-tweet \
  -H "Content-Type: application/json" \
  -d '{
    "content": "AI đang thay đổi thế giới",
    "tone": "casual",
    "provider": "gemini"
  }'
```

Response:
```json
{
  "success": true,
  "data": {
    "tweet": "AI đang làm thay đổi thế giới từng ngày! 🤖✨...",
    "provider": "gemini",
    "model": "gemini-2.0-flash-exp",
    "tone": "casual",
    "length": 275,
    "usage": {
      "promptTokens": 50,
      "completionTokens": 95,
      "totalTokens": 145
    }
  }
}
```

#### 4. Generate Tweet Variations

```bash
curl -X POST http://localhost:5001/api/ai/generate-tweet-variations \
  -H "Content-Type: application/json" \
  -d '{
    "content": "AI đang thay đổi thế giới",
    "tone": "funny",
    "count": 3,
    "provider": "gemini"
  }'
```

#### 5. Health Check

```bash
curl http://localhost:5001/api/ai/health
```

Response:
```json
{
  "success": true,
  "healthy": 1,
  "total": 1,
  "data": {
    "gemini": {
      "status": "OK",
      "response": "Hello"
    }
  }
}
```

---

## 🎯 Tham Số

### Provider

| Provider | Models | Đặc điểm |
|----------|--------|----------|
| `openai` | gpt-3.5-turbo, gpt-4 | Nhanh, chất lượng tốt |
| `gemini` | gemini-2.0-flash-exp | Miễn phí, rất nhanh |
| `anthropic` | claude-3-5-sonnet | Thông minh nhất |
| `deepseek` | deepseek-chat | Giá rẻ, hỗ trợ code tốt |

### Temperature

- **0.0 - 0.3**: Deterministic, consistent
- **0.4 - 0.7**: Balanced (recommended)
- **0.8 - 1.0**: Creative, random

### Tone (cho tweets)

- `formal`: Chuyên nghiệp, trang trọng
- `casual`: Thân thiện, gần gũi ⭐ (default)
- `funny`: Hài hước, vui vẻ
- `professional`: Nghiêm túc, có giá trị

---

## ⚠️ Error Handling

Service tự động xử lý lỗi với retry logic:

```javascript
try {
  const result = await aiService.generate({
    prompt: 'Hello',
    provider: 'gemini'
  });
} catch (error) {
  if (error.message.includes('API key not configured')) {
    console.log('Chưa có API key');
  } else if (error.message.includes('quota exceeded')) {
    console.log('Hết quota, thử provider khác');
  } else {
    console.log('Lỗi khác:', error.message);
  }
}
```

---

## 💰 Chi Phí

| Provider | Pricing | Free Tier |
|----------|---------|-----------|
| OpenAI | $0.002/1K tokens | $5 credit |
| Gemini | Miễn phí | 60 requests/min |
| Anthropic | $0.003/1K tokens | None |
| Deepseek | $0.0001/1K tokens | $5 credit |

**Gợi ý**: Dùng Gemini cho development, OpenAI/Claude cho production.

---

## 📝 Examples

### Example 1: Content Idea to Tweet

```javascript
const idea = "Cách sử dụng AI để tạo nội dung";

const tweet = await generateTweet(idea, 'casual', 'gemini');
console.log(tweet.tweet);
// Output: "AI giúp tạo nội dung nhanh hơn bao giờ hết! 🚀..."
```

### Example 2: Compare Different Providers

```javascript
const providers = ['gemini', 'openai', 'anthropic'];
const prompt = 'Viết 1 câu về AI';

for (const provider of providers) {
  try {
    const result = await aiService.generate({ prompt, provider });
    console.log(`${provider}: ${result.content}`);
  } catch (error) {
    console.log(`${provider}: ${error.message}`);
  }
}
```

### Example 3: Temperature Comparison

```javascript
const temps = [0.1, 0.5, 0.9];
const prompt = 'Viết về AI';

for (const temp of temps) {
  const result = await aiService.generate({
    prompt,
    provider: 'gemini',
    temperature: temp
  });
  console.log(`Temp ${temp}: ${result.content}`);
}
```

---

## 🐛 Troubleshooting

### Lỗi: "API key not configured"
➡️ Kiểm tra file `.env` có API key chưa

### Lỗi: "quota exceeded"
➡️ Hết free tier, thử provider khác hoặc top-up

### Lỗi: "Failed after 3 attempts"
➡️ Kiểm tra network, API key, hoặc status page của provider

### Rate Limit
➡️ Service tự động retry với exponential backoff

---

## 🔗 Links

- [OpenAI Docs](https://platform.openai.com/docs)
- [Gemini Docs](https://ai.google.dev/docs)
- [Anthropic Docs](https://docs.anthropic.com)
- [Deepseek Docs](https://platform.deepseek.com/docs)

---

## 🎉 Kết Luận

Bây giờ bạn đã có một AI service mạnh mẽ với:
✅ Multi-provider support
✅ Retry logic
✅ Error handling
✅ Performance monitoring

**Happy coding!** 🚀









