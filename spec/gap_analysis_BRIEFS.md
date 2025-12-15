# GAP ANALYSIS: BRIEFS MODULE

## Current Implementation vs Target Spec

---

## 1. SPEC REQUIREMENTS

**From `/spec/app_spec.md` Section 4**:

### Fields Required:
- Title ✅
- Linked `IdeaId` ⚠️ (has contentPlan, not ideaId)
- Objective (long text) ✅
- Target audience (tags/chips) ✅
- Key points / outline (array) ⚠️ (has contentStructure array)
- Industry ❌
- Persona ❌
- References (Document IDs) ❌
- Status: `Draft / In Review / Approved`

### UI Required:
- Brief Editor form
- "AI Assist" button
- Document references selector
- Status dropdown
- Display linked Idea info

### Behaviors:
- AI generate brief from idea
- Save draft auto/manually
- Link to documents
- Approval flow (Draft → In Review → Approved)
- Only approved briefs → create Content Pack

---

## 2. CURRENT IMPLEMENTATION

### ✅ What EXISTS:

**Pages**:
- `ContentBrief.jsx` - Brief editor (create/edit)
- `BriefsList.jsx` - List all briefs with filters

**Backend**:
- Model: `ContentBrief.js`
- Controller: `briefController.js` (CRUD operations)
- Routes: `briefRoutes.js`

**Current Model Fields**:
```javascript
{
  user: ObjectId,
  title: String,
  objective: String,
  targetAudience: [String],
  toneOfVoice: enum,
  contentStructure: [String],
  keywords: [String],
  seoMetaTitle: String,
  seoMetaDescription: String,
  template: enum,
  status: enum ['draft', 'completed', 'archived'],
  relatedIdeas: [ObjectId], // ⚠️ Array instead of single idea_id
  contentPlan: ObjectId,
  timestamps
}
```

---

## 3. GAP ANALYSIS BY LAYERS

### 🎨 LAYER 1: UI/UX

| Feature | Status | Current | Target | Gap | Priority |
|---------|--------|---------|--------|-----|----------|
| **Brief Editor** | ✅ | Full form | OK | None | - |
| **Title Field** | ✅ | Input | OK | None | - |
| **Objective Field** | ✅ | Textarea (2000 char limit) | OK | None | - |
| **Target Audience** | ✅ | Array input with chips | OK | None | - |
| **Key Points** | ⚠️ | contentStructure array | Should be "Key Points" label | Minor | LOW |
| **Linked Idea Display** | ❌ | Not shown | Show linked idea card/badge | **MISSING** | HIGH |
| **Industry Field** | ❌ | Not in form | Input/dropdown | **MISSING** | MEDIUM |
| **Persona Field** | ❌ | Not in form | Input/dropdown | **MISSING** | MEDIUM |
| **References Section** | ❌ | Not in form | Document selector with chips | **MISSING** | HIGH |
| **AI Assist Button** | ❌ | Not visible | "AI Assist" or "Generate from Idea" | **MISSING** | HIGH |
| **Status Selector** | ⚠️ | draft/completed/archived | Draft/In Review/Approved | **MISMATCH** | HIGH |
| **Save Button** | ✅ | Create Brief button | OK | None | - |

**UI Gaps: 5 missing, 2 mismatches**

---

### 🧠 LAYER 2: STATE/CONTEXT

| State | Status | Current | Target | Gap | Priority |
|-------|--------|---------|--------|-----|----------|
| **formData** | ✅ | All fields | OK | None | - |
| **linkedIdea** | ❌ | N/A | Store idea object | **MISSING** | MEDIUM |
| **selectedDocuments** | ❌ | N/A | Array of doc IDs | **MISSING** | HIGH |
| **aiGenerating** | ❌ | N/A | Boolean for AI assist | **MISSING** | MEDIUM |

**State Gaps: 3 missing**

---

### 🔌 LAYER 3: API

| Endpoint | Status | Notes | Gap | Priority |
|----------|--------|-------|-----|----------|
| `GET /api/briefs` | ✅ | List briefs with filters | OK | - |
| `GET /api/briefs/:id` | ✅ | Get single brief | OK | - |
| `POST /api/briefs` | ✅ | Create brief | OK | - |
| `PUT /api/briefs/:id` | ✅ | Update brief | OK | - |
| `DELETE /api/briefs/:id` | ✅ | Delete brief | OK | - |
| `GET /api/briefs/without-pack` | ❌ | Get briefs without ContentPack | **MISSING** | HIGH |
| `POST /api/briefs/:id/ai-generate` | ❌ | AI generate brief from idea | **MISSING** | HIGH |
| `POST /api/briefs/:id/add-reference` | ❌ | Link document | **MISSING** | MEDIUM |

**API Gaps: 3 missing**

---

### 💾 LAYER 4: DATABASE

| Field | Status | Current | Target | Gap | Priority |
|-------|--------|---------|--------|-----|----------|
| **title** | ✅ | String | OK | None | - |
| **idea_id** | ⚠️ | `relatedIdeas: [ObjectId]` | Single `idea_id: ObjectId` | **DIFFERENT** | HIGH |
| **objective** | ✅ | String | OK | None | - |
| **targetAudience** | ✅ | [String] | OK | None | - |
| **contentStructure** | ✅ | [String] | Should be "key_points" | Minor naming | LOW |
| **industry** | ❌ | Missing | String | **MISSING** | MEDIUM |
| **persona** | ❌ | Missing | String | **MISSING** | MEDIUM |
| **references** | ❌ | Missing | [ObjectId] ref Document | **MISSING** | HIGH |
| **status** | ⚠️ | draft/completed/archived | draft/in_review/approved | **MISMATCH** | HIGH |

**DB Gaps: 3 missing, 2 mismatches**

---

### 🔄 LAYER 5: WORKFLOW & LOGIC

| Workflow | Status | Current | Target | Gap | Priority |
|----------|--------|---------|--------|-----|----------|
| **Create brief manually** | ✅ | Working | OK | None | - |
| **Create from idea** | ✅ | Convert endpoint exists | OK | None | - |
| **AI generate from idea** | ❌ | Not implemented | AI Assist button functionality | **MISSING** | HIGH |
| **Link to documents** | ❌ | Not implemented | Select docs as references | **MISSING** | HIGH |
| **Status transition** | ⚠️ | draft → completed | Draft → In Review → Approved | **DIFFERENT** | HIGH |
| **Approval gate** | ❌ | No check | Only approved briefs → pack creation | **MISSING** | MEDIUM |
| **Auto-save draft** | ❌ | Manual save only | Auto-save on change | **MISSING** | LOW |

**Workflow Gaps: 4 missing, 2 mismatches**

---

## 4. DETAILED GAPS

### 🔴 HIGH PRIORITY GAPS

#### GAP-B-001: Status Enum Mismatch
- **Current**: `['draft', 'completed', 'archived']`
- **Target**: `['draft', 'in_review', 'approved']`
- **Impact**: Workflow states don't match spec
- **Fix**: Update enum, migrate data, update UI

#### GAP-B-002: Missing References Field
- **Layer**: DB + UI
- **Current**: No way to link documents
- **Target**: Array of document IDs with UI selector
- **Impact**: Cannot use RAG context for brief
- **Fix**:
  - Add `references: [{ type: ObjectId, ref: 'Document' }]` to model
  - Create document selector UI
  - Show linked documents as chips

#### GAP-B-003: Single idea_id vs Array
- **Current**: `relatedIdeas: [ObjectId]` (many-to-many)
- **Target**: `idea_id: ObjectId` (many-to-one)
- **Impact**: Logic assumes single source idea
- **Fix**: 
  - Option A: Keep relatedIdeas array, use first as primary
  - Option B: Add idea_id field, deprecate relatedIdeas
  - **Recommend**: Option B

#### GAP-B-004: Missing AI Assist Button
- **Layer**: UI + API
- **Current**: No AI generation feature in brief editor
- **Target**: "AI Assist" button to auto-generate objective/outline
- **Impact**: Manual work when should be automated
- **Fix**:
  - Add button in ContentBrief.jsx
  - Create `POST /api/briefs/:id/ai-generate` endpoint
  - Use idea content + RAG to generate

#### GAP-B-005: No Linked Idea Display
- **Layer**: UI
- **Current**: Doesn't show which idea brief came from
- **Target**: Show "Linked Idea: [Title #ID]"
- **Impact**: Loss of context
- **Fix**: Display idea info in brief editor header

#### GAP-B-006: Missing "Briefs without Pack" Query
- **Layer**: API
- **Current**: Can't filter briefs without packs
- **Target**: `GET /api/briefs/without-pack`
- **Impact**: Can't populate LEFT column in Packs page
- **Fix**: Add endpoint with query logic

---

### 🟡 MEDIUM PRIORITY GAPS

#### GAP-B-007: Missing Industry/Persona Fields
- **Current**: Not stored in brief
- **Target**: Should have industry and persona
- **Impact**: Cannot filter/group briefs by these
- **Fix**: Add fields to model and form

#### GAP-B-008: No Approval Gate
- **Current**: Can create pack from any brief
- **Target**: Only approved briefs should be eligible
- **Impact**: Quality control missing
- **Fix**: Add validation in pack creation

---

### 🟢 LOW PRIORITY GAPS

#### GAP-B-009: Field Naming
- **Current**: `contentStructure`
- **Target**: `key_points` or `outline`
- **Impact**: Naming clarity
- **Fix**: Rename field (breaking change)

---

## 5. EXTRA FEATURES (Not in Spec)

| Feature | Purpose | Keep? |
|---------|---------|-------|
| `toneOfVoice` | Set generation tone | ✅ YES - Useful |
| `keywords` | SEO keywords | ✅ YES - Useful |
| `seoMetaTitle` | SEO metadata | ✅ YES - Useful |
| `seoMetaDescription` | SEO metadata | ✅ YES - Useful |
| `template` | Brief templates | ✅ YES - Useful |
| `contentPlan` link | Link to plan | ⚠️ Review - May conflict with spec |

**Recommendation**: Keep SEO and template features as enhancements

---

## 6. COMPARISON TABLE

| Feature | Spec | Current | Status | Gap Type | Priority |
|---------|------|---------|--------|----------|----------|
| Title | ✅ | ✅ | OK | - | - |
| Linked idea_id | ✅ Single | ⚠️ Array | DIFFERENT | HIGH |
| Objective | ✅ | ✅ | OK | - | - |
| Target audience | ✅ | ✅ | OK | - | - |
| Key points | ✅ | ✅ contentStructure | OK (naming) | LOW |
| Industry | ✅ | ❌ | MISSING | MEDIUM |
| Persona | ✅ | ❌ | MISSING | MEDIUM |
| References | ✅ | ❌ | MISSING | HIGH |
| Status | Draft/Review/Approved | draft/completed/archived | MISMATCH | HIGH |
| AI Assist | ✅ | ❌ | MISSING | HIGH |
| Linked idea display | ✅ | ❌ | MISSING | HIGH |
| Document selector | ✅ | ❌ | MISSING | HIGH |
| Approval gate | ✅ | ❌ | MISSING | MEDIUM |

**Summary: 7 MISSING, 3 MISMATCHES, 7 OK**

---

## 7. MIGRATION PLAN

### Script: `backend/migrations/003_update_brief_schema.sql`

```sql
-- Add new fields
ALTER TABLE briefs 
ADD COLUMN idea_id UUID REFERENCES ideas(id),
ADD COLUMN industry VARCHAR(200),
ADD COLUMN persona VARCHAR(200),
ADD COLUMN references JSONB DEFAULT '[]'::jsonb;

-- Update status enum
ALTER TABLE briefs 
DROP CONSTRAINT IF EXISTS briefs_status_check;

ALTER TABLE briefs
ADD CONSTRAINT briefs_status_check 
CHECK (status IN ('draft', 'in_review', 'approved'));

-- Migrate existing statuses
UPDATE briefs SET status = 'draft' WHERE status = 'draft';
UPDATE briefs SET status = 'approved' WHERE status = 'completed';
-- archived briefs → convert to draft or delete

-- Migrate relatedIdeas to idea_id (use first idea in array)
-- This requires custom logic per DB
```

---

## 8. IMPLEMENTATION SEQUENCE

### Phase 1: Critical (5-7 hours)

1. **Update Status Enum** (2 hours)
   - Model update
   - Migration
   - UI update
   - Test

2. **Add References Field** (2 hours)
   - Model update
   - Document selector UI
   - Link documents
   - Display selected docs

3. **Add AI Assist** (2-3 hours)
   - Button in UI
   - Endpoint `POST /api/briefs/:id/ai-generate`
   - Use idea + RAG
   - Generate objective + outline

### Phase 2: Important (3-4 hours)

4. **Add Industry/Persona** (1 hour)
   - Model fields
   - Form inputs
   - Display in list

5. **Show Linked Idea** (1 hour)
   - Fetch idea data
   - Display in header
   - Link to idea detail

6. **Without Pack Endpoint** (1-2 hours)
   - Query briefs without linked pack
   - Use in Packs page LEFT column

---

## SUMMARY

**Completion**: 70% → **Target: 90%**

**Critical Gaps**: 5
1. Status enum mismatch
2. No references field
3. No AI Assist
4. No linked idea display
5. No "without pack" query

**Effort**: 8-11 hours total

**Next Module**: Analyze Content Packs


