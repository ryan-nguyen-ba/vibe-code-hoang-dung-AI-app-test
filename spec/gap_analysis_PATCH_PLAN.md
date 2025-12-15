# COMPLETE PATCH PLAN - All Modules

## Implementation Strategy

**Goal**: Align current app with `/spec/app_spec.md` in phases

**Approach**: 
1. Fix breaking changes first
2. Add critical missing features
3. Enhance and polish

**Timeline**: 6-7 weeks (60-80 hours)

---

## PHASE 1: CRITICAL FIXES (Weeks 1-3, 36-44 hours)

### Week 1: Data Model & Breaking Changes (12-16 hours)

#### 1.1 Status Enum Migrations ⚠️ BREAKING

**Files to modify**:
- `backend/src/models/Idea.js`
- `backend/src/models/ContentBrief.js`
- `backend/src/config/mock-db.js`
- `frontend/src/components/FilterBar.jsx`
- `frontend/src/components/IdeaCard.jsx`

**Changes**:

```javascript
// backend/src/models/Idea.js
// OLD:
status: {
  enum: ['draft', 'in-progress', 'published']
}
// NEW:
status: {
  enum: ['new', 'selected', 'approved', 'archived']
}
```

```javascript
// backend/src/models/ContentBrief.js
// OLD:
status: {
  enum: ['draft', 'completed', 'archived']
}
// NEW:
status: {
  enum: ['draft', 'in_review', 'approved']
}
```

**Migration Script**: `backend/migrations/002_status_enums.sql`

```sql
-- Ideas
UPDATE ideas SET status = 'new' WHERE status = 'draft';
UPDATE ideas SET status = 'selected' WHERE status = 'in-progress';
UPDATE ideas SET status = 'approved' WHERE status = 'published';

-- Briefs
UPDATE briefs SET status = 'draft' WHERE status = 'draft';
UPDATE briefs SET status = 'in_review' WHERE status IN ('completed', 'archived');
UPDATE briefs SET status = 'approved' WHERE status = 'completed';
```

**Testing**: All status filters, transitions, displays

---

#### 1.2 Add Missing Database Fields (4-6 hours)

**Brief Model Updates**:

```javascript
// backend/src/models/ContentBrief.js
// ADD:
idea_id: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'Idea',
  index: true,
},
industry: {
  type: String,
  trim: true,
  maxlength: [200, 'Industry cannot exceed 200 characters'],
},
persona: {
  type: String,
  trim: true,
  maxlength: [200, 'Persona cannot exceed 200 characters'],
},
references: [{
  type: mongoose.Schema.Types.ObjectId,
  ref: 'Document',
}],
```

**Idea Model Updates**:

```javascript
// backend/src/models/Idea.js
// ADD:
linked_brief_id: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'ContentBrief',
  default: null,
},
```

**Migration**: `003_add_fields.sql`

---

#### 1.3 Create Content Model ⚠️ NEW (4-6 hours)

**New File**: `backend/src/models/Content.js`

```javascript
const contentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  pack_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ContentPack',
    required: true,
    index: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: [300, 'Title cannot exceed 300 characters'],
  },
  body: {
    type: String,
    required: true,
  },
  word_count: {
    type: Number,
    default: 0,
  },
  reading_time_minutes: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ['draft', 'review', 'published'],
    default: 'draft',
    index: true,
  },
  industry: {
    type: String,
    trim: true,
  },
  persona: {
    type: String,
    trim: true,
  },
  published_at: {
    type: Date,
    default: null,
  },
}, { timestamps: true });

// Auto-calculate word_count and reading_time
contentSchema.pre('save', function(next) {
  if (this.isModified('body')) {
    const words = this.body.trim().split(/\s+/).filter(w => w.length > 0);
    this.word_count = words.length;
    this.reading_time_minutes = Math.ceil(words.length / 200); // 200 WPM
  }
  next();
});

module.exports = mongoose.model('Content', contentSchema);
```

**New Files**:
- `backend/src/models/Content.js`
- `backend/src/controllers/contentController.js`
- `backend/src/routes/contentRoutes.js`

**Add to `server.js`**:
```javascript
const contentRoutes = require('./routes/contentRoutes');
app.use('/api/contents', protect, contentRoutes);
```

---

### Week 2: Content Management Module (15-20 hours)

#### 2.1 Backend Endpoints (6-8 hours)

**New File**: `backend/src/controllers/contentController.js`

```javascript
// GET /api/contents
exports.getAllContents = async (req, res, next) => {
  try {
    const { status, industry, persona, search, page = 1, limit = 10 } = req.query;
    
    const query = { user: req.user._id };
    if (status) query.status = status;
    if (industry) query.industry = industry;
    if (persona) query.persona = persona;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { body: { $regex: search, $options: 'i' } },
      ];
    }

    const contents = await Content.find(query)
      .populate('pack_id')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit);

    const total = await Content.countDocuments(query);

    res.json({
      success: true,
      data: contents,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/contents (create from pack)
exports.createContentFromPack = async (req, res, next) => {
  try {
    const { pack_id, title, body, status } = req.body;

    const pack = await ContentPack.findById(pack_id);
    if (!pack) {
      return res.status(404).json({ success: false, message: 'Pack not found' });
    }

    const content = new Content({
      user: req.user._id,
      pack_id,
      title: title || `Content from ${pack.pack_id}`,
      body: body || pack.draft_content,
      status: status || 'draft',
    });

    await content.save();

    // Update pack status to 'published'
    pack.status = 'published';
    await pack.save();

    res.status(201).json({
      success: true,
      data: content,
    });
  } catch (error) {
    next(error);
  }
};

// Other CRUD operations...
```

**Routes**: `backend/src/routes/contentRoutes.js`

```javascript
const express = require('express');
const router = express.Router();
const {
  getAllContents,
  getContentById,
  createContentFromPack,
  updateContent,
  deleteContent,
} = require('../controllers/contentController');

router.route('/').get(getAllContents).post(createContentFromPack);
router.route('/:id').get(getContentById).put(updateContent).delete(deleteContent);

module.exports = router;
```

---

#### 2.2 Frontend Content Management Page (8-12 hours)

**New File**: `frontend/src/pages/ContentManagement.jsx`

```jsx
import React, { useState, useEffect } from 'react';
import { FileText, Filter, Search, Edit, Trash2, Plus, Eye } from 'lucide-react';
import { contentAPI, packAPI, briefAPI } from '../services/api';
import { useDarkMode } from '../context/DarkModeContext';

const ContentManagement = () => {
  const { isDark } = useDarkMode();
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    industry: '',
    persona: '',
    search: '',
  });

  useEffect(() => {
    fetchContents();
  }, [filters]);

  const fetchContents = async () => {
    try {
      setLoading(true);
      const response = await contentAPI.getAll(filters);
      if (response.success) {
        setContents(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching contents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDerivatives = (contentId) => {
    // Navigate to derivatives page with content_id
    sessionStorage.setItem('selectedContentId', contentId);
    // Trigger navigation via parent or router
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      {/* Header */}
      <div className="p-6 border-b">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <FileText className="w-8 h-8" />
          Content Management
        </h1>
      </div>

      {/* Filters */}
      <div className="p-6">
        <div className="flex gap-4 mb-6">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search content..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border"
            />
          </div>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="px-4 py-2 rounded-lg border"
          >
            <option value="">All Status</option>
            <option value="draft">Draft</option>
            <option value="review">Review</option>
            <option value="published">Published</option>
          </select>
          {/* More filters... */}
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {contents.map((content) => (
            <div
              key={content._id}
              className={`p-6 rounded-xl border ${
                isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
              }`}
            >
              <h3 className="text-xl font-semibold mb-2">{content.title}</h3>
              <p className="text-sm text-gray-500 mb-4">
                {content.body.substring(0, 150)}...
              </p>
              <div className="flex items-center justify-between text-sm">
                <span>{content.word_count} words</span>
                <span>{content.reading_time_minutes} min read</span>
                <span className={`px-2 py-1 rounded ${
                  content.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {content.status}
                </span>
              </div>
              <div className="mt-4 flex gap-2">
                <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg">
                  <Eye className="w-4 h-4" />
                  View
                </button>
                <button
                  onClick={() => handleCreateDerivatives(content._id)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-purple-500 text-white rounded-lg"
                >
                  Create Derivatives
                </button>
              </div>
              {/* Show links to Pack/Brief */}
              <div className="mt-4 text-sm text-gray-500">
                <p>Pack: {content.pack_id?.pack_id || 'N/A'}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ContentManagement;
```

**Add to API**: `frontend/src/services/api.js`

```javascript
export const contentAPI = {
  getAll: async (filters = {}) => {
    const response = await api.get('/contents', { params: filters });
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/contents/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/contents', data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/contents/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/contents/${id}`);
    return response.data;
  },
};
```

**Add to Navigation**: `App.jsx`

```jsx
// Add route
case 'content-management':
  return <ContentManagement />;
```

---

### Week 3: Content Packs Alignment (10-12 hours)

#### 3.1 Add LEFT Column Layout (4-6 hours)

**Modify**: `frontend/src/pages/ContentPlans.jsx`

```jsx
// Add new section at top
const [briefsWithoutPack, setBriefsWithoutPack] = useState([]);

useEffect(() => {
  fetchBriefsWithoutPack();
}, []);

const fetchBriefsWithoutPack = async () => {
  try {
    const response = await briefAPI.getWithoutPack();
    if (response.success) {
      setBriefsWithoutPack(response.data || []);
    }
  } catch (error) {
    console.error('Error fetching briefs without pack:', error);
  }
};

// Layout change:
return (
  <div className="flex gap-6">
    {/* LEFT COLUMN */}
    <div className="w-1/3">
      <h2 className="text-xl font-bold mb-4">Briefs chưa có Pack</h2>
      {briefsWithoutPack.map((brief) => (
        <div key={brief._id} className="p-4 mb-4 rounded-lg border">
          <h3>{brief.title}</h3>
          <p className="text-sm text-gray-500">{brief.objective.substring(0, 100)}...</p>
          <button
            onClick={() => handleCreatePackFromBrief(brief._id)}
            className="mt-2 px-4 py-2 bg-blue-500 text-white rounded"
          >
            Tạo Draft
          </button>
        </div>
      ))}
    </div>

    {/* MAIN AREA */}
    <div className="flex-1">
      <h2 className="text-xl font-bold mb-4">Content Packs</h2>
      {/* Existing content plans list */}
    </div>
  </div>
);
```

**Backend**: Add endpoint `GET /api/briefs/without-pack`

```javascript
// backend/src/controllers/briefController.js
exports.getBriefsWithoutPack = async (req, res, next) => {
  try {
    const briefs = await ContentBrief.find({
      user: req.user._id,
      status: 'approved', // Only approved briefs
      contentPlan: null, // No linked pack
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: briefs,
    });
  } catch (error) {
    next(error);
  }
};
```

---

#### 3.2 Add "Publish to Content" Action (3-4 hours)

**Modify**: `frontend/src/pages/ContentPlans.jsx`

```jsx
const handlePublishToContent = async (packId) => {
  if (!confirm('Publish this pack to Content Management?')) return;
  
  try {
    const response = await packAPI.publishToContent(packId);
    if (response.success) {
      showToast('Pack published successfully!');
      // Navigate to content management or refresh
    }
  } catch (error) {
    showToast('Error publishing pack', 'error');
  }
};

// In pack card:
{pack.status === 'approved' && (
  <button
    onClick={() => handlePublishToContent(pack._id)}
    className="px-4 py-2 bg-green-500 text-white rounded"
  >
    Publish to Content
  </button>
)}
```

**Backend**: `backend/src/controllers/packController.js`

```javascript
exports.publishToContent = async (req, res, next) => {
  try {
    const pack = await ContentPack.findById(req.params.id);
    if (!pack) {
      return res.status(404).json({ success: false, message: 'Pack not found' });
    }

    if (pack.status !== 'approved') {
      return res.status(400).json({ 
        success: false, 
        message: 'Only approved packs can be published' 
      });
    }

    // Create Content from pack
    const Content = require('../models/Content');
    const content = new Content({
      user: req.user._id,
      pack_id: pack._id,
      title: `Content from Pack ${pack.pack_id}`,
      body: pack.draft_content,
      status: 'published',
      published_at: new Date(),
    });

    await content.save();

    // Update pack status
    pack.status = 'published';
    await pack.save();

    res.json({
      success: true,
      data: content,
      message: 'Pack published to Content Management',
    });
  } catch (error) {
    next(error);
  }
};
```

---

#### 3.3 Rename "Content Plans" → "Content Packs" (2-3 hours)

**Files to rename/update**:
1. `ContentPlans.jsx` → Keep filename but update all UI text
2. All references in navigation
3. All API references
4. Comments and documentation

**Search and replace**:
- "Content Plan" → "Content Pack"
- "Content Plans" → "Content Packs"
- "kế hoạch nội dung" → "gói nội dung"

---

## PHASE 2: IMPORTANT FEATURES (Weeks 4-5, 18-24 hours)

### Week 4: Ideas & Briefs Enhancements (10-14 hours)

#### 4.1 Add View Toggle to Ideas (2-3 hours)

**Files**:
- `frontend/src/context/IdeaContext.jsx` - Add viewMode state
- `frontend/src/pages/BulkIdeaGenerator.jsx` or main Ideas page - Add toggle button
- **NEW**: `frontend/src/components/IdeaTable.jsx` - Table view component

```jsx
// IdeaContext.jsx
const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'table'

// BulkIdeaGenerator.jsx (or Ideas page)
<div className="flex gap-2 mb-4">
  <button
    onClick={() => setViewMode('grid')}
    className={viewMode === 'grid' ? 'active' : ''}
  >
    Grid
  </button>
  <button
    onClick={() => setViewMode('table')}
    className={viewMode === 'table' ? 'active' : ''}
  >
    Table
  </button>
</div>

{viewMode === 'grid' ? (
  <IdeaList ideas={ideas} />
) : (
  <IdeaTable ideas={ideas} />
)}
```

---

#### 4.2 Add AI Assist to Briefs (2-3 hours)

**UI**: `frontend/src/pages/ContentBrief.jsx`

```jsx
const [aiGenerating, setAiGenerating] = useState(false);

const handleAIAssist = async () => {
  if (!selectedIdeaId) {
    alert('Please select an idea first');
    return;
  }

  try {
    setAiGenerating(true);
    const response = await briefAPI.aiGenerate(selectedIdeaId);
    if (response.success) {
      // Fill form with AI-generated data
      setFormData({
        ...formData,
        objective: response.data.objective,
        contentStructure: response.data.outline || [],
      });
    }
  } catch (error) {
    alert('AI generation failed');
  } finally {
    setAiGenerating(false);
  }
};

// Button
<button
  onClick={handleAIAssist}
  disabled={aiGenerating}
  className="px-4 py-2 bg-purple-500 text-white rounded"
>
  {aiGenerating ? 'Generating...' : 'AI Assist'}
</button>
```

**Backend**: `POST /api/briefs/ai-generate`

```javascript
exports.aiGenerate = async (req, res, next) => {
  try {
    const { ideaId } = req.body;
    
    const idea = await Idea.findById(ideaId);
    if (!idea) {
      return res.status(404).json({ success: false, message: 'Idea not found' });
    }

    // Use AI service to generate
    const { generateBriefFromIdea } = require('../services/aiService');
    const generated = await generateBriefFromIdea(idea);

    res.json({
      success: true,
      data: {
        objective: generated.objective,
        outline: generated.outline,
        targetAudience: generated.audience,
      },
    });
  } catch (error) {
    next(error);
  }
};
```

---

#### 4.3 Add References UI to Briefs (2-3 hours)

**UI Component**: Document selector with chips

```jsx
const [selectedDocs, setSelectedDocs] = useState([]);
const [availableDocs, setAvailableDocs] = useState([]);

useEffect(() => {
  fetchDocuments();
}, []);

const fetchDocuments = async () => {
  const response = await documentAPI.getAll();
  setAvailableDocs(response.data || []);
};

const handleAddDocument = (docId) => {
  if (!selectedDocs.includes(docId)) {
    setSelectedDocs([...selectedDocs, docId]);
  }
};

// Render
<div className="mb-4">
  <label>References (Documents)</label>
  <select onChange={(e) => handleAddDocument(e.target.value)}>
    <option value="">+ Add Document</option>
    {availableDocs.map(doc => (
      <option key={doc._id} value={doc._id}>{doc.title}</option>
    ))}
  </select>
  
  {/* Show selected docs as chips */}
  <div className="flex gap-2 mt-2">
    {selectedDocs.map(docId => {
      const doc = availableDocs.find(d => d._id === docId);
      return (
        <div key={docId} className="px-3 py-1 bg-blue-100 rounded-full flex items-center gap-2">
          <span>{doc?.title}</span>
          <button onClick={() => setSelectedDocs(selectedDocs.filter(d => d !== docId))}>
            ×
          </button>
        </div>
      );
    })}
  </div>
</div>
```

---

#### 4.4 Display Persona/Industry in Ideas (1-2 hours)

**Modify**: `frontend/src/components/IdeaCard.jsx`

```jsx
// Add after title
<div className="flex gap-2 mt-2 mb-3">
  {idea.persona && (
    <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-full">
      👤 {idea.persona}
    </span>
  )}
  {idea.industry && (
    <span className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded-full">
      🏢 {idea.industry}
    </span>
  )}
  {idea.priority && (
    <span className={`px-2 py-1 text-xs rounded-full ${
      idea.priority === 'high' ? 'bg-red-100 text-red-700' :
      idea.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
      'bg-gray-100 text-gray-700'
    }`}>
      {idea.priority}
    </span>
  )}
</div>
```

---

### Week 5: Dashboard & Workflow (8-10 hours)

#### 5.1 Add Workflow Tracking Table (4-6 hours)

**Modify**: `frontend/src/components/Dashboard.jsx`

```jsx
const [workflowItems, setWorkflowItems] = useState([]);

useEffect(() => {
  fetchWorkflowItems();
}, []);

const fetchWorkflowItems = async () => {
  // Fetch all active packs with their linked briefs
  try {
    const packsRes = await packAPI.getAll({ status: 'draft,review,approved' });
    const items = packsRes.data.map(pack => ({
      id: pack._id,
      title: pack.brief_id?.title || 'Untitled',
      stage: pack.status, // draft, review, approved, published
      dueDate: pack.updatedAt, // Or actual due date if exists
      progress: calculateProgress(pack.status),
      nextAction: getNextAction(pack.status),
    }));
    setWorkflowItems(items);
  } catch (error) {
    console.error('Error fetching workflow:', error);
  }
};

const calculateProgress = (status) => {
  const stages = { draft: 25, review: 50, approved: 75, published: 100 };
  return stages[status] || 0;
};

const getNextAction = (status) => {
  const actions = {
    draft: { label: 'Review', page: 'packs' },
    review: { label: 'Approve', page: 'packs' },
    approved: { label: 'Publish', page: 'packs' },
    published: { label: 'Create Derivatives', page: 'derivatives' },
  };
  return actions[status] || { label: 'View', page: 'packs' };
};

// Render
<div className="mb-8">
  <h2 className="text-xl font-bold mb-4">Content Creation Workflow</h2>
  <table className="w-full">
    <thead>
      <tr>
        <th>Title</th>
        <th>Stage</th>
        <th>Due Date</th>
        <th>Progress</th>
        <th>Action</th>
      </tr>
    </thead>
    <tbody>
      {workflowItems.map(item => (
        <tr key={item.id}>
          <td>{item.title}</td>
          <td>{item.stage}</td>
          <td>{formatDate(item.dueDate)}</td>
          <td>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full"
                style={{ width: `${item.progress}%` }}
              />
            </div>
          </td>
          <td>
            <button
              onClick={() => onPageChange(item.nextAction.page)}
              className="px-4 py-2 bg-blue-500 text-white rounded"
            >
              {item.nextAction.label}
            </button>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
```

---

#### 5.2 Add Tool Shortcuts Section (2-3 hours)

```jsx
<div className="grid grid-cols-3 gap-4 mb-8">
  <button
    onClick={() => onPageChange('home')}
    className="p-6 rounded-lg border hover:shadow-lg"
  >
    <Lightbulb className="w-8 h-8 mb-2" />
    <h3 className="font-bold">Content Ideas</h3>
    <p className="text-sm text-gray-500">Generate and manage ideas</p>
  </button>
  
  <button
    onClick={() => onPageChange('briefs')}
    className="p-6 rounded-lg border hover:shadow-lg"
  >
    <FileText className="w-8 h-8 mb-2" />
    <h3 className="font-bold">Research Briefs</h3>
    <p className="text-sm text-gray-500">Create structured briefs</p>
  </button>
  
  <button
    onClick={() => onPageChange('content-management')}
    className="p-6 rounded-lg border hover:shadow-lg"
  >
    <Package className="w-8 h-8 mb-2" />
    <h3 className="font-bold">Content</h3>
    <p className="text-sm text-gray-500">Manage published content</p>
  </button>
</div>
```

---

## PHASE 3: POLISH & EXTRAS (Weeks 6-7, 12-18 hours)

### Week 6: Welcome & Settings (8-12 hours)

#### 6.1 Create Welcome/Landing Page (6-8 hours)

**New File**: `frontend/src/pages/Welcome.jsx`

```jsx
const Welcome = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      {/* Hero */}
      <div className="text-center py-20">
        <h1 className="text-6xl font-bold mb-4">🚀 AI Content Studio</h1>
        <p className="text-2xl text-gray-600 mb-8">
          Content OS cho Marketer & Creator
        </p>
        <div className="flex gap-4 justify-center">
          <button
            onClick={() => onNavigate('home')}
            className="px-8 py-4 bg-blue-500 text-white rounded-lg text-lg font-semibold"
          >
            Bắt đầu miễn phí
          </button>
          <button className="px-8 py-4 border-2 border-blue-500 text-blue-500 rounded-lg text-lg font-semibold">
            Xem demo
          </button>
        </div>
      </div>

      {/* Value Props */}
      <div className="container mx-auto px-6 py-20">
        <div className="grid grid-cols-4 gap-8">
          <div className="text-center">
            <div className="text-4xl mb-4">🤖</div>
            <h3 className="font-bold mb-2">AI-Powered</h3>
            <p className="text-gray-600">Generate content với AI</p>
          </div>
          <div className="text-center">
            <div className="text-4xl mb-4">⚡</div>
            <h3 className="font-bold mb-2">{'<'} 5 phút</h3>
            <p className="text-gray-600">Tạo nội dung trong 5 phút</p>
          </div>
          <div className="text-center">
            <div className="text-4xl mb-4">🚀</div>
            <h3 className="font-bold mb-2">10x Nhanh hơn</h3>
            <p className="text-gray-600">So với viết thủ công</p>
          </div>
          <div className="text-center">
            <div className="text-4xl mb-4">👥</div>
            <h3 className="font-bold mb-2">1000+ Users</h3>
            <p className="text-gray-600">Đang sử dụng</p>
          </div>
        </div>
      </div>
    </div>
  );
};
```

---

#### 6.2 Create Settings Page (4-6 hours)

**New File**: `frontend/src/pages/Settings.jsx`

```jsx
const Settings = () => {
  const [language, setLanguage] = useState('vietnamese');
  const [theme, setTheme] = useState('dark');

  const handleSave = () => {
    localStorage.setItem('language', language);
    localStorage.setItem('theme', theme);
    alert('Settings saved!');
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Settings</h1>

      <div className="max-w-2xl">
        {/* Language */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-4">Language Preferences</h2>
          <div className="space-y-3">
            <div>
              <label className="block mb-2">UI Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-4 py-2 border rounded"
              >
                <option value="vietnamese">Vietnamese</option>
                <option value="english">English</option>
                <option value="both">Both</option>
              </select>
            </div>
          </div>
        </div>

        {/* Theme */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-4">Theme</h2>
          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                value="light"
                checked={theme === 'light'}
                onChange={(e) => setTheme(e.target.value)}
              />
              Light
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                value="dark"
                checked={theme === 'dark'}
                onChange={(e) => setTheme(e.target.value)}
              />
              Dark
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                value="system"
                checked={theme === 'system'}
                onChange={(e) => setTheme(e.target.value)}
              />
              System
            </label>
          </div>
        </div>

        <button
          onClick={handleSave}
          className="px-6 py-3 bg-blue-500 text-white rounded-lg font-semibold"
        >
          Save Changes
        </button>
      </div>
    </div>
  );
};
```

---

### Week 7: Final Polish (4-6 hours)

- Bulk operations for ideas
- Detail modals
- Generation history tracking
- Version control for derivatives
- Bug fixes and testing

---

## SUMMARY

### Total Effort: 60-80 hours (6-7 weeks)

### Critical Deliverables:
1. ✅ Content Management Module (15-20h)
2. ✅ Status enum migrations (4h)
3. ✅ Content Model (4-6h)
4. ✅ Content Packs LEFT column (4-6h)
5. ✅ Publish to Content action (3-4h)
6. ✅ AI Assist for Briefs (2-3h)
7. ✅ References UI (2-3h)
8. ✅ Dashboard workflow table (4-6h)
9. ✅ Welcome page (6-8h)
10. ✅ Settings page (4-6h)

### Breaking Changes:
- Ideas status enum
- Briefs status enum
- Content Plans → Content Packs rename

### Testing Required:
- All status transitions
- Data migrations
- Workflow flow end-to-end
- New Content Management module

---

**Ready to implement! Do NOT generate patches unless explicitly requested.**


