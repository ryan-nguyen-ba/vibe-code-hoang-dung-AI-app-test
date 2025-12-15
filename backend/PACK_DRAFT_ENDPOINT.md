# POST /api/packs/draft - Endpoint Documentation

## Tổng quan

Endpoint này tạo draft content pack từ Content Brief với streaming support qua Server-Sent Events (SSE). Nội dung được generate bằng LLM và stream về client từng phần.

## Endpoint

```
POST /api/packs/draft
```

## Request Body

```json
{
  "pack_id": "string (optional)",
  "brief_id": "string (required)",
  "audience": "string (optional)",
  "provider": "gemini | openai (optional, default: gemini)"
}
```

### Parameters

- **pack_id** (optional): ID của pack nếu muốn tiếp tục từ pack đã có
- **brief_id** (required): ID của ContentBrief để lấy thông tin
- **audience** (optional): Đối tượng người đọc override
- **provider** (optional): AI provider (`gemini`, `openai`), mặc định `gemini`

## Response Format

Response là Server-Sent Events (SSE) stream với các event types:

### 1. `connected`
Ngay khi kết nối thành công:
```json
{
  "message": "Connected to stream"
}
```

### 2. `pack_created` hoặc `pack_found`
Pack được tạo mới hoặc tìm thấy:
```json
{
  "pack_id": "uuid-string"
}
```

### 3. `generation_started`
Bắt đầu generate content:
```json
{
  "message": "Starting content generation...",
  "brief_title": "Title of the brief"
}
```

### 4. `chunk`
Mỗi chunk nội dung được generate:
```json
{
  "content": "text chunk...",
  "word_count": 123
}
```

### 5. `generation_complete`
Hoàn thành generation:
```json
{
  "pack_id": "uuid-string",
  "word_count": 1500,
  "provider": "gemini",
  "model": "gemini-2.0-flash-exp",
  "duration": 5000,
  "usage": {
    "promptTokens": 200,
    "completionTokens": 1300,
    "totalTokens": 1500
  }
}
```

### 6. `done`
Stream kết thúc:
```json
{
  "message": "Stream complete"
}
```

### 7. `error`
Nếu có lỗi:
```json
{
  "error": "Error message"
}
```

## Flow hoạt động

1. **Validate input**: Kiểm tra `brief_id` có được cung cấp
2. **Setup SSE**: Thiết lập headers cho SSE stream
3. **Get Brief**: Lấy thông tin ContentBrief từ database
4. **Create/Find Pack**: Tạo pack mới hoặc tìm pack đã có (nếu có `pack_id`)
5. **Generate Prompt**: Tạo prompt từ brief để gọi LLM
6. **Stream Generation**: Gọi LLM với streaming và gửi từng chunk về client
7. **Update Pack**: Lưu nội dung vào database sau mỗi chunk (non-blocking)
8. **Final Save**: Lưu nội dung cuối cùng và metadata vào database
9. **Close Stream**: Đóng SSE stream

## Database Schema

### ContentPack
```javascript
{
  pack_id: String (unique),
  brief_id: ObjectId (ref: ContentBrief),
  draft_content: String,
  word_count: Number,
  status: String ('draft' | 'review' | 'approved' | 'published'),
  audience: String (optional),
  provider: String ('openai' | 'gemini' | 'anthropic' | 'deepseek'),
  model: String,
  createdAt: Date,
  updatedAt: Date
}
```

## Ví dụ sử dụng

### JavaScript/TypeScript (Frontend)

```javascript
const eventSource = new EventSource('http://localhost:5001/api/packs/draft', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    brief_id: 'brief_id_here',
    audience: 'Người dùng từ 18-35 tuổi',
    provider: 'gemini'
  })
});

let fullContent = '';

eventSource.addEventListener('connected', (e) => {
  console.log('Connected:', JSON.parse(e.data));
});

eventSource.addEventListener('pack_created', (e) => {
  const data = JSON.parse(e.data);
  console.log('Pack created:', data.pack_id);
});

eventSource.addEventListener('generation_started', (e) => {
  const data = JSON.parse(e.data);
  console.log('Generation started for:', data.brief_title);
});

eventSource.addEventListener('chunk', (e) => {
  const data = JSON.parse(e.data);
  fullContent += data.content;
  console.log(`Word count: ${data.word_count}`);
  // Update UI với data.content
  updateUI(fullContent);
});

eventSource.addEventListener('generation_complete', (e) => {
  const data = JSON.parse(e.data);
  console.log('Generation complete:', data);
  console.log(`Total words: ${data.word_count}`);
  console.log(`Duration: ${data.duration}ms`);
});

eventSource.addEventListener('done', (e) => {
  console.log('Stream complete');
  eventSource.close();
});

eventSource.addEventListener('error', (e) => {
  const data = JSON.parse(e.data);
  console.error('Error:', data.error);
  eventSource.close();
});
```

### Fetch API với ReadableStream

```javascript
async function generateDraft(briefId, audience) {
  const response = await fetch('http://localhost:5001/api/packs/draft', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      brief_id: briefId,
      audience: audience,
    }),
  });

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n\n');
    buffer = lines.pop(); // Keep incomplete line in buffer

    for (const line of lines) {
      if (line.startsWith('event: ')) {
        const eventType = line.substring(7);
        continue;
      }
      if (line.startsWith('data: ')) {
        const data = JSON.parse(line.substring(6));
        // Handle data based on event type
        handleEventData(eventType, data);
      }
    }
  }
}
```

### cURL

```bash
curl -N -X POST http://localhost:5001/api/packs/draft \
  -H "Content-Type: application/json" \
  -d '{
    "brief_id": "brief_id_here",
    "audience": "Người dùng từ 18-35 tuổi"
  }'
```

## Error Handling

- **400 Bad Request**: Thiếu `brief_id`
- **404 Not Found**: Brief không tồn tại
- **500 Internal Server Error**: Lỗi khi generate hoặc lưu database

Tất cả lỗi đều được gửi qua SSE event `error` trước khi đóng stream.

## Notes

- Stream được update vào database sau mỗi chunk (non-blocking)
- Word count được tính tự động từ nội dung
- Pack status luôn là `'draft'` khi tạo
- Provider và model được lưu vào pack metadata
- Stream có thể bị timeout nếu quá lâu, cần xử lý reconnect ở client

## Testing

### Test với mock DB

1. Tạo một ContentBrief:
```bash
POST /api/briefs
{
  "title": "Test Brief",
  "objective": "Test objective",
  "targetAudience": ["Developers"],
  "toneOfVoice": "professional"
}
```

2. Lấy brief_id và gọi endpoint:
```bash
POST /api/packs/draft
{
  "brief_id": "brief_id_from_step_1"
}
```

3. Xem stream trong terminal hoặc browser console

### Test với real MongoDB

Tương tự như trên, nhưng cần kết nối MongoDB thật.

## Performance

- **Average generation time**: 5-15 giây tùy độ dài nội dung
- **Chunk size**: Tùy thuộc vào provider (thường 10-50 ký tự)
- **Database updates**: Non-blocking, không ảnh hưởng stream speed
- **Memory usage**: Low (stream processing)




