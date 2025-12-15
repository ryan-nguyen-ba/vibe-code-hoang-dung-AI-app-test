# 📊 GAP ANALYSIS: Current App vs Spec

## Tổng quan so sánh

| Module | Spec | Current | Status |
|--------|------|---------|--------|
| Ideas | ✅ | ✅ | 🟡 Minor gaps |
| Briefs | ✅ | ✅ | 🟡 Minor gaps |
| Content Packs | ✅ | ✅ | 🟢 OK |
| Content | ✅ | ✅ | 🟡 Minor gaps |
| Derivatives | ✅ | ⚠️ | 🔴 Need model |
| Documents | ✅ | ✅ | 🟡 Minor gaps |
| Dashboard | ✅ | ✅ | 🟢 OK |
| AI Backend | ✅ | ⚠️ | 🔴 Missing endpoints |

---

## 1️⃣ IDEAS MODULE

### ✅ Có đủ:
- [x] Generate ideas (AI)
- [x] Lưu persona & industry vào DB
- [x] Filters: Status, Persona, Industry
- [x] Table columns: ID, Title, Persona, Industry, Status, CreatedAt
- [x] Action: Convert Idea → Brief

### 🔴 GAP - Status values:
| Spec | Current | Fix needed |
|------|---------|------------|
| `new` | `new` | ✅ OK |
| `shortlisted` | `selected` | ⚠️ **RENAME** |
| `approved` | `approved` | ✅ OK |
| `archived` | `archived` | ✅ OK |

### 📝 Patch cần làm:
```javascript
// File: backend/src/models/Idea.js
// Line 29: Change 'selected' to 'shortlisted'
status: {
  enum: ['new', 'shortlisted', 'approved', 'archived'], // was 'selected'
}
```

---

## 2️⃣ BRIEFS MODULE

### ✅ Có đủ:
- [x] title
- [x] objective
- [x] targetAudience (= audience)
- [x] references (document IDs)
- [x] status (draft/review/approved)
- [x] idea_id (linked to Idea)
- [x] AI generate brief từ Idea

### 🔴 GAP - Missing fields:
| Spec Field | Current | Status |
|------------|---------|--------|
| `keyPoints[]` | `contentStructure[]` | ⚠️ **RENAME** |
| `cta` | ❌ Missing | 🔴 **ADD** |
| `audience` | `targetAudience` | ⚠️ **RENAME** |

### 🔴 GAP - Status values:
| Spec | Current | Fix |
|------|---------|-----|
| `review` | `in_review` | ⚠️ **RENAME** |

### 📝 Patch cần làm:
```javascript
// File: backend/src/models/ContentBrief.js
// Add new field:
cta: {
  type: String,
  trim: true,
  maxlength: [500, 'CTA cannot exceed 500 characters'],
},

// Rename status enum:
status: {
  enum: ['draft', 'review', 'approved'], // was 'in_review'
}

// Consider aliasing:
// keyPoints = contentStructure (or rename field)
// audience = targetAudience (or rename field)
```

---

## 3️⃣ CONTENT PACKS MODULE

### ✅ Có đủ:
- [x] brief_id (linked to Brief)
- [x] title (via pack_id/auto)
- [x] content (draft_content)
- [x] wordCount (word_count)
- [x] status: draft | review | approved | published
- [x] Left panel: Briefs chưa có Pack
- [x] Create Pack từ Brief
- [x] Buttons: Draft, Review, Approve, Publish

### 🟢 Status: OK - Model khớp với spec

### 📝 Minor improvement:
```javascript
// Consider adding explicit 'title' field
title: {
  type: String,
  trim: true,
}
```

---

## 4️⃣ CONTENT MANAGEMENT MODULE

### ✅ Có đủ:
- [x] pack_id (linked to Pack)
- [x] title
- [x] body
- [x] word_count (wordCount)
- [x] reading_time_minutes (readTime)
- [x] status: draft | review | published

### 🔴 GAP - Missing field:
| Spec Field | Current | Status |
|------------|---------|--------|
| `excerpt` | ❌ Missing | 🔴 **ADD** |

### 📝 Patch cần làm:
```javascript
// File: backend/src/models/Content.js
// Add new field:
excerpt: {
  type: String,
  trim: true,
  maxlength: [500, 'Excerpt cannot exceed 500 characters'],
},
```

---

## 5️⃣ DERIVATIVES MODULE

### 🔴 CRITICAL GAP - Missing proper Derivative model!

### Current state:
- Có `DerivativeVersion` - lưu version history
- Có `DerivativeTemplate` - lưu templates
- **Không có** `Derivative` model chính

### Spec requires:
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

### 📝 Patch cần làm:
```javascript
// File: backend/src/models/Derivative.js (NEW FILE)
const derivativeSchema = new mongoose.Schema({
  pack_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ContentPack',
    required: true,
    index: true,
  },
  platform: {
    type: String,
    enum: ['twitter', 'linkedin', 'email', 'blog', 'seo'],
    required: true,
  },
  content: {
    type: mongoose.Schema.Types.Mixed, // string or string[]
    required: true,
  },
  version: {
    type: Number,
    default: 1,
  },
}, { timestamps: true });
```

---

## 6️⃣ DOCUMENTS / KNOWLEDGE BASE (RAG)

### ✅ Có đủ:
- [x] title
- [x] author
- [x] tags
- [x] chunks (with embeddings)
- [x] Delete
- [x] RAG integration

### 🔴 GAP - Missing fields:
| Spec Field | Current | Status |
|------------|---------|--------|
| `version` | ❌ Missing | 🔴 **ADD** |
| `published` | ❌ Missing (has status) | 🔴 **ADD** |
| `chunkCount` | ❌ Missing (computed) | 🟡 **ADD VIRTUAL** |

### 📝 Patch cần làm:
```javascript
// File: backend/src/models/Document.js
// Add new fields:
version: {
  type: Number,
  default: 1,
},
published: {
  type: Boolean,
  default: false,
},

// Add virtual:
documentSchema.virtual('chunkCount').get(function() {
  return this.chunks ? this.chunks.length : 0;
});
```

---

## 7️⃣ DASHBOARD MODULE

### ✅ Có đủ:
- [x] Summary cards: Ideas, Briefs, Packs, Content
- [x] Quick shortcuts: Ideas / Briefs / Packs / Content
- [x] Progress tracking

### 🟡 Minor gap:
| Spec | Current | Status |
|------|---------|--------|
| Approved Ideas count | ✅ | OK |
| Workflow progress bars | ⚠️ Partial | Improve |

---

## 8️⃣ AI BACKEND REQUIREMENTS

### 🔴 CRITICAL GAP - Missing dedicated endpoints!

### Spec requires:
```
POST /ai/generate-ideas
POST /ai/generate-brief  
POST /ai/generate-pack
POST /ai/generate-derivatives
```

### Current state:
- ✅ `POST /api/ai/generate` - Generic
- ❌ `/ai/generate-ideas` - Missing
- ❌ `/ai/generate-brief` - Missing  
- ❌ `/ai/generate-pack` - Missing
- ❌ `/ai/generate-derivatives` - Missing

### 📝 Patch cần làm:
```javascript
// File: backend/src/routes/aiRoutes.js
// Add new routes:
router.post('/generate-ideas', generateIdeas);
router.post('/generate-brief', generateBrief);
router.post('/generate-pack', generatePack);
router.post('/generate-derivatives', generateDerivatives);
```

---

## 📊 PRIORITY ORDER

### 🔴 HIGH PRIORITY (Critical gaps):
1. **Create Derivative model** - Missing entirely
2. **Add AI endpoints** - 4 new endpoints needed
3. **Fix Brief status** - `in_review` → `review`
4. **Add Content.excerpt** - Missing field

### 🟡 MEDIUM PRIORITY (Minor gaps):
5. **Fix Idea status** - `selected` → `shortlisted`
6. **Add Brief.cta** - Missing field
7. **Add Document.version/published** - Missing fields
8. **Rename Brief fields** - keyPoints, audience

### 🟢 LOW PRIORITY (Nice to have):
9. **Add ContentPack.title** - Explicit field
10. **Add Document.chunkCount** - Virtual field

---

## 📝 IMPLEMENTATION CHECKLIST

### Phase 1: Data Model Fixes
- [ ] Create `Derivative` model
- [ ] Add `excerpt` to Content model
- [ ] Add `cta` to Brief model
- [ ] Add `version`, `published` to Document model
- [ ] Fix status enums (Idea, Brief)

### Phase 2: API Endpoints
- [ ] Add `POST /ai/generate-ideas`
- [ ] Add `POST /ai/generate-brief`
- [ ] Add `POST /ai/generate-pack`
- [ ] Add `POST /ai/generate-derivatives`

### Phase 3: Frontend Updates
- [ ] Update status filters to match new enums
- [ ] Add Derivative management UI
- [ ] Test full workflow

---

## 🎯 SUMMARY

| Category | Gaps Found | Severity |
|----------|------------|----------|
| Models | 6 | 🔴 High |
| API Endpoints | 4 | 🔴 High |
| Frontend | 2 | 🟡 Medium |
| Total | 12 | - |

**Overall Status**: App is ~85% complete. Main gaps are:
1. Missing `Derivative` model
2. Missing dedicated AI endpoints
3. Some field naming inconsistencies


