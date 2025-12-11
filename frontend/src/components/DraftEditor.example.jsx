import React, { useState, useEffect } from 'react';
import DraftEditor from './DraftEditor';

/**
 * Example usage of DraftEditor component
 * Demonstrates streaming content line by line
 */
const DraftEditorExample = () => {
  const [content, setContent] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);

  // Simulate streaming content
  const simulateStreaming = () => {
    setIsStreaming(true);
    setContent('');
    
    const lines = [
      '# Bài viết về AI trong Content Marketing',
      '',
      '## Giới thiệu',
      '',
      'Trí tuệ nhân tạo (AI) đang thay đổi cách chúng ta tạo nội dung marketing.',
      'Với sự phát triển của công nghệ, AI đã trở thành công cụ không thể thiếu.',
      '',
      '## Lợi ích của AI',
      '',
      '1. **Tự động hóa**: Giảm thời gian tạo nội dung',
      '2. **Tối ưu SEO**: Phân tích từ khóa hiệu quả',
      '3. **Cá nhân hóa**: Nội dung phù hợp với từng đối tượng',
      '',
      '## Kết luận',
      '',
      'AI là tương lai của content marketing. Hãy bắt đầu sử dụng ngay hôm nay!'
    ];

    let currentIndex = 0;
    let currentContent = '';

    const streamInterval = setInterval(() => {
      if (currentIndex < lines.length) {
        currentContent += lines[currentIndex] + '\n';
        setContent(currentContent);
        currentIndex++;
      } else {
        clearInterval(streamInterval);
        setIsStreaming(false);
      }
    }, 200); // Simulate 200ms per line
  };

  return (
    <div className="h-screen flex flex-col p-4">
      <div className="mb-4 flex gap-4">
        <button
          onClick={simulateStreaming}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Start Streaming
        </button>
        <button
          onClick={() => {
            setContent('');
            setIsStreaming(false);
          }}
          className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
        >
          Clear
        </button>
      </div>

      <div className="flex-1 border rounded-lg overflow-hidden">
        <DraftEditor content={content} isStreaming={isStreaming} />
      </div>
    </div>
  );
};

export default DraftEditorExample;
