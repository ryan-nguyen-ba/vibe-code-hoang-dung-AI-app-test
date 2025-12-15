# Ideas Module - Patches to Match Spec

## PATCH 1: Add Persona & Industry Fields to Idea Model

**File:** `backend/src/models/Idea.js`

```javascript
// Add after line 51 (after tags field)
persona: {
  type: String,
  trim: true,
  maxlength: [200, 'Persona không được quá 200 ký tự'],
},
industry: {
  type: String,
  trim: true,
  maxlength: [200, 'Industry không được quá 200 ký tự'],
},
```

**Also add indexes:**
```javascript
// Add after line 68
ideaSchema.index({ persona: 1 });
ideaSchema.index({ industry: 1 });
```

---

## PATCH 2: Update Idea Controller to Support Persona/Industry Filters

**File:** `backend/src/controllers/ideaController.js`

**In `getAllIdeas` function, add after line 22:**
```javascript
if (persona) {
  query.persona = { $regex: persona, $options: 'i' };
}

if (industry) {
  query.industry = { $regex: industry, $options: 'i' };
}
```

**In `createIdea` function, add after line 134:**
```javascript
const { title, description, content, status, priority, tags, persona, industry } = req.body;
```

**And update create call (line 140-148):**
```javascript
idea = await Idea.create({
  user: req.user._id,
  title,
  description,
  content,
  status,
  priority,
  tags,
  persona,
  industry,
});
```

**Same for MongoDB create (line 158-166):**
```javascript
idea = await Idea.create({
  user: req.user._id,
  title,
  description,
  content,
  status,
  priority,
  tags,
  persona,
  industry,
});
```

---

## PATCH 3: Store Persona/Industry in Idea Generator

**File:** `backend/src/services/ideaGeneratorService.js`

**In `generateAndSaveIdeas` function, find where ideas are saved and add persona/industry:**

Look for where ideas are created/saved and ensure `persona` and `industry` are included in the data.

---

## PATCH 4: Add Convert Idea to Brief Endpoint

**File:** `backend/src/controllers/ideaController.js`

**Add new function at the end:**
```javascript
// @desc    Convert Idea to Brief
// @route   POST /api/ideas/:id/convert-to-brief
// @access  Private
exports.convertToBrief = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.id);

    if (!idea) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy ý tưởng',
      });
    }

    // Check ownership
    if (idea.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền chuyển đổi ý tưởng này',
      });
    }

    const ContentBrief = require('../models/ContentBrief');
    
    // Create brief from idea
    const briefData = {
      user: req.user._id,
      title: idea.title || 'Untitled Brief',
      objective: idea.content || idea.description || '',
      targetAudience: idea.persona ? [idea.persona] : [],
      contentStructure: idea.description ? [idea.description] : [],
      status: 'draft',
    };

    let brief;
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentBrief) {
      brief = await global.mockDB.ContentBrief.create(briefData);
    } else {
      brief = await ContentBrief.create(briefData);
    }

    res.status(201).json({
      success: true,
      message: 'Đã chuyển đổi ý tưởng thành brief thành công',
      data: {
        brief_id: brief._id,
        brief: brief,
      },
    });
  } catch (error) {
    next(error);
  }
};
```

**File:** `backend/src/routes/ideaRoutes.js`

**Add route after line 33:**
```javascript
// Convert idea to brief
router.post('/:id/convert-to-brief', convertToBrief);
```

**And add import at top:**
```javascript
const {
  getAllIdeas,
  getIdeaById,
  createIdea,
  updateIdea,
  deleteIdea,
  getStats,
  convertToBrief,
} = require('../controllers/ideaController');
```

---

## PATCH 5: Update Frontend FilterBar with Persona/Industry Filters

**File:** `frontend/src/components/FilterBar.jsx`

**Add after Status Filter (after line 59):**
```javascript
{/* Persona Filter */}
<div className="flex items-center gap-2">
  <select
    value={filters.persona || ''}
    onChange={(e) => updateFilters({ persona: e.target.value })}
    className={`w-full md:w-48 px-4 py-2.5 rounded-xl border transition-all ${
      isDark
        ? 'bg-gray-700 border-gray-600 text-gray-100 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
        : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
    }`}
  >
    <option value="">Tất cả Persona</option>
    {/* Options will be populated dynamically */}
  </select>
</div>

{/* Industry Filter */}
<div className="flex items-center gap-2">
  <select
    value={filters.industry || ''}
    onChange={(e) => updateFilters({ industry: e.target.value })}
    className={`w-full md:w-48 px-4 py-2.5 rounded-xl border transition-all ${
      isDark
        ? 'bg-gray-700 border-gray-600 text-gray-100 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
        : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
    }`}
  >
    <option value="">Tất cả Industry</option>
    {/* Options will be populated dynamically */}
  </select>
</div>
```

**Update `hasActiveFilters` check (line 18):**
```javascript
const hasActiveFilters = filters.status || filters.persona || filters.industry || filters.search;
```

---

## PATCH 6: Update IdeaContext to Support Persona/Industry Filters

**File:** `frontend/src/context/IdeaContext.jsx`

**Update filters state (line 22-28):**
```javascript
const [filters, setFilters] = useState({
  status: '',
  persona: '',
  industry: '',
  tags: '',
  search: '',
  page: 1,
  limit: 12,
});
```

**Update resetFilters (line 124-131):**
```javascript
const resetFilters = () => {
  const defaultFilters = {
    status: '',
    persona: '',
    industry: '',
    tags: '',
    search: '',
    page: 1,
    limit: 12,
  };
  setFilters(defaultFilters);
  fetchIdeas(defaultFilters);
};
```

---

## PATCH 7: Add Convert to Brief Button

**File:** `frontend/src/components/IdeaCard.jsx`

**Add import:**
```javascript
import { FiFileText } from 'react-icons/fi';
```

**Add button in footer (after Edit button, before Delete button):**
```javascript
<button
  onClick={() => onConvertToBrief && onConvertToBrief(idea)}
  className={`p-2 rounded-lg transition-colors ${
    isDark
      ? 'text-green-400 hover:bg-gray-700'
      : 'text-green-600 hover:bg-green-50'
  }`}
  title="Chuyển đổi thành Brief"
>
  <FiFileText className="w-5 h-5" />
</button>
```

**Update IdeaCard props:**
```javascript
const IdeaCard = ({ idea, onEdit, onDelete, onConvertToBrief }) => {
```

**File:** `frontend/src/components/IdeaList.jsx`

**Update props:**
```javascript
const IdeaList = ({ onEdit, onDelete, onConvertToBrief }) => {
```

**Pass prop to IdeaCard (if using IdeaCard) or add button directly in IdeaList**

---

## PATCH 8: Add Convert to Brief API Method

**File:** `frontend/src/services/api.js`

**Add to ideaAPI object (after delete method):**
```javascript
// Convert idea to brief
convertToBrief: async (ideaId) => {
  const response = await api.post(`/ideas/${ideaId}/convert-to-brief`);
  return response.data;
},
```

---

## PATCH 9: Update BulkIdeaGenerator to Store Persona/Industry

**File:** `frontend/src/pages/BulkIdeaGenerator.jsx`

**The generated ideas should already include persona/industry if the backend stores them.**
**Verify that when ideas are created, persona and industry are passed.**

**Check the createIdea call - it should pass persona and industry if available.**

---

## PATCH 10: Add Convert Handler in App.jsx

**File:** `frontend/src/App.jsx`

**Add handler function:**
```javascript
const handleConvertToBrief = async (idea) => {
  try {
    const response = await ideaAPI.convertToBrief(idea._id);
    if (response.success) {
      // Navigate to create-brief page with brief_id
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('selectedBriefId', response.data.brief_id);
      }
      setCurrentPage('create-brief');
      showToast('Đã chuyển đổi ý tưởng thành brief!', 'success');
    }
  } catch (error) {
    showToast(error.message || 'Không thể chuyển đổi ý tưởng', 'error');
  }
};
```

**Pass to IdeaList:**
```javascript
<IdeaList 
  onEdit={handleEdit} 
  onDelete={handleDelete}
  onConvertToBrief={handleConvertToBrief}
/>
```

---

## PATCH 11: Update Mock DB for Persona/Industry

**File:** `backend/src/config/mock-db.js`

**In Idea.find, add persona and industry filtering:**
```javascript
// In Idea.find async function, add after status filter
if (query.persona && query.persona.$regex) {
  const regex = new RegExp(query.persona.$regex, query.persona.$options || 'i');
  results = results.filter(i => regex.test(i.persona || ''));
}

if (query.industry && query.industry.$regex) {
  const regex = new RegExp(query.industry.$regex, query.industry.$options || 'i');
  results = results.filter(i => regex.test(i.industry || ''));
}
```

**In Idea.create, ensure persona and industry are saved:**
```javascript
const idea = { 
  ...data, 
  _id: `mock_${idCounter++}`, 
  createdAt: new Date(), 
  updatedAt: new Date(),
  persona: data.persona || '',
  industry: data.industry || '',
};
```


