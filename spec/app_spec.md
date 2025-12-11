# ✅ AI CONTENT STUDIO – SYSTEM SPEC (TỐI ƯU CHO CURSOR)

## Mục tiêu hệ thống

Một workflow tạo nội dung hoàn chỉnh:

```
Idea → Brief → Content Pack → Content → Derivatives → Documents (RAG) → Dashboard
```

Cursor cần dùng spec này để:
- So sánh app hiện tại với app mục tiêu
- Phát hiện tính năng thiếu/thừa
- Generate patch chính xác

---

## 1) IDEAS MODULE (Ý TƯỞNG)

### ✔ Chức năng yêu cầu:
- Generate ideas (AI)
- Lưu persona & industry vào DB
- Filters:
  - Status
  - Persona
  - Industry
- Table columns: ID, Title, Persona, Industry, Status, CreatedAt
- Action: Convert Idea → Brief

### ✔ Status values:
```
new | shortlisted | approved | archived
```

### ✔ Workflow:
```
Generate → Review → Approve → Convert to Brief
```

### ✔ Data model (tối thiểu):
```javascript
Idea {
  id
  title
  persona
  industry
  status
  createdAt
}
```

---

## 2) BRIEFS MODULE

### ✔ Chức năng:
- Editor với fields:
  - title
  - objective
  - audience
  - keyPoints[]
  - CTA
  - references (documents)
- AI generate brief từ Idea
- Link: Idea → Brief
- Brief status: `draft | review | approved`

### ✔ Data model:
```javascript
Brief {
  id
  ideaId
  title
  objective
  audience
  keyPoints
  cta
  references   // array document IDs
  status
  createdAt
}
```

---

## 3) CONTENT PACKS MODULE

### ✔ Chức năng:
- Left panel: list "Briefs chưa có Pack"
- Main panel: list Content Packs
- Create Pack từ Brief (AI generate long-form content)
- Các nút:
  - Draft
  - Review
  - Approve
  - Publish (→ tạo Content)
  - View

### ✔ Pack status:
```
draft | review | approved | published
```

### ✔ Data model:
```javascript
ContentPack {
  id
  briefId
  title
  content
  wordCount
  status
  createdAt
}
```

---

## 4) CONTENT MANAGEMENT MODULE

### ✔ Chức năng:
- List content (title, excerpt, wordCount, readTime, status)
- Editor (markdown hoặc rich text)
- Content liên kết lại Pack + Brief

### ✔ Status:
```
draft | review | published
```

### ✔ Data model:
```javascript
Content {
  id
  packId
  title
  body
  excerpt
  readTime
  status
  createdAt
}
```

---

## 5) DERIVATIVES MODULE (ĐA NỀN TẢNG)

### ✔ Platforms cần support:
- Twitter Thread (10 tweets)
- LinkedIn
- Email
- Blog Summary
- SEO (title + description)

### ✔ UI:
**Left:**
- Tabs cho từng platform
- Preview nội dung theo platform

**Right:**
- Pack details
- Stats (chars, words…)
- Action: Preview all / Export / Copy All

### ✔ Data model:
```javascript
Derivative {
  id
  packId
  platform       // twitter | linkedin | email | blog | seo
  content        // string | string[] (thread)
  version
  createdAt
}
```

---

## 6) DOCUMENTS / KNOWLEDGE BASE (RAG)

### ✔ Chức năng:
- Upload PDF/TXT/DOCX
- Extract text → chunk → embed
- Hiển thị:
  - title
  - author
  - tags
  - version
  - published flag
  - chunkCount
- Delete
- Dùng làm RAG khi generate Brief / Pack / Derivatives

### ✔ Data model:
```javascript
Document {
  id
  title
  author
  tags
  version
  published
  chunkCount
  createdAt
}
```

---

## 7) DASHBOARD MODULE

### ✔ Summary cards:
- Total Ideas
- Approved Ideas
- Total Briefs
- Total Packs
- Total Content

### ✔ Workflow view:
```
Idea → Brief → Pack → Content
```
- progress bar theo từng item

### ✔ Quick shortcuts:
Ideas / Briefs / Packs / Content

---

## 8) GLOBAL WORKFLOW

```
Idea (approved)
 → Brief (approved)
   → Content Pack (approved)
     → Content (published)
       → Derivatives (twitter, linkedin…)
```

---

## 9) AI BACKEND REQUIREMENTS

### Endpoints tối thiểu:
```
POST /ai/generate-ideas
POST /ai/generate-brief
POST /ai/generate-pack
POST /ai/generate-derivatives
```

Input: ID hoặc text
Output: object JSON theo module

---

## 🔟 DATABASE RELATIONS

```
Idea 1 → 1 Brief
Brief 1 → 1 ContentPack
ContentPack 1 → 1 Content
Content 1 → many Derivatives
Document many ↔ many Brief/Pack (qua tags hoặc references)
```

---

## 🔥 RULES CHUNG CHO CURSOR

1. Không rewrite toàn bộ file → chỉ patch phần cần thiết.
2. Tuân theo folder structure hiện tại.
3. Phát hiện tính năng thiếu / thừa so với spec này.
4. Generate patch nhỏ, incremental.
5. Mọi field phải khớp data model trong spec.
6. Mọi flow phải chạy đúng pipeline chuẩn.

---

## 🎯 ĐÂY LÀ BẢN SPEC "TỐI ƯU" – DÀNH CHO CURSOR

- Đủ chi tiết để Cursor build/patch chính xác
- Không dài gây nhiễu
- Bao phủ toàn bộ hệ thống
- Chia module rõ ràng để Cursor đọc được
