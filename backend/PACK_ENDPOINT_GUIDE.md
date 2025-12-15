# 📦 Content Pack API - SSE Streaming Endpoint

## 🎯 Endpoint: `POST /api/packs/draft`

Endpoint để generate draft content pack với Server-Sent Events (SSE) streaming từ LLM.

## 📋 Request

### Method
```
POST /api/packs/draft
```

### Headers
```
Content-Type: application/json
```

### Body
```json
{
  "pack_id": "optional-uuid",      // Optional - tự động generate nếu không có
  "brief_id": "required-brief-id", // Required - ID của content brief
  "audience": "optional-audience", // Optional - Ghi đè target audience
  "provider": "gemini"             // Optional - LLM provider (default: gemini)
}
```

### Parameters

- **pack_id** (optional): UUID của pack. Nếu không có sẽ tự động generate
- **brief_id** (required): ID của content brief trong database
- **audience** (optional): Ghi đè target audience từ brief
- **provider** (optional): LLM provider - `openai`, `gemini` (default: `gemini`)

## 📡 Response - Server-Sent Events (SSE)

Response sẽ là SSE stream với các events sau:

### Event Types

1. **`connected`** - Kết nối thành công
2. **`pack_created`** hoặc **`pack_found`** - Pack được tạo/tìm thấy
3. **`generation_started`** - Bắt đầu generate
4. **`chunk`** - Từng đoạn nội dung được stream về (real-time)
5. **`generation_complete`** - Hoàn thành generation
6. **`done`** - Stream kết thúc
7. **`error`** - Có lỗi xảy ra

### SSE Format

```
event: <event_type>
data: <json_data>

```

### Example Response Stream

```
event: connected
data: {"message":"Connected to stream"}

event: pack_created
data: {"pack_id":"550e8400-e29b-41d4-a716-446655440000"}

event: generation_started
data: {"message":"Starting content generation...","brief_title":"My Content Brief"}

event: chunk
data: {"content":"Đây là nội dung đầu tiên...","word_count":5}

event: chunk
data: {"content":"Tiếp tục với nội dung...","word_count":10}

event: generation_complete
data: {"pack_id":"550e8400-e29b-41d4-a716-446655440000","word_count":500,"provider":"gemini","model":"gemini-2.0-flash-exp","duration":3000,"usage":{"promptTokens":100,"completionTokens":400,"totalTokens":500}}

event: done
data: {"message":"Stream complete"}

```

## 🚀 Usage Examples

### JavaScript (Fetch API)

```javascript
async function generateDraft(briefId, packId = null) {
  const response = await fetch('http://localhost:5001/api/packs/draft', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      pack_id: packId,
      brief_id: briefId,
      audience: 'tech-savvy professionals',
      provider: 'gemini',
    }),
  });

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value);
    const lines = chunk.split('\n\n');

    for (const line of lines) {
      if (line.startsWith('event: ')) {
        const eventType = line.replace('event: ', '');
      } else if (line.startsWith('data: ')) {
        const data = JSON.parse(line.replace('data: ', ''));
        
        if (eventType === 'chunk') {
          // Hiển thị content real-time
          console.log('Content:', data.content);
          console.log('Word count:', data.word_count);
          // Update UI với data.content
        } else if (eventType === 'generation_complete') {
          console.log('Complete!', data);
        } else if (eventType === 'error') {
          console.error('Error:', data.error);
        }
      }
    }
  }
}
```

### JavaScript (EventSource-like approach)

```javascript
async function generateDraftWithSSE(briefId) {
  const response = await fetch('http://localhost:5001/api/packs/draft', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      brief_id: briefId,
      provider: 'gemini',
    }),
  });

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let currentEvent = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('event: ')) {
        currentEvent = line.replace('event: ', '').trim();
      } else if (line.startsWith('data: ')) {
        const data = JSON.parse(line.replace('data: ', ''));
        handleSSEEvent(currentEvent, data);
      }
    }
  }
}

function handleSSEEvent(eventType, data) {
  switch (eventType) {
    case 'connected':
      console.log('Connected!');
      break;
    case 'chunk':
      // Update UI với content
      document.getElementById('content').innerHTML += data.content;
      document.getElementById('wordCount').textContent = data.word_count;
      break;
    case 'generation_complete':
      console.log('Generation complete!', data);
      break;
    case 'error':
      console.error('Error:', data.error);
      break;
  }
}
```

### cURL Example

```bash
curl -X POST http://localhost:5001/api/packs/draft \
  -H "Content-Type: application/json" \
  -d '{
    "brief_id": "your-brief-id",
    "provider": "gemini"
  }' \
  --no-buffer
```

## 💾 Database Schema

Sau khi stream hoàn tất, pack được lưu vào database với schema:

```javascript
{
  pack_id: "uuid",
  brief_id: "ObjectId",
  draft_content: "Full generated content",
  word_count: 500,
  status: "draft",
  audience: "optional-audience",
  provider: "gemini",
  model: "gemini-2.0-flash-exp",
  createdAt: Date,
  updatedAt: Date
}
```

## 🔍 Other Endpoints

### GET /api/packs
Lấy tất cả packs (có thể filter)

```bash
GET /api/packs?brief_id=xxx&status=draft
```

### GET /api/packs/:pack_id
Lấy pack theo pack_id

```bash
GET /api/packs/550e8400-e29b-41d4-a716-446655440000
```

### PUT /api/packs/:pack_id
Update pack

```bash
PUT /api/packs/:pack_id
{
  "draft_content": "updated content",
  "status": "review"
}
```

## ⚠️ Error Handling

Nếu có lỗi, server sẽ gửi event `error`:

```
event: error
data: {"error":"Content brief not found"}
```

Sau đó stream sẽ đóng.

## 📝 Notes

- Stream sẽ tự động đóng khi hoàn tất hoặc có lỗi
- Content được update vào database real-time trong quá trình stream
- Word count được tính tự động từ nội dung
- Pack sẽ được tạo mới nếu `pack_id` không tồn tại, hoặc update nếu đã tồn tại

## 🔧 Technical Details

- SSE format: `event: <type>\ndata: <json>\n\n`
- Content được stream từng chunk từ LLM
- Word count được tính sau mỗi chunk
- Database update không block stream (non-blocking)




