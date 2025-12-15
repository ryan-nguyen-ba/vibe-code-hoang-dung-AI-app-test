# UI Components

Thư mục này chứa các component UI tái sử dụng được, được xây dựng với TypeScript, Tailwind CSS và shadcn/ui.

## Components

### 1. Toast (`toast.tsx`)
Hiển thị toast notification sử dụng `sonner`.

**Usage:**
```tsx
import { useToast, ToastProvider } from '@/components/ui';

// Trong App.jsx hoặc root component
<ToastProvider />

// Trong component
const { toast } = useToast();
toast({
  title: 'Success!',
  description: 'Your action was completed.',
  variant: 'success',
});
```

**Props:**
- `title`: string (required)
- `description?`: string
- `variant?`: 'success' | 'error' | 'info' | 'warning'
- `duration?`: number (default: 3000ms)

### 2. EmptyState (`empty-state.tsx`)
Hiển thị khi không có dữ liệu.

**Usage:**
```tsx
import { EmptyState } from '@/components/ui';
import { Inbox } from 'lucide-react';

<EmptyState
  icon={Inbox}
  title="No ideas yet"
  description="Start by creating your first idea!"
  actionLabel="Create Idea"
  onAction={() => handleCreate()}
/>
```

**Props:**
- `icon?`: LucideIcon
- `title?`: string
- `description?`: string
- `actionLabel?`: string
- `onAction?`: () => void
- `className?`: string
- `illustration?`: React.ReactNode

### 3. SkeletonList (`skeleton-list.tsx`)
Hiển thị shimmer loading khi đang tải danh sách.

**Usage:**
```tsx
import { SkeletonList } from '@/components/ui';

<SkeletonList count={6} type="ideas" />
```

**Props:**
- `count?`: number (default: 6)
- `type?`: 'ideas' | 'briefs' | 'drafts' | 'packs'
- `className?`: string

### 4. ThemeToggle (`theme-toggle.tsx`)
Nút chuyển đổi dark/light mode.

**Usage:**
```tsx
import { ThemeToggle } from '@/components/ui';

<ThemeToggle className="ml-auto" />
```

**Props:**
- `className?`: string

### 5. Modal (`modal.tsx`)
Component hiển thị hộp thoại xác nhận hoặc thông báo.

**Usage:**
```tsx
import { Modal } from '@/components/ui';

<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Delete Idea"
  description="Are you sure you want to delete this idea? This action cannot be undone."
  confirmLabel="Delete"
  cancelLabel="Cancel"
  onConfirm={handleDelete}
  variant="destructive"
/>
```

**Props:**
- `isOpen`: boolean
- `onClose`: () => void
- `title`: string
- `description?`: string
- `confirmLabel?`: string (default: 'Confirm')
- `cancelLabel?`: string (default: 'Cancel')
- `onConfirm?`: () => void
- `onCancel?`: () => void
- `variant?`: 'default' | 'destructive'
- `children?`: React.ReactNode

### 6. Badge (`badge.tsx`)
Hiển thị trạng thái nội dung.

**Usage:**
```tsx
import { Badge } from '@/components/ui';

<Badge status="draft">Draft</Badge>
<Badge status="review">Review</Badge>
<Badge status="approved">Approved</Badge>
<Badge status="published">Published</Badge>
```

**Props:**
- `status?`: 'draft' | 'review' | 'approved' | 'published'
- `variant?`: 'default' | 'secondary' | 'destructive' | 'outline' | 'draft' | 'review' | 'approved' | 'published'
- `className?`: string
- `children?`: React.ReactNode

## Import

Tất cả components có thể được import từ:

```tsx
import { 
  Button, 
  EmptyState, 
  SkeletonList, 
  ThemeToggle, 
  Modal, 
  Badge,
  useToast,
  ToastProvider 
} from '@/components/ui';
```

## Theme Support

Tất cả components đều tương thích với light/dark mode thông qua `DarkModeContext`.








