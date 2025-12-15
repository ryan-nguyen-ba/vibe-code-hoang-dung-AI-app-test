# DraftEditor Component

Component React hiển thị nội dung Markdown với streaming support, sử dụng Tailwind CSS và dark mode.

## Features

- ✅ Hiển thị nội dung Markdown với `react-markdown`
- ✅ Streaming từng dòng một khi `isStreaming = true`
- ✅ Loading spinner khi đang streaming
- ✅ Dark mode support hoàn chỉnh
- ✅ Auto-scroll khi streaming
- ✅ Custom styling cho tất cả Markdown elements

## Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `content` | `string` | No | `''` | Nội dung Markdown cần hiển thị |
| `isStreaming` | `boolean` | No | `false` | Trạng thái đang streaming |

## Usage

### Basic Usage

```jsx
import DraftEditor from './components/DraftEditor';

function MyComponent() {
  const [content, setContent] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);

  return (
    <DraftEditor 
      content={content} 
      isStreaming={isStreaming} 
    />
  );
}
```

### With SSE Streaming

```jsx
import { useState, useEffect } from 'react';
import DraftEditor from './components/DraftEditor';

function StreamingContent({ briefId }) {
  const [content, setContent] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);

  useEffect(() => {
    const eventSource = new EventSource(
      `http://localhost:5001/api/packs/draft?brief_id=${briefId}`
    );

    eventSource.addEventListener('chunk', (e) => {
      const data = JSON.parse(e.data);
      setContent(prev => prev + data.content);
      setIsStreaming(true);
    });

    eventSource.addEventListener('generation_complete', () => {
      setIsStreaming(false);
      eventSource.close();
    });

    eventSource.addEventListener('error', (e) => {
      console.error('Stream error:', e);
      setIsStreaming(false);
      eventSource.close();
    });

    return () => {
      eventSource.close();
    };
  }, [briefId]);

  return (
    <div className="h-screen">
      <DraftEditor content={content} isStreaming={isStreaming} />
    </div>
  );
}
```

### With Fetch API Streaming

```jsx
import { useState } from 'react';
import DraftEditor from './components/DraftEditor';

function StreamWithFetch() {
  const [content, setContent] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);

  const startStreaming = async () => {
    setIsStreaming(true);
    setContent('');

    const response = await fetch('http://localhost:5001/api/packs/draft', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        brief_id: 'brief_id_here',
        audience: 'Target audience',
      }),
    });

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        setIsStreaming(false);
        break;
      }

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n\n');
      buffer = lines.pop();

      for (const line of lines) {
        if (line.startsWith('event: chunk')) {
          continue;
        }
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.substring(6));
            if (data.content) {
              setContent(prev => prev + data.content);
            }
          } catch (e) {
            console.error('Parse error:', e);
          }
        }
      }
    }
  };

  return (
    <div className="h-screen">
      <button onClick={startStreaming}>Start Streaming</button>
      <DraftEditor content={content} isStreaming={isStreaming} />
    </div>
  );
}
```

## Styling

Component sử dụng Tailwind CSS với các classes:

- **Dark mode**: Tự động sử dụng `prose-invert` và custom dark mode classes
- **Responsive**: Prose classes tự động responsive (sm, md, lg)
- **Custom elements**: Tất cả Markdown elements có custom styling

## Markdown Support

Component hỗ trợ đầy đủ các Markdown elements:

- Headings (h1-h4)
- Paragraphs
- Lists (ordered, unordered)
- Links
- Images
- Code blocks và inline code
- Blockquotes
- Tables
- Horizontal rules
- Bold, italic, strong, em

## Dependencies

- `react-markdown`: ^10.1.0
- `remark-gfm`: ^4.0.1 (GitHub Flavored Markdown)
- `lucide-react`: ^0.555.0 (Icons)
- `tailwindcss`: ^3.3.5

## Dark Mode

Component tự động sử dụng dark mode context từ `DarkModeContext`:

```jsx
import { useDarkMode } from '../context/DarkModeContext';
```

## Streaming Behavior

### Line-by-line Reveal

Khi `isStreaming = true`, component sẽ:
1. Split content thành từng dòng
2. Reveal từng dòng một với delay tự động (dựa trên độ dài dòng)
3. Auto-scroll đến cuối khi có nội dung mới
4. Hiển thị loading spinner ở cuối nội dung

### Delay Calculation

- Minimum delay: 50ms
- Maximum delay: 300ms
- Delay per character: 2ms

## Example

Xem file `DraftEditor.example.jsx` để xem ví dụ đầy đủ.

## Notes

- Component tự động scroll khi streaming
- Loading spinner chỉ hiển thị khi đang streaming
- Empty state hiển thị khi không có content và không streaming
- Tất cả Markdown elements có dark mode support




