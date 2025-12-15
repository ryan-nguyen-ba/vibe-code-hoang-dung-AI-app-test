# 🎨 Idea Management Frontend

Frontend React app để quản lý ý tưởng nội dung, được xây dựng với React, Vite và Tailwind CSS.

## ✨ Tính năng

- ✅ Giao diện hiện đại, responsive với Tailwind CSS
- ✅ CRUD operations đầy đủ (Create, Read, Update, Delete)
- ✅ Dashboard với thống kê tổng quan
- ✅ Search và filter theo trạng thái
- ✅ Tags management
- ✅ Toast notifications
- ✅ State management với Context API
- ✅ Loading states và error handling

## 🛠️ Tech Stack

- **React 18** - UI library
- **Vite** - Build tool (nhanh hơn CRA)
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client
- **React Icons** - Icon library
- **Context API** - State management

## 🚀 Cài đặt và Chạy

### 1. Cài đặt dependencies

```bash
cd frontend
npm install
```

### 2. Cấu hình environment

Tạo file `.env` trong thư mục frontend:

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Chạy development server

```bash
npm run dev
```

App sẽ chạy tại: `http://localhost:3000`

### 4. Build cho production

```bash
npm run build
```

## 📁 Cấu trúc Project

```
frontend/
├── src/
│   ├── components/
│   │   ├── Dashboard.jsx      # Thống kê tổng quan
│   │   ├── FilterBar.jsx      # Search và filter
│   │   ├── IdeaCard.jsx       # Card hiển thị idea
│   │   ├── IdeaForm.jsx       # Form thêm/sửa
│   │   ├── IdeaList.jsx       # Danh sách ideas
│   │   └── Toast.jsx          # Notifications
│   ├── context/
│   │   └── IdeaContext.jsx    # Global state management
│   ├── services/
│   │   └── api.js             # API calls với Axios
│   ├── App.jsx                # Main component
│   ├── main.jsx               # Entry point
│   └── index.css              # Global styles
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── package.json
```

## 🎯 Components

### 1. **Dashboard**
Hiển thị thống kê:
- Tổng số ý tưởng
- Số bản nháp
- Số đã xuất bản
- Tags phổ biến

### 2. **FilterBar**
- Search box (tìm theo tiêu đề/nội dung)
- Dropdown filter theo trạng thái
- Nút clear filters

### 3. **IdeaCard**
Hiển thị mỗi ý tưởng với:
- Tiêu đề, nội dung (truncated)
- Status badge
- Tags
- Ngày tạo
- Buttons: Edit, Delete

### 4. **IdeaForm**
Modal form để:
- Thêm ý tưởng mới
- Chỉnh sửa ý tưởng
- Validation
- Tags management

### 5. **IdeaList**
- Grid layout responsive
- Loading states
- Empty state
- Error handling

### 6. **Toast**
Notifications cho:
- Success messages
- Error messages
- Auto-dismiss

## 🎨 Styling với Tailwind

### Custom Classes

Đã tạo sẵn các utility classes:

```css
.btn              // Base button
.btn-primary      // Primary button (blue)
.btn-secondary    // Secondary button (gray)
.btn-danger       // Danger button (red)
.input            // Input/textarea/select
.card             // Card container
.badge            // Badge/tag
.badge-draft      // Yellow badge
.badge-published  // Green badge
```

### Responsive Design

- Mobile-first approach
- Breakpoints:
  - `sm`: 640px
  - `md`: 768px
  - `lg`: 1024px
  - `xl`: 1280px

## 📡 API Integration

### API Service (`services/api.js`)

```javascript
import { ideaAPI } from './services/api';

// Lấy tất cả ideas
const ideas = await ideaAPI.getAll({ status: 'published' });

// Tạo idea mới
const newIdea = await ideaAPI.create(data);

// Cập nhật idea
await ideaAPI.update(id, data);

// Xóa idea
await ideaAPI.delete(id);

// Lấy stats
const stats = await ideaAPI.getStats();
```

## 🔄 State Management

Sử dụng Context API với `IdeaContext`:

```javascript
import { useIdeas } from './context/IdeaContext';

const {
  ideas,          // Danh sách ideas
  stats,          // Thống kê
  loading,        // Loading state
  error,          // Error message
  filters,        // Current filters
  createIdea,     // Function tạo idea
  updateIdea,     // Function cập nhật
  deleteIdea,     // Function xóa
  updateFilters,  // Function update filters
  clearFilters,   // Function clear filters
} = useIdeas();
```

## 🎯 Features Chi tiết

### 1. CRUD Operations

**Create:**
- Click "Thêm ý tưởng"
- Điền form
- Validation tự động
- Toast notification

**Read:**
- Hiển thị dạng grid cards
- Pagination sẵn sàng
- Real-time filter

**Update:**
- Click icon Edit trên card
- Form tự động fill data
- Validation
- Toast notification

**Delete:**
- Click icon Delete
- Confirm dialog
- Toast notification

### 2. Search & Filter

- **Search:** Full-text search trong title và content
- **Status filter:** Draft / Published / All
- **Clear filters:** Xóa tất cả filters

### 3. Tags Management

- Thêm tags bằng cách nhập và nhấn Enter
- Xóa tags bằng icon X
- Hiển thị tags phổ biến trong Dashboard

### 4. Responsive Design

- **Mobile:** 1 column
- **Tablet:** 2 columns
- **Desktop:** 3 columns
- Touch-friendly buttons
- Optimized for all screen sizes

## 🐛 Troubleshooting

**Lỗi: Cannot connect to API**
```
Solution: Đảm bảo backend đang chạy trên port 5000
```

**Lỗi: CORS policy**
```
Solution: Backend đã enable CORS, check lại VITE_API_URL trong .env
```

**Lỗi: npm install failed**
```bash
# Xóa node_modules và cài lại
rm -rf node_modules package-lock.json
npm install
```

## 🚀 Deployment

### Build

```bash
npm run build
```

Files sẽ được tạo trong thư mục `dist/`

### Deploy lên Netlify/Vercel

1. Push code lên GitHub
2. Connect repo với Netlify/Vercel
3. Set build command: `npm run build`
4. Set publish directory: `dist`
5. Add environment variable: `VITE_API_URL`

## 💡 Next Steps

- [ ] Thêm pagination UI
- [ ] Thêm sort options
- [ ] Thêm dark mode
- [ ] Thêm rich text editor
- [ ] Thêm image upload
- [ ] Thêm export/import features
- [ ] Thêm keyboard shortcuts

## 📄 License

MIT

---

**Happy Coding! 🎨**










