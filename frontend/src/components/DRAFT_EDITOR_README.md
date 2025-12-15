# 📝 DraftEditor Component

Component React để hiển thị nội dung draft dạng Markdown với streaming support.

## ✨ Tính Năng

- ✅ Render Markdown với `react-markdown`
- ✅ Streaming real-time từng dòng một
- ✅ Loading spinner khi đang streaming
- ✅ Dark mode support
- ✅ Auto-scroll khi có nội dung mới
- ✅ Styled với Tailwind CSS và shadcn/ui

## 📦 Dependencies

Component đã được cài đặt các dependencies cần thiết:
- `react-markdown` - Render Markdown
- `remark-gfm` - GitHub Flavored Markdown support
- `lucide-react` - Icons (Loader2)

## 🚀 Sử Dụng

### Basic Usage

```jsx
import DraftEditor from './components/DraftEditor';

function MyComponent() {
  const [content, setContent] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);

  return (
    <div className="h-screen p-4">
      <DraftEditor 
        content={content} 
        isStreaming={isStreaming} 
      />
    </div>
  );
}
```

### Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `content` | `string` | No | `''` | Nội dung Markdown cần hiển thị |
| `isStreaming` | `boolean` | No | `false` | Trạng thái đang streaming |

### Example: Static Content

```jsx
const markdownContent = `
# Heading

This is **bold** text.

- List item 1
- List item 2
`;

<DraftEditor content={markdownContent} isStreaming={false} />
```

### Example: Streaming Content (SSE)

```jsx
import { useState, useEffect } from 'react';
import DraftEditor from './components/DraftEditor';

function StreamingExample() {
  const [content, setContent] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);

  useEffect(() => {
    const eventSource = new EventSource('/api/packs/draft');
    
    eventSource.addEventListener('chunk', (event) => {
      const data = JSON.parse(event.data);
      setContent(prev => prev + data.content);
    });

    eventSource.addEventListener('generation_complete', () => {
      setIsStreaming(false);
    });

    return () => eventSource.close();
  }, []);

  return (
    <DraftEditor content={content} isStreaming={isStreaming} />
  );
}
```

### Example: With Fetch API (SSE)

```jsx
async function generateDraft(briefId) {
  const [content, setContent] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);

  const response = await fetch('/api/packs/draft', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ brief_id: briefId }),
  });

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  setIsStreaming(true);

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      setIsStreaming(false);
      break;
    }

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('event: chunk')) {
        // Handle chunk event
      } else if (line.startsWith('data: ')) {
        const data = JSON.parse(line.replace('data: ', ''));
        setContent(prev => prev + data.content);
      }
    }
  }
}
```

## 🎨 Styling

Component sử dụng:
- **Tailwind CSS** cho styling
- **Prose classes** cho Markdown typography
- **Dark mode** tự động từ `DarkModeContext`

### Custom Styles

Component tự động apply styles dựa trên dark mode. Để customize, bạn có thể override CSS classes trong `index.css`.

## 🌓 Dark Mode

Component tự động detect dark mode từ `DarkModeContext`:

```jsx
import { DarkModeProvider } from './context/DarkModeContext';

function App() {
  return (
    <DarkModeProvider>
      <DraftEditor content={content} isStreaming={isStreaming} />
    </DarkModeProvider>
  );
}
```

## 📋 Markdown Features Supported

- Headings (H1-H6)
- **Bold** and *italic* text
- Lists (ordered and unordered)
- Code blocks và inline code
- Blockquotes
- Links
- Tables (GitHub Flavored Markdown)
- Horizontal rules

## 🔄 Streaming Behavior

1. **Khi `isStreaming={true}`:**
   - Hiển thị loading spinner
   - Content được cập nhật real-time
   - Auto-scroll đến cuối content

2. **Khi `isStreaming={false}`:**
   - Loading spinner biến mất
   - Content được render đầy đủ

## 📱 Responsive

Component responsive với các breakpoints:
- Mobile: `prose-sm`
- Tablet: `prose-base`
- Desktop: `prose-lg`

## 🎯 Use Cases

1. **Content Generation**: Hiển thị nội dung đang được generate từ LLM
2. **Draft Editor**: Editor cho draft content
3. **Live Preview**: Preview Markdown real-time
4. **Streaming Content**: Hiển thị content từ SSE stream

## 📝 Notes

- Component tự động scroll đến cuối khi có content mới
- Markdown được render với GitHub Flavored Markdown syntax
- Dark mode được apply tự động dựa trên context
- Loading spinner chỉ hiển thị khi streaming

## 🔗 Related Components

- `StreamingDisplay` - Component tương tự nhưng chỉ hiển thị plain text
- Xem examples tại: `DraftEditor.example.jsx`




